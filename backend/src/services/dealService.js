import db from '../db/database.js';
import { LAUNCH_REGIONS, ALL_INDIA_REGIONS } from '../constants/regions.js';

export class DealService {
  static getUserDeals(userId, role) {
    const isLandlord = role === 'LANDLORD';
    const field = isLandlord ? 'd.landlord_id' : 'd.renter_id';

    const rows = db.prepare(`
      SELECT d.*, 
             p.title as property_title, p.category,
             pl.state, pl.city, pl.locality, pl.exact_address,
             u_renter.full_name as renter_name, u_renter.email as renter_email, u_renter.phone_number as renter_phone,
             u_landlord.full_name as landlord_name, u_landlord.email as landlord_email, u_landlord.phone_number as landlord_phone,
             ra.id as agreement_id, ra.is_draft, ra.state_jurisdiction, ra.stamp_duty_guidelines_acknowledged
      FROM rental_deals d
      JOIN properties p ON d.property_id = p.id
      JOIN property_locations pl ON p.id = pl.property_id
      JOIN users u_renter ON d.renter_id = u_renter.id
      JOIN users u_landlord ON d.landlord_id = u_landlord.id
      LEFT JOIN rental_agreements ra ON d.id = ra.deal_id
      WHERE ${field} = ?
      ORDER BY d.created_at DESC
    `).all(userId);

    return rows.map((r) => this.formatDeal(r));
  }

  static getById(dealId, userId) {
    const row = db.prepare(`
      SELECT d.*, 
             p.title as property_title, p.category, p.description as property_description,
             pl.state, pl.city, pl.locality, pl.postal_code, pl.exact_address,
             u_renter.full_name as renter_name, u_renter.email as renter_email, u_renter.phone_number as renter_phone,
             u_landlord.full_name as landlord_name, u_landlord.email as landlord_email, u_landlord.phone_number as landlord_phone,
             ra.id as agreement_id, ra.is_draft, ra.state_jurisdiction, ra.stamp_duty_guidelines_acknowledged,
             vr.id as verification_id, vr.status as verification_status
      FROM rental_deals d
      JOIN properties p ON d.property_id = p.id
      JOIN property_locations pl ON p.id = pl.property_id
      JOIN users u_renter ON d.renter_id = u_renter.id
      JOIN users u_landlord ON d.landlord_id = u_landlord.id
      LEFT JOIN rental_agreements ra ON d.id = ra.deal_id
      LEFT JOIN verification_requests vr ON d.id = vr.deal_id
      WHERE d.id = ?
    `).get(dealId);

    if (!row) return null;
    return this.formatDeal(row);
  }

  static generateAgreementDraft(dealId, userId) {
    const deal = this.getById(dealId, userId);
    if (!deal) {
      const error = new Error('Rental deal not found.');
      error.statusCode = 404;
      throw error;
    }

    const regionConfig =
      ALL_INDIA_REGIONS.find((r) => r.name === deal.location.state || r.geoName === deal.location.state) ||
      LAUNCH_REGIONS[0];

    const draftText = `
=============================================================================
           GRIHA SAATHI — RESIDENTIAL LEASE AGREEMENT (DRAFT)
       NOTICE: THIS IS A PRE-EXECUTION DRAFT FOR LEGAL CONSULTATION.
       NOT A LEGALLY EXECUTED OR STAMPED DOCUMENT UNDER THE STAMP ACT.
=============================================================================

STATE JURISDICTION: ${deal.location.state}
DATE OF GENERATION: ${new Date().toLocaleDateString('en-IN')}
AGREED MOVE-IN DATE: ${deal.moveInDate}

1. PARTIES TO THE AGREEMENT:
   LANDLORD (LESSOR):
   - Name: ${deal.landlordName}
   - Contact Email: ${deal.landlordEmail}
   - Registered Phone: ${deal.landlordPhone || 'On File'}

   TENANT (LESSEE):
   - Name: ${deal.renterName}
   - Contact Email: ${deal.renterEmail}
   - Registered Phone: ${deal.renterPhone || 'On File'}

2. DEMISED PREMISES:
   - Property: ${deal.propertyTitle} (${deal.propertyCategory})
   - Address: ${deal.location.exactAddress}, ${deal.location.locality}, ${deal.location.city}, ${deal.location.state} - ${deal.location.postalCode}

3. FINANCIAL TERMS:
   - Monthly Rent: ₹${deal.agreedRentRupees.toLocaleString('en-IN')} (Rupees ${deal.agreedRentRupees} only) payable in advance by the 5th of each calendar month.
   - Security Deposit: ₹${deal.agreedDepositRupees.toLocaleString('en-IN')} (Interest-free refundable security deposit held by Lessor).

4. LEASE DURATION:
   - Standard Term: 11 (Eleven) consecutive months commencing from ${deal.moveInDate}.

5. REGIONAL STAMP DUTY & REGISTRATION GUIDELINES:
   - Jurisdiction Rules: ${regionConfig.guidanceNotes}
   - Applicable Stamp Duty Guidance: ${regionConfig.stampDutyRate}
   - Portal Guidance: E-stamping via state treasury or SHCIL must be procured prior to physical execution.

=============================================================================
DRAFT TIMESTAMP: ${new Date().toISOString()}
AGREEMENT REFERENCE ID: GSA-AGR-${deal.id.slice(0, 8).toUpperCase()}
=============================================================================
    `.trim();

    return {
      dealId,
      state: deal.location.state,
      stampDutyGuidance: regionConfig.stampDutyRate,
      registrationGuidance: regionConfig.guidanceNotes,
      draftContent: draftText,
      disclaimer: 'Griha Saathi generates standard draft terms based on recorded negotiations. Official execution requires non-judicial stamp paper / e-stamp and registration as required by local state laws.',
    };
  }

  static formatDeal(r) {
    return {
      id: r.id,
      propertyId: r.property_id,
      propertyTitle: r.property_title,
      propertyCategory: r.category,
      renterId: r.renter_id,
      renterName: r.renter_name,
      renterEmail: r.renter_email,
      renterPhone: r.renter_phone,
      landlordId: r.landlord_id,
      landlordName: r.landlord_name,
      landlordEmail: r.landlord_email,
      landlordPhone: r.landlord_phone,
      agreedRentRupees: Math.round(r.agreed_rent_paise / 100),
      agreedDepositRupees: Math.round(r.agreed_deposit_paise / 100),
      moveInDate: r.move_in_date,
      status: r.status,
      location: {
        state: r.state,
        city: r.city,
        locality: r.locality,
        postalCode: r.postal_code,
        exactAddress: r.exact_address,
      },
      agreement: {
        id: r.agreement_id,
        isDraft: !!r.is_draft,
        stateJurisdiction: r.state_jurisdiction,
        stampDutyAcknowledged: !!r.stamp_duty_guidelines_acknowledged,
      },
      verificationId: r.verification_id || null,
      verificationStatus: r.verification_status || 'NOT_STARTED',
      createdAt: r.created_at,
      updatedAt: r.updated_at,
    };
  }
}

export default DealService;

