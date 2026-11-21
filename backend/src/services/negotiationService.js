import { v4 as uuidv4 } from 'uuid';
import db from '../db/database.js';

export class NegotiationService {
  static createOffer(renterId, { propertyId, proposedRentRupees, proposedDepositRupees, proposedMoveIn, note }) {
    const property = db.prepare('SELECT id, landlord_id, status FROM properties WHERE id = ? AND deleted_at IS NULL').get(propertyId);
    if (!property) {
      const error = new Error('Property listing not found.');
      error.statusCode = 404;
      throw error;
    }

    if (property.status !== 'ACTIVE') {
      const error = new Error('This property is not currently accepting offers.');
      error.statusCode = 400;
      throw error;
    }

    if (property.landlord_id === renterId) {
      const error = new Error('You cannot negotiate on your own property listing.');
      error.statusCode = 400;
      throw error;
    }

    // Check for an existing active negotiation between this renter and property
    const existing = db.prepare(`
      SELECT id, current_status FROM negotiations
      WHERE property_id = ? AND renter_id = ? AND current_status IN ('PENDING', 'COUNTEROFFER_RECEIVED')
    `).get(propertyId, renterId);

    if (existing) {
      const error = new Error('You already have an active negotiation for this property.');
      error.statusCode = 400;
      throw error;
    }

    const negId = uuidv4();
    const now = new Date().toISOString();
    const expiresAt = new Date(Date.now() + 48 * 3600 * 1000).toISOString(); // 48-hour turn limit

    const rentPaise = Math.round(proposedRentRupees * 100);
    const depositPaise = Math.round(proposedDepositRupees * 100);

    const tx = db.transaction(() => {
      db.prepare(`
        INSERT INTO negotiations (
          id, property_id, renter_id, landlord_id, proposed_rent_paise, proposed_deposit_paise,
          proposed_move_in, current_status, active_proposer_id, expires_at, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, 'PENDING', ?, ?, ?, ?)
      `).run(
        negId,
        propertyId,
        renterId,
        property.landlord_id,
        rentPaise,
        depositPaise,
        proposedMoveIn,
        renterId,
        expiresAt,
        now,
        now
      );

      db.prepare(`
        INSERT INTO counteroffers (id, negotiation_id, proposer_id, proposed_rent_paise, proposed_deposit_paise, proposed_move_in, note, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        uuidv4(),
        negId,
        renterId,
        rentPaise,
        depositPaise,
        proposedMoveIn,
        note || 'Initial offer submitted',
        now
      );

      // Create notification for landlord
      db.prepare(`
        INSERT INTO notifications (id, user_id, title, message, category, link_url, is_read, created_at)
        VALUES (?, ?, 'New Rental Offer Received', ?, 'NEGOTIATION', '/landlord/negotiations', 0, ?)
      `).run(
        uuidv4(),
        property.landlord_id,
        `A renter submitted an offer of ₹${proposedRentRupees.toLocaleString('en-IN')}/mo.`,
        now
      );
    });

    tx();

    return this.getById(negId, renterId);
  }

  static counterOffer(negotiationId, userId, { proposedRentRupees, proposedDepositRupees, proposedMoveIn, note }) {
    const neg = db.prepare('SELECT * FROM negotiations WHERE id = ?').get(negotiationId);
    if (!neg) {
      const error = new Error('Negotiation not found.');
      error.statusCode = 404;
      throw error;
    }

    if (!['PENDING', 'COUNTEROFFER_RECEIVED'].includes(neg.current_status)) {
      const error = new Error(`Cannot counter an offer with status: ${neg.current_status}`);
      error.statusCode = 400;
      throw error;
    }

    // Turn check: user cannot counter their own previous proposal
    if (neg.active_proposer_id === userId) {
      const error = new Error('It is not your turn to counter. Awaiting response from other party.');
      error.statusCode = 400;
      throw error;
    }

    const isParty = neg.renter_id === userId || neg.landlord_id === userId;
    if (!isParty) {
      const error = new Error('You are not authorized to respond to this negotiation.');
      error.statusCode = 403;
      throw error;
    }

    const rentPaise = Math.round(proposedRentRupees * 100);
    const depositPaise = Math.round(proposedDepositRupees * 100);
    const now = new Date().toISOString();
    const expiresAt = new Date(Date.now() + 48 * 3600 * 1000).toISOString();
    const recipientId = userId === neg.renter_id ? neg.landlord_id : neg.renter_id;

    const tx = db.transaction(() => {
      db.prepare(`
        UPDATE negotiations
        SET proposed_rent_paise = ?, proposed_deposit_paise = ?, proposed_move_in = ?,
            current_status = 'COUNTEROFFER_RECEIVED', active_proposer_id = ?, expires_at = ?, updated_at = ?
        WHERE id = ?
      `).run(rentPaise, depositPaise, proposedMoveIn, userId, expiresAt, now, negotiationId);

      db.prepare(`
        INSERT INTO counteroffers (id, negotiation_id, proposer_id, proposed_rent_paise, proposed_deposit_paise, proposed_move_in, note, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        uuidv4(),
        negotiationId,
        userId,
        rentPaise,
        depositPaise,
        proposedMoveIn,
        note || 'Counteroffer submitted',
        now
      );

      db.prepare(`
        INSERT INTO notifications (id, user_id, title, message, category, link_url, is_read, created_at)
        VALUES (?, ?, 'Counteroffer Received', ?, 'NEGOTIATION', ?, 0, ?)
      `).run(
        uuidv4(),
        recipientId,
        `New counteroffer of ₹${proposedRentRupees.toLocaleString('en-IN')}/mo received.`,
        recipientId === neg.landlord_id ? '/landlord/negotiations' : '/renter/negotiations',
        now
      );
    });

    tx();

    return this.getById(negotiationId, userId);
  }

  static acceptOffer(negotiationId, userId) {
    const neg = db.prepare('SELECT * FROM negotiations WHERE id = ?').get(negotiationId);
    if (!neg) {
      const error = new Error('Negotiation not found.');
      error.statusCode = 404;
      throw error;
    }

    if (!['PENDING', 'COUNTEROFFER_RECEIVED'].includes(neg.current_status)) {
      const error = new Error(`Cannot accept offer with status: ${neg.current_status}`);
      error.statusCode = 400;
      throw error;
    }

    // Turn check: the party accepting must be the receiver of the current proposal
    if (neg.active_proposer_id === userId) {
      const error = new Error('You cannot accept your own proposal.');
      error.statusCode = 400;
      throw error;
    }

    const now = new Date().toISOString();
    const dealId = uuidv4();
    const otherPartyId = userId === neg.renter_id ? neg.landlord_id : neg.renter_id;

    // Get property state for jurisdiction
    const loc = db.prepare('SELECT state FROM property_locations WHERE property_id = ?').get(neg.property_id);
    const jurisdiction = loc ? loc.state : 'Delhi (NCT)';

    const tx = db.transaction(() => {
      // 1. Mark this negotiation accepted
      db.prepare(`
        UPDATE negotiations SET current_status = 'ACCEPTED', updated_at = ? WHERE id = ?
      `).run(now, negotiationId);

      // 2. Reject all other competing active negotiations for this unit
      db.prepare(`
        UPDATE negotiations SET current_status = 'REJECTED', updated_at = ?
        WHERE property_id = ? AND id != ? AND current_status IN ('PENDING', 'COUNTEROFFER_RECEIVED')
      `).run(now, neg.property_id, negotiationId);

      // 3. Create immutable Deal record
      db.prepare(`
        INSERT INTO rental_deals (
          id, property_id, renter_id, landlord_id, negotiation_id, agreed_rent_paise,
          agreed_deposit_paise, move_in_date, status, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'AGREED', ?, ?)
      `).run(
        dealId,
        neg.property_id,
        neg.renter_id,
        neg.landlord_id,
        negotiationId,
        neg.proposed_rent_paise,
        neg.proposed_deposit_paise,
        neg.proposed_move_in,
        now,
        now
      );

      // 4. Generate draft rental agreement record
      db.prepare(`
        INSERT INTO rental_agreements (id, deal_id, is_draft, draft_generated_at, state_jurisdiction, created_at)
        VALUES (?, ?, 1, ?, ?, ?)
      `).run(uuidv4(), dealId, now, jurisdiction, now);

      // 5. Notify both parties
      db.prepare(`
        INSERT INTO notifications (id, user_id, title, message, category, link_url, is_read, created_at)
        VALUES (?, ?, 'Rental Terms Agreed & Deal Created!', ?, 'DEAL', '/renter/deals', 0, ?)
      `).run(
        uuidv4(),
        neg.renter_id,
        'Congratulations! Both parties have agreed on rental terms. Your draft agreement is ready.',
        now
      );

      db.prepare(`
        INSERT INTO notifications (id, user_id, title, message, category, link_url, is_read, created_at)
        VALUES (?, ?, 'Rental Terms Agreed & Deal Created!', ?, 'DEAL', '/landlord/deals', 0, ?)
      `).run(
        uuidv4(),
        neg.landlord_id,
        'Terms agreed. Competing offers closed and draft rental deal generated.',
        now
      );
    });

    tx();

    return {
      success: true,
      dealId,
      negotiation: this.getById(negotiationId, userId),
    };
  }

  static rejectOffer(negotiationId, userId, reason = null) {
    const neg = db.prepare('SELECT * FROM negotiations WHERE id = ?').get(negotiationId);
    if (!neg) {
      const error = new Error('Negotiation not found.');
      error.statusCode = 404;
      throw error;
    }

    const now = new Date().toISOString();
    db.prepare('UPDATE negotiations SET current_status = \'REJECTED\', updated_at = ? WHERE id = ?').run(now, negotiationId);

    const recipientId = userId === neg.renter_id ? neg.landlord_id : neg.renter_id;
    db.prepare(`
      INSERT INTO notifications (id, user_id, title, message, category, link_url, is_read, created_at)
      VALUES (?, ?, 'Offer Declined', 'The proposed rental offer was declined.', 'NEGOTIATION', ?, 0, ?)
    `).run(
      uuidv4(),
      recipientId,
      recipientId === neg.landlord_id ? '/landlord/negotiations' : '/renter/negotiations',
      now
    );

    return this.getById(negotiationId, userId);
  }

  static getUserNegotiations(userId, role) {
    const isLandlord = role === 'LANDLORD';
    const field = isLandlord ? 'n.landlord_id' : 'n.renter_id';

    const rows = db.prepare(`
      SELECT n.*, p.title as property_title, p.category,
             pl.city, pl.locality,
             u_renter.full_name as renter_name,
             u_landlord.full_name as landlord_name
      FROM negotiations n
      JOIN properties p ON n.property_id = p.id
      JOIN property_locations pl ON p.id = pl.property_id
      JOIN users u_renter ON n.renter_id = u_renter.id
      JOIN users u_landlord ON n.landlord_id = u_landlord.id
      WHERE ${field} = ?
      ORDER BY n.updated_at DESC
    `).all(userId);

    return rows.map((r) => this.hydrateNegotiation(r));
  }

  static getById(negotiationId, userId) {
    const row = db.prepare(`
      SELECT n.*, p.title as property_title, p.category,
             pl.city, pl.locality,
             u_renter.full_name as renter_name,
             u_landlord.full_name as landlord_name
      FROM negotiations n
      JOIN properties p ON n.property_id = p.id
      JOIN property_locations pl ON p.id = pl.property_id
      JOIN users u_renter ON n.renter_id = u_renter.id
      JOIN users u_landlord ON n.landlord_id = u_landlord.id
      WHERE n.id = ?
    `).get(negotiationId);

    if (!row) return null;
    return this.hydrateNegotiation(row);
  }

  static hydrateNegotiation(row) {
    const history = db.prepare(`
      SELECT c.*, u.full_name as proposer_name
      FROM counteroffers c
      JOIN users u ON c.proposer_id = u.id
      WHERE c.negotiation_id = ?
      ORDER BY c.created_at ASC
    `).all(row.id);

    return {
      id: row.id,
      propertyId: row.property_id,
      propertyTitle: row.property_title,
      propertyCategory: row.category,
      propertyLocation: `${row.locality}, ${row.city}`,
      renterId: row.renter_id,
      renterName: row.renter_name,
      landlordId: row.landlord_id,
      landlordName: row.landlord_name,
      proposedRentRupees: Math.round(row.proposed_rent_paise / 100),
      proposedDepositRupees: Math.round(row.proposed_deposit_paise / 100),
      proposedMoveIn: row.proposed_move_in,
      status: row.current_status,
      activeProposerId: row.active_proposer_id,
      expiresAt: row.expires_at,
      history: history.map(h => ({
        id: h.id,
        proposerId: h.proposer_id,
        proposerName: h.proposer_name,
        proposedRentRupees: Math.round(h.proposed_rent_paise / 100),
        proposedDepositRupees: Math.round(h.proposed_deposit_paise / 100),
        proposedMoveIn: h.proposed_move_in,
        note: h.note,
        createdAt: h.created_at,
      })),
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }
}

export default NegotiationService;

