const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1';

export async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem('gs_access_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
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
      const errorMsg = data?.error?.message || response.statusText || 'Request failed';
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
  register: (payload) => apiRequest('/auth/register', { method: 'POST', body: JSON.stringify(payload) }),
  login: (payload) => apiRequest('/auth/login', { method: 'POST', body: JSON.stringify(payload) }),
  getMe: () => apiRequest('/auth/me'),
  switchRole: (targetRole) => apiRequest('/auth/switch-role', { method: 'POST', body: JSON.stringify({ targetRole }) }),
  logout: () => apiRequest('/auth/logout', { method: 'POST' }),

  // Regions
  getRegions: () => apiRequest('/regions'),

  // Properties
  searchProperties: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return apiRequest(`/properties/search?${query}`);
  },
  getNearbyProperties: (lat, lng, radiusKm = 25) =>
    apiRequest(`/properties/nearby?lat=${lat}&lng=${lng}&radiusKm=${radiusKm}`),
  getPropertyById: (id) => apiRequest(`/properties/${id}`),
  createProperty: (payload) => apiRequest('/properties', { method: 'POST', body: JSON.stringify(payload) }),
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
  getMessages: (conversationId) => apiRequest(`/messages/conversations/${conversationId}`),
  sendMessage: (conversationId, content) =>
    apiRequest(`/messages/conversations/${conversationId}`, { method: 'POST', body: JSON.stringify({ content }) }),

  // Admin
  getAdminStats: () => apiRequest('/admin/stats'),
  getAdminListings: () => apiRequest('/admin/listings'),
  updateListingStatus: (id, payload) => apiRequest(`/admin/listings/${id}/status`, { method: 'PATCH', body: JSON.stringify(payload) }),
  getAuditLogs: () => apiRequest('/admin/audit-logs'),
  getReports: () => apiRequest('/admin/reports'),
};

export default api;

