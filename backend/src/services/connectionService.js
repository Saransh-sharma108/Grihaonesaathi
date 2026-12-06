import { v4 as uuidv4 } from 'uuid';
import db from '../db/database.js';

function connectionError(message, statusCode, code) {
  const error = new Error(message);
  error.statusCode = statusCode;
  error.code = code;
  error.isOperational = true;
  return error;
}

export class ConnectionService {
  static sendRequest(renterId, propertyId) {
    const prop = db.prepare(`
      SELECT id, landlord_id, title
      FROM properties
      WHERE id = ? AND status = 'ACTIVE' AND deleted_at IS NULL
    `).get(propertyId);
    if (!prop) {
      throw connectionError('Property listing not found.', 404, 'PROPERTY_NOT_FOUND');
    }

    if (prop.landlord_id === renterId) {
      throw connectionError('You cannot connect with your own listing.', 400, 'OWN_PROPERTY_ENQUIRY');
    }

    const existing = db.prepare('SELECT * FROM connections WHERE renter_id = ? AND landlord_id = ? AND property_id = ?').get(renterId, prop.landlord_id, propertyId);
    const now = new Date().toISOString();
    const connectionId = existing?.id || uuidv4();
    const wasCreated = !existing;

    const conversationId = db.transaction(() => {
      if (!existing) {
        db.prepare(`
          INSERT INTO connections (id, renter_id, landlord_id, property_id, status, created_at, updated_at)
          VALUES (?, ?, ?, ?, 'ACCEPTED', ?, ?)
        `).run(connectionId, renterId, prop.landlord_id, propertyId, now, now);
      }

      let conversation = db.prepare(`
        SELECT id FROM conversations WHERE renter_id = ? AND landlord_id = ? AND property_id = ?
      `).get(renterId, prop.landlord_id, propertyId);
      if (!conversation) {
        conversation = { id: uuidv4() };
        db.prepare(`
          INSERT INTO conversations (id, property_id, renter_id, landlord_id, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?)
        `).run(conversation.id, propertyId, renterId, prop.landlord_id, now, now);
      }

      if (wasCreated) {
        db.prepare(`
          INSERT INTO notifications (id, user_id, title, message, category, link_url, is_read, created_at)
          VALUES (?, ?, 'New Tenant Enquiry', ?, 'MESSAGE', '/messages', 0, ?)
        `).run(
          uuidv4(),
          prop.landlord_id,
          `A renter started an enquiry for "${prop.title}".`,
          now
        );
      }

      return conversation.id;
    })();

    return {
      id: connectionId,
      status: existing?.status || 'ACCEPTED',
      propertyId,
      renterId,
      landlordId: prop.landlord_id,
      conversationId,
    };
  }

  static getUserConnections(userId, role) {
    const isLandlord = role === 'LANDLORD';
    const field = isLandlord ? 'c.landlord_id' : 'c.renter_id';

    const rows = db.prepare(`
      SELECT c.*, p.title as property_title, p.category, pl.city, pl.locality,
             u_renter.full_name as renter_name, u_renter.email as renter_email,
             u_landlord.full_name as landlord_name, u_landlord.email as landlord_email
      FROM connections c
      JOIN properties p ON c.property_id = p.id
      JOIN property_locations pl ON p.id = pl.property_id
      JOIN users u_renter ON c.renter_id = u_renter.id
      JOIN users u_landlord ON c.landlord_id = u_landlord.id
      WHERE ${field} = ?
      ORDER BY c.updated_at DESC
    `).all(userId);

    return rows;
  }

  static scheduleVisit(renterId, { propertyId, proposedDate, proposedTimeSlot, notes }) {
    const prop = db.prepare('SELECT landlord_id FROM properties WHERE id = ?').get(propertyId);
    if (!prop) {
      throw connectionError('Property not found.', 404, 'PROPERTY_NOT_FOUND');
    }

    const visitId = uuidv4();
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO property_visits (id, property_id, renter_id, landlord_id, proposed_date, proposed_time_slot, status, notes, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, 'CONFIRMED', ?, ?, ?)
    `).run(visitId, propertyId, renterId, prop.landlord_id, proposedDate, proposedTimeSlot, notes || '', now, now);

    db.prepare(`
      INSERT INTO notifications (id, user_id, title, message, category, link_url, is_read, created_at)
      VALUES (?, ?, 'Property Walkthrough Scheduled', ?, 'VISIT', '/landlord/dashboard', 0, ?)
    `).run(
      uuidv4(),
      prop.landlord_id,
      `A property visit is scheduled for ${proposedDate} (${proposedTimeSlot}).`,
      now
    );

    return { id: visitId, proposedDate, proposedTimeSlot, status: 'CONFIRMED' };
  }
}

export default ConnectionService;

