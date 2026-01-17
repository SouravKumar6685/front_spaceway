import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';

// context & setup
import { AuthProvider, useAuth } from './context/AuthContext';
import MainLayout from './layouts/MainLayout';
import ProtectedRoute from './components/ProtectedRoute';

// Sidebar config for redirection logic
import { MENU_CONFIG } from './components/Shared/Sidebar';

// Pages
import LoginPage from './pages/Auth/LoginPage';
import StaffManagementPage from './pages/Admin/StaffManagementPage';
import MasterCatalogPage from './pages/Catalog/MasterCatalogPage';
import ProductDetail from './pages/Catalog/ProductDetail';
import CategoryMasterPage from './pages/Catalog/CategoryMasterPage';
import CategoryHierarchySheet from './pages/Catalog/CategoryHierarchySheet';
import PresetManagerPage from './pages/Catalog/PresetManagerPage';
import ZoneUpdatePage from './pages/Logistics/ZoneUpdatePage';
import PurchaseOrderPage from './pages/Logistics/PurchaseOrderPage';
import ZoneRequestPage from './pages/Logistics/ZoneRequestPage';

// Studio Pages
import ImageDigitalization from './pages/Studio/ImageDigitalization';
import PhotoDashboard from './pages/Studio/PhotoDashboard';
import PhotoWorkflowPage from './pages/Studio/PhotoWorkflowPage';
import QCApprovalList from './pages/Studio/QCApprovalList';
import QCWorkflowTerminal from './pages/Studio/QCWorkflowTerminal';
import QCReviewGallery from './pages/Studio/QCReviewGallery';
import CreativeImages from './pages/Studio/CreativeImages';
import AssetArchive from './pages/Studio/AssetArchive';
import ImageCorrectionPage from './pages/Studio/ImageCorrectionPage';

// 🚀 LISTING PAGES
import ListingPipeline from './pages/Listing/ListingPipeline';
import ListingFormPage from './pages/Listing/ListingFormPage';
import ListingAnalytics from './pages/Listing/ListingAnalytics';
import InventoryHub from './pages/Listing/InventoryHub';
import VisualRegistry from './pages/Listing/VisualRegistry';
import AccessControlPage from './pages/Admin/AccessControlPage';

const queryClient = new QueryClient();

const RoleBasedRedirect = () => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  const userRoles = user.role ? user.role.split(',') : [];
  const isAdmin = userRoles.includes('ADMIN');
  const firstAllowedItem = MENU_CONFIG.find(item => 
    isAdmin || item.allowed.some(role => userRoles.includes(role))
  );
  return <Navigate to={firstAllowedItem ? firstAllowedItem.path : "/catalog"} replace />;
};

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <Router>
          <Toaster position="top-right" reverseOrder={false} />
          <Routes>
            <Route path="/login" element={<LoginPage />} />

            <Route element={<MainLayout />}>
              <Route path="/dashboard" element={<ProtectedRoute><RoleBasedRedirect /></ProtectedRoute>} />
              <Route path="/admin/staff" element={<ProtectedRoute><StaffManagementPage /></ProtectedRoute>} />
              <Route path="/admin/access" element={<ProtectedRoute><AccessControlPage /></ProtectedRoute>} />

              {/* Catalog Section */}
              <Route path="/catalog" element={<ProtectedRoute><MasterCatalogPage /></ProtectedRoute>} />
              <Route path="/catalog/:id" element={<ProtectedRoute><ProductDetail /></ProtectedRoute>} />
              <Route path="/catalog/categories" element={<ProtectedRoute><CategoryMasterPage /></ProtectedRoute>} />
              <Route path="/catalog/categories/:categoryName" element={<ProtectedRoute><PresetManagerPage /></ProtectedRoute>} />
              <Route path="/catalog/hierarchy" element={<ProtectedRoute><CategoryHierarchySheet /></ProtectedRoute>} />

              {/* Logistics Section */}
              {/* 🚀 FIXED: Path matched with Sidebar MENU_CONFIG */}
              <Route path="/system/zone/update" element={<ProtectedRoute><ZoneUpdatePage /></ProtectedRoute>} />
              <Route path="/system/zones" element={<ProtectedRoute><ZoneUpdatePage /></ProtectedRoute>} />
              <Route path="/logistics/orders" element={<ProtectedRoute><PurchaseOrderPage /></ProtectedRoute>} />
              <Route path="/logistics/requests" element={<ProtectedRoute><ZoneRequestPage /></ProtectedRoute>} />

              {/* 🚀 LISTING SECTION */}
              <Route path="/listing/pipeline" element={<ProtectedRoute><ListingPipeline /></ProtectedRoute>} />
              <Route path="/listing/pipeline/:id" element={<ProtectedRoute><ListingFormPage /></ProtectedRoute>} />
              <Route path="/listing/analytics" element={<ProtectedRoute><ListingAnalytics /></ProtectedRoute>} />
              <Route path="/listing/hub" element={<ProtectedRoute><InventoryHub /></ProtectedRoute>} />
              <Route path="/listing/visual" element={<ProtectedRoute><VisualRegistry /></ProtectedRoute>} />

              {/* Studio Operations */}
              <Route path="/studio/capture" element={<ProtectedRoute><ImageDigitalization /></ProtectedRoute>} />
              <Route path="/studio/dashboard/:id" element={<ProtectedRoute><PhotoDashboard /></ProtectedRoute>} />
              <Route path="/studio/upload/:id" element={<ProtectedRoute><PhotoWorkflowPage /></ProtectedRoute>} />
              <Route path="/studio/corrections" element={<ProtectedRoute><ImageCorrectionPage /></ProtectedRoute>} />
              <Route path="/studio/creative" element={<ProtectedRoute><CreativeImages /></ProtectedRoute>} />
              <Route path="/studio/approve" element={<ProtectedRoute><QCApprovalList /></ProtectedRoute>} />
              <Route path="/studio/workflow/:id" element={<ProtectedRoute><QCWorkflowTerminal /></ProtectedRoute>} />
              <Route path="/studio/review" element={<ProtectedRoute><QCReviewGallery /></ProtectedRoute>} />
              <Route path="/studio/archive" element={<ProtectedRoute><AssetArchive /></ProtectedRoute>} />
            </Route>

            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </Router>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;