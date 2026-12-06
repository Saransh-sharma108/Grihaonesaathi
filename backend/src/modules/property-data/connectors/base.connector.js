// Griha Saathi — Base Property Data Connector
// Standard interface contract implemented by all data sources

import PermissionCheckService from '../services/permission-check.service.js';

export class BaseConnector {
  /**
   * @param {string} sourceName Registered source unique key
   */
  constructor(sourceName) {
    if (!sourceName) {
      throw new Error('BaseConnector requires a sourceName');
    }
    this.sourceName = sourceName;
  }

  /**
   * Validates connector configuration and credentials
   * @returns {Promise<{ valid: boolean, errors: string[] }>}
   */
  async validateConfiguration() {
    return { valid: true, errors: [] };
  }

  /**
   * Evaluates current legal permission state
   * @returns {Promise<{ allowed: boolean, reason: string|null, permission: object|null }>}
   */
  async checkPermission() {
    return PermissionCheckService.isIngestionPermitted(this.sourceName);
  }

  /**
   * Fetches raw listing records from provider
   * A disabled connector must NEVER make outbound network calls
   * @param {object} options
   * @returns {Promise<{ success: boolean, rawListings: object[], error: string|null }>}
   */
  async fetchListings(options = {}) {
    const permCheck = await this.checkPermission();
    if (!permCheck.allowed) {
      throw new Error(`Execution blocked: ${permCheck.reason}`);
    }
    throw new Error('fetchListings() must be implemented by concrete connector subclasses');
  }

  /**
   * Normalizes provider-specific schema into Griha Saathi canonical format
   * @param {object} rawListing
   * @returns {object} Canonical listing payload
   */
  normalizeListing(rawListing) {
    throw new Error('normalizeListing() must be implemented by concrete connector subclasses');
  }

  /**
   * Synchronizes single listing into database
   */
  async synchronizeListing(listing) {
    throw new Error('synchronizeListing() must be implemented by concrete connector subclasses');
  }

  /**
   * Handles listing deletion / expiry signaled by provider
   */
  async handleDeletion(listingId) {
    throw new Error('handleDeletion() must be implemented by concrete connector subclasses');
  }

  /**
   * Reports live operational status and permission metrics
   */
  async reportStatus() {
    const permCheck = await this.checkPermission();
    return {
      sourceName: this.sourceName,
      isPermitted: permCheck.allowed,
      permissionStatus: permCheck.permission?.permissionStatus || 'DISABLED',
      agreementReference: permCheck.permission?.agreementReference || null,
      lastSyncAt: null,
      isConfigured: true,
    };
  }
}

export default BaseConnector;

