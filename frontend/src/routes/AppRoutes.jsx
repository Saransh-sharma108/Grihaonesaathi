import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

// Shared Pages
import HomePage from '../pages/shared/HomePage';
import PropertySearchPage from '../pages/shared/PropertySearchPage';
import PropertyDetailPage from '../pages/shared/PropertyDetailPage';
import MapSearchPage from '../pages/shared/MapSearchPage';
import NearbyPage from '../pages/shared/NearbyPage';
import MessagesPage from '../pages/shared/MessagesPage';
import HelpAndSupportPage from '../pages/shared/HelpAndSupportPage';
import AuthPage from '../pages/authentication/AuthPage';
import AccountSelectionPage from '../pages/authentication/AccountSelectionPage';
import DesignSystemPage from '../pages/shared/DesignSystemPage';
import AccountSecurityPage from '../pages/shared/AccountSecurityPage';

// Renter Pages
import RenterDashboard from '../pages/renter/RenterDashboard';
import SavedPropertiesPage from '../pages/renter/SavedPropertiesPage';
import RenterNegotiationsPage from '../pages/renter/RenterNegotiationsPage';
import RenterDealsPage from '../pages/renter/RenterDealsPage';
import RenterVerificationPage from '../pages/renter/RenterVerificationPage';

// Landlord Pages
import LandlordDashboard from '../pages/landlord/LandlordDashboard';
import CreateListingPage from '../pages/landlord/CreateListingPage';
import MyPropertiesPage from '../pages/landlord/MyPropertiesPage';
import LandlordVerificationPage from '../pages/landlord/LandlordVerificationPage';

// Admin Page
import AdminDashboard from '../pages/admin/AdminDashboard';

// Protected Route Wrapper
function ProtectedRoute({ children, requiredRole = null }) {
  const { isAuthenticated, loading, user } = useAuth();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-forest border-t-gold rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/auth" replace />;
  }

  if (requiredRole && !user?.roles?.includes(requiredRole) && !user?.roles?.includes('ADMIN')) {
    return <Navigate to="/" replace />;
  }

  return children;
}

function AuthEntryRoute() {
  const { loading, user } = useAuth();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center" role="status">
        <div className="w-10 h-10 border-4 border-forest border-t-gold rounded-full animate-spin" />
      </div>
    );
  }

  if (user) {
    return <Navigate to={user.activeRole === 'LANDLORD' ? '/landlord/dashboard' : '/renter/dashboard'} replace />;
  }

  return <AuthPage />;
}

export function AppRoutes() {
  return (
    <Routes>
      {/* Public Discovery Routes */}
      <Route path="/" element={<HomePage />} />
      <Route path="/search" element={<PropertySearchPage />} />
      <Route path="/properties" element={<PropertySearchPage />} />
      <Route path="/map" element={<MapSearchPage />} />
      <Route path="/nearby" element={<NearbyPage />} />
      <Route path="/properties/:id" element={<PropertyDetailPage />} />
      <Route path="/auth" element={<AuthEntryRoute />} />
      <Route path="/login" element={<AuthEntryRoute />} />
      <Route path="/register" element={<Navigate to="/get-started" replace />} />
      <Route path="/get-started" element={<AccountSelectionPage />} />
      <Route path="/help" element={<HelpAndSupportPage />} />
      <Route path="/design-system" element={<DesignSystemPage />} />
      <Route path="/design-system/backgrounds" element={<DesignSystemPage />} />
      <Route path="/design-system/art" element={<DesignSystemPage />} />
      <Route
        path="/account/security"
        element={
          <ProtectedRoute>
            <AccountSecurityPage />
          </ProtectedRoute>
        }
      />

      {/* Renter Routes */}
      <Route
        path="/renter/dashboard"
        element={
          <ProtectedRoute requiredRole="RENTER">
            <RenterDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/renter/saved"
        element={
          <ProtectedRoute requiredRole="RENTER">
            <SavedPropertiesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/renter/negotiations"
        element={
          <ProtectedRoute requiredRole="RENTER">
            <RenterNegotiationsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/renter/deals"
        element={
          <ProtectedRoute requiredRole="RENTER">
            <RenterDealsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/renter/verification"
        element={
          <ProtectedRoute requiredRole="RENTER">
            <RenterVerificationPage />
          </ProtectedRoute>
        }
      />

      {/* Landlord Routes */}
      <Route
        path="/landlord/dashboard"
        element={
          <ProtectedRoute requiredRole="LANDLORD">
            <LandlordDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path="/landlord/create-listing"
        element={
          <ProtectedRoute requiredRole="LANDLORD">
            <CreateListingPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/landlord/my-properties"
        element={
          <ProtectedRoute requiredRole="LANDLORD">
            <MyPropertiesPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/landlord/negotiations"
        element={
          <ProtectedRoute requiredRole="LANDLORD">
            <RenterNegotiationsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/landlord/deals"
        element={
          <ProtectedRoute requiredRole="LANDLORD">
            <RenterDealsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/landlord/verification"
        element={
          <ProtectedRoute requiredRole="LANDLORD">
            <LandlordVerificationPage />
          </ProtectedRoute>
        }
      />

      {/* Shared Protected */}
      <Route
        path="/messages"
        element={
          <ProtectedRoute>
            <MessagesPage />
          </ProtectedRoute>
        }
      />

      {/* Admin Protected */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute requiredRole="ADMIN">
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      {/* Catch-all redirect to Home */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default AppRoutes;

