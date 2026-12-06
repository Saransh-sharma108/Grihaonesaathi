const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1';
let refreshPromise = null;

function refreshSession() {
  if (!refreshPromise) {
    refreshPromise = fetch(`${BASE_URL}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
    })
      .then((response) => response.ok)
      .catch((refreshError) => {
        console.warn(
          'Automatic session refresh failed.',
          refreshError instanceof Error ? refreshError.message : 'Unexpected refresh error.'
        );
        return false;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

export async function apiRequest(endpoint, options = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  // If body is FormData (e.g. file upload), let the browser set Content-Type
  if (options.body instanceof FormData) {
    delete headers['Content-Type'];
  }

  const config = {
    ...options,
    headers,
    credentials: 'include',
  };

  try {
    const url = endpoint.startsWith('http') ? endpoint : `${BASE_URL}${endpoint}`;
    const response = await fetch(url, config);
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      // If token expired and request hasn't retried yet, attempt silent refresh
      if (response.status === 401 && data?.error?.code === 'TOKEN_EXPIRED' && !options._retry && endpoint !== '/auth/refresh') {
        const refreshed = await refreshSession();
        if (refreshed) {
          return apiRequest(endpoint, { ...options, _retry: true });
        }
      }

      let errorMsg = data?.error?.message || response.statusText || 'Request failed';
      if (data?.error?.details && Array.isArray(data.error.details) && data.error.details.length > 0) {
        errorMsg = data.error.details.map((d) => d.message || d.field).join('. ');
      }
      const error = new Error(errorMsg);
      error.status = response.status;
      error.code = data?.error?.code || 'API_ERROR';
      error.details = data?.error?.details;
      throw error;
    }

    return data;
  } catch (err) {
    throw err;
  }
}

export const api = {
  // Auth
  getPredefinedAccounts: () => apiRequest('/auth/predefined-accounts'),
  claimPredefinedAccount: (payload) => apiRequest('/auth/predefined-accounts/claim', { method: 'POST', body: JSON.stringify(payload) }),
  register: (payload) => apiRequest('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) => apiRequest('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  getMe: () => apiRequest('/auth/me'),
  switchRole: (targetRole) => apiRequest('/auth/switch-role', { method: 'POST', body: JSON.stringify({ targetRole }) }),
  logout: () => apiRequest('/auth/logout', { method: 'POST' }),
  forgotPassword: (payload) => apiRequest('/auth/forgot-password', { method: 'POST', body: JSON.stringify(payload) }),
  resetPassword: (payload) => apiRequest('/auth/reset-password', { method: 'POST', body: JSON.stringify(payload) }),
  refreshToken: () => apiRequest('/auth/refresh', { method: 'POST' }),
  verifyEmailOtp: (payload) => apiRequest('/auth/email/verify-otp', { method: 'POST', body: JSON.stringify(payload) }),
  resendEmailOtp: () => apiRequest('/auth/email/resend-otp', { method: 'POST', body: JSON.stringify({}) }),
  getAuthSessions: () => apiRequest('/auth/sessions'),
  revokeAuthSession: (sessionId) => apiRequest(`/auth/sessions/${encodeURIComponent(sessionId)}`, { method: 'DELETE' }),
  getAccountActivity: () => apiRequest('/auth/activity'),

  // Regions
  getRegions: () => apiRequest('/regions'),

  // Saathi AI
  askAI: (payload) => apiRequest('/assistant/chat', { method: 'POST', body: JSON.stringify(payload) }),
  getAssistantSourceUrl: (id) => `${BASE_URL}/assistant/sources/${encodeURIComponent(id)}`,

  // Properties
  searchProperties: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiRequest(`/properties/search?${query}`);
  },
  getNearbyProperties: (lat, lng, radiusKm = 25) =>
    apiRequest(`/properties/nearby?lat=${lat}&lng=${lng}&radiusKm=${radiusKm}`),
  getPropertyById: (id) => apiRequest(`/properties/${id}`),
  getPropertyInventorySummary: () => apiRequest('/properties/inventory-summary'),
  createProperty: (payload, images = []) => {
    if (!images.length) {
      return apiRequest('/properties', { method: 'POST', body: JSON.stringify(payload) });
    }

    const formData = new FormData();
    formData.append('payload', JSON.stringify(payload));
    images.forEach((image) => formData.append('images', image, image.name));
    return apiRequest('/properties', { method: 'POST', body: formData });
  },
  updatePropertyStatus: (id, status) =>
    apiRequest(`/properties/${encodeURIComponent(id)}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  getLandlordListings: () => apiRequest('/properties/landlord/my-listings'),
  getSavedProperties: () => apiRequest('/properties/saved'),
  toggleSaveProperty: (id) => apiRequest(`/properties/${id}/save`, { method: 'POST' }),

  // Negotiations
  createOffer: (payload) => apiRequest('/negotiations', { method: 'POST', body: JSON.stringify(payload) }),
  counterOffer: (id, payload) => apiRequest(`/negotiations/${id}/counter`, { method: 'POST', body: JSON.stringify(payload) }),
  acceptOffer: (id) => apiRequest(`/negotiations/${id}/accept`, { method: 'POST' }),
  rejectOffer: (id) => apiRequest(`/negotiations/${id}/reject`, { method: 'POST' }),
  getUserNegotiations: (role) => apiRequest(`/negotiations?role=${role || ''}`),
  getNegotiationById: (id) => apiRequest(`/negotiations/${id}`),

  // Deals
  getUserDeals: (role) => apiRequest(`/deals?role=${role || ''}`),
  getDealById: (id) => apiRequest(`/deals/${id}`),
  getAgreementDraft: (id) => apiRequest(`/deals/${id}/agreement-draft`),

  // Verification (DPDP-compliant)
  getUserVerifications: (role) => apiRequest(`/verification?role=${role || ''}`),
  getVerificationById: (id) => apiRequest(`/verification/${id}`),
  initiateVerification: (payload) => apiRequest('/verification/initiate', { method: 'POST', body: JSON.stringify(payload) }),
  grantConsent: (id, payload) => apiRequest(`/verification/${id}/consent`, { method: 'POST', body: JSON.stringify(payload) }),
  uploadVerificationDocument: (id, formData) => apiRequest(`/verification/${id}/upload`, { method: 'POST', body: formData }),
  submitPoliceReference: (id, payload) => apiRequest(`/verification/${id}/submit-reference`, { method: 'POST', body: JSON.stringify(payload) }),

  // Connections & Visits
  sendConnectionRequest: (propertyId) => apiRequest('/connections/request', { method: 'POST', body: JSON.stringify({ propertyId }) }),
  getUserConnections: (role) => apiRequest(`/connections?role=${role || ''}`),
  scheduleVisit: (payload) => apiRequest('/connections/schedule-visit', { method: 'POST', body: JSON.stringify(payload) }),

  // Messages
  getConversations: () => apiRequest('/messages/conversations'),
  getUserConversations: () => apiRequest('/messages/conversations'),
  getMessages: (conversationId) => apiRequest(`/messages/conversations/${conversationId}`),
  getConversationMessages: (conversationId) => apiRequest(`/messages/conversations/${conversationId}`),
  sendMessage: (conversationId, content) =>
    apiRequest(`/messages/conversations/${conversationId}`, { method: 'POST', body: JSON.stringify({ content }) }),

  // Admin
  getAdminStats: () => apiRequest('/admin/stats'),
  getAdminListings: () => apiRequest('/admin/listings'),
  updateListingStatus: (id, payload) => apiRequest(`/admin/listings/${id}/status`, { method: 'PATCH', body: JSON.stringify(payload) }),
  adminUpdateListing: (id, payload) => apiRequest(`/admin/listings/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  getAuditLogs: () => apiRequest('/admin/audit-logs'),
  getReports: () => apiRequest('/admin/reports'),

  // Nationwide Real Estate Data Acquisition & Intelligence Engine
  getPropertyDataSources: () => apiRequest('/property-data/sources'),
  getPropertyDataSourcesHealth: () => apiRequest('/property-data/sources/health'),
  getPropertyDataSourceStatus: (id) => apiRequest(`/property-data/sources/${id}/status`),
  updatePropertyDataSourcePermission: (id, payload) => apiRequest(`/property-data/sources/${id}/permission`, { method: 'PATCH', body: JSON.stringify(payload) }),
  syncPropertyDataSource: (id, payload = {}) => apiRequest(`/property-data/sources/${id}/sync`, { method: 'POST', body: JSON.stringify(payload) }),
  ingestAuthorizedListings: (payload) => apiRequest('/property-data/ingest/authorized', { method: 'POST', body: JSON.stringify(payload) }),
  getPropertyDataJobs: (limit = 20) => apiRequest(`/property-data/jobs?limit=${limit}`),
  getPropertyDataLogs: (limit = 30) => apiRequest(`/property-data/logs?limit=${limit}`),
  getPropertyDataJobById: (id) => apiRequest(`/property-data/jobs/${id}`),
  getPropertyDataQuality: () => apiRequest('/property-data/quality'),
  getPropertyDataDuplicates: () => apiRequest('/property-data/duplicates'),
  resolvePropertyDataDuplicate: (id, payload) => apiRequest(`/property-data/duplicates/${id}/resolve`, { method: 'POST', body: JSON.stringify(payload) }),
  getPropertyDataFreshness: () => apiRequest('/property-data/freshness'),
  getPropertyDataAvailability: () => apiRequest('/property-data/availability'),
  getPropertyDataStats: () => apiRequest('/property-data/stats'),
  runPythonAcquisitionSync: (payload = { source: 'all' }) =>
    apiRequest('/property-data/python-sync', { method: 'POST', body: JSON.stringify(payload) }),
};

export default api;

