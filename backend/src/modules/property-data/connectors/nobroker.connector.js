// Griha Saathi — NoBroker Permission-Controlled Connector
// Mandate: Strictly prohibited from making unpermitted requests, bypassing CAPTCHA or scraping without agreement

import BaseConnector from './base.connector.js';

export class NoBrokerConnector extends BaseConnector {
  constructor() {
    super('nobroker');
  }

  async fetchListings(options = {}) {
    const perm = await this.checkPermission();
    if (!perm.allowed) {
      return {
        success: false,
        rawListings: [],
        error: `LEGAL RESTRICTION: ${perm.reason}. Unlicensed extraction, CAPTCHA bypass, or login circumvention is strictly prohibited.`
      };
    }

    return { success: true, rawListings: [], error: null };
  }

  normalizeListing(rawListing) {
    return {
      source: 'nobroker',
      originalListingId: rawListing.id,
      title: rawListing.title,
    };
  }
}

export default NoBrokerConnector;

