import React from "react";
import { BrowserRouter, Routes as RouterRoutes, Route, Navigate } from "react-router-dom";
import ScrollToTop from "components/ScrollToTop";
import ErrorBoundary from "components/ErrorBoundary";
import NotFound from "pages/NotFound";
import ProtectedRoute from "components/ProtectedRoute";
import ElectionResultsArchive from './pages/election-results-archive';
import HistoricalTimelineDashboard from './pages/historical-timeline-dashboard';
import InteractiveConstituencyMap from './pages/interactive-constituency-map';
import CandidateProfileExplorer from './pages/candidate-profile-explorer';
import AuthenticationRegistration from './pages/authentication-registration';
import PartyPerformanceAnalytics from './pages/party-performance-analytics';
import MyProfile from './pages/my-profile';
import PartySymbolTest from './components/PartySymbolTest';

const Routes = () => {
  return (
    <BrowserRouter>
      <ErrorBoundary>
      <ScrollToTop />
      <RouterRoutes>
        {/* Public routes */}
        <Route path="/authentication-registration" element={<AuthenticationRegistration />} />
        
        {/* Public routes - Guest access allowed */}
        <Route path="/" element={<HistoricalTimelineDashboard />} />
        <Route path="/election-results-archive" element={<ElectionResultsArchive />} />
        <Route path="/historical-timeline-dashboard" element={<HistoricalTimelineDashboard />} />
        <Route path="/interactive-constituency-map" element={<InteractiveConstituencyMap />} />
        <Route path="/candidate-profile-explorer" element={<CandidateProfileExplorer />} />
        <Route path="/party-performance-analytics" element={<PartyPerformanceAnalytics />} />
        <Route path="/test-symbols" element={<PartySymbolTest />} />
        
        {/* Protected routes - Authentication required */}
        <Route path="/my-profile" element={
          <ProtectedRoute>
            <MyProfile />
          </ProtectedRoute>
        } />
        
        {/* 404 route */}
        <Route path="*" element={<NotFound />} />
      </RouterRoutes>
      </ErrorBoundary>
    </BrowserRouter>
  );
};

export default Routes;
