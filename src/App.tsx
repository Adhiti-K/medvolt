/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { auth, db } from './lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { UserProfile } from './types';

// Pages
import { Login } from './pages/Login';
import { Onboarding } from './pages/Onboarding';
import { PatientDashboard } from './pages/patient/Dashboard';
import { UploadRecord } from './pages/patient/UploadRecord';
import { Timeline } from './pages/patient/Timeline';
import { DoctorDashboard } from './pages/doctor/Dashboard';
import { PatientView } from './pages/doctor/PatientView';
import { HealthuChatbot } from './components/HealthuChatbot';

// Auth Guard Component
const AuthGuard: React.FC<{ children: React.ReactNode; requiredRole?: 'patient' | 'doctor' }> = ({ children, requiredRole }) => {
  const [user, setUser] = useState(auth.currentUser);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const location = useLocation();

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (authUser) => {
      if (authUser) {
        setUser(authUser);
        const docSnap = await getDoc(doc(db, 'users', authUser.uid));
        if (docSnap.exists()) {
          setProfile(docSnap.data() as UserProfile);
        }
      } else {
        setUser(null);
        setProfile(null);
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (profile && !profile.onboarded && location.pathname !== '/onboarding') {
    return <Navigate to="/onboarding" replace />;
  }

  if (requiredRole && profile && profile.role !== requiredRole) {
    return <Navigate to={profile.role === 'patient' ? '/patient/dashboard' : '/doctor/dashboard'} replace />;
  }

  return <>{children}</>;
};

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gray-50 font-sans text-gray-900 overflow-x-hidden">
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<Login />} />

          {/* Protected Routes */}
          <Route path="/onboarding" element={<AuthGuard><Onboarding /></AuthGuard>} />
          
          {/* Patient Routes */}
          <Route path="/patient/dashboard" element={
            <AuthGuard requiredRole="patient"><PatientDashboard /></AuthGuard>
          } />
          <Route path="/patient/upload" element={
            <AuthGuard requiredRole="patient"><UploadRecord /></AuthGuard>
          } />
          <Route path="/patient/timeline" element={
            <AuthGuard requiredRole="patient"><Timeline /></AuthGuard>
          } />

          {/* Doctor Routes */}
          <Route path="/doctor/dashboard" element={
            <AuthGuard requiredRole="doctor"><DoctorDashboard /></AuthGuard>
          } />
          <Route path="/doctor/patient/:id" element={
            <AuthGuard requiredRole="doctor"><PatientView /></AuthGuard>
          } />

          {/* Root Redirect */}
          <Route path="/" element={<Navigate to="/login" replace />} />
          
          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <HealthuChatbot />
      </div>
    </BrowserRouter>
  );
}
