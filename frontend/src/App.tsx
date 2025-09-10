import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import LoginForm from './components/LoginForm';
import SignupForm from './components/SignupForm';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import Dashboard from './components/Dashboard';
import Profile from './components/Profile';
import Users from './components/Users';
import { Chatbot, WeatherPage, Awareness, Hospitals, Donations, WaterAI, Announcements, Analytics as AnalyticsPage, Offline, Schemes, Rewards } from './components/FeatureScaffolds';

function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
      {/* Public routes */}
      <Route 
        path="/login" 
        element={user ? <Navigate to="/dashboard" replace /> : <LoginForm />} 
      />
      <Route 
        path="/signup" 
        element={user ? <Navigate to="/dashboard" replace /> : <SignupForm />} 
      />
      
      {/* Protected routes */}
      <Route path="/" element={
        <ProtectedRoute>
          <Layout />
        </ProtectedRoute>
      }>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="profile" element={<Profile />} />
        <Route path="users" element={<Users />} />
        <Route path="chatbot" element={<Chatbot />} />
        <Route path="weather" element={<WeatherPage />} />
        <Route path="awareness" element={<Awareness />} />
        <Route path="hospitals" element={<Hospitals />} />
        <Route path="donations" element={<Donations />} />
        <Route path="water-ai" element={<WaterAI />} />
        <Route path="announcements" element={<Announcements />} />
        <Route path="analytics" element={<AnalyticsPage />} />
        <Route path="offline" element={<Offline />} />
        <Route path="schemes" element={<Schemes />} />
        <Route path="rewards" element={<Rewards />} />
      </Route>
      
      {/* Catch all route */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}

export default App;
