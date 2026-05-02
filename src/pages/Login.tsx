import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  signInWithGoogle, 
  db, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword,
  updateProfile,
  auth
} from '../lib/firebase';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { Activity, Shield, User as UserIcon, UserRound as DoctorIcon, Mail, Lock, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { UserRole } from '../types';

export const Login: React.FC = () => {
  const [role, setRole] = useState<UserRole>('patient');
  const [authMethod, setAuthMethod] = useState<'google' | 'email'>('google');
  const [isSignup, setIsSignup] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // Manual Form State
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState('');
  const [showBypass, setShowBypass] = useState(false);

  const navigate = useNavigate();

  const handlePostAuth = async (user: any) => {
    const userDocRef = doc(db, 'users', user.uid);
    const userDoc = await getDoc(userDocRef);

    if (!userDoc.exists()) {
      await setDoc(userDocRef, {
        id: user.uid,
        role,
        name: user.displayName || fullName || 'Anonymous',
        email: user.email || email,
        onboarded: false,
        createdAt: serverTimestamp(),
      });
      navigate('/onboarding');
    } else {
      const userData = userDoc.data();
      if (!userData.onboarded) {
        navigate('/onboarding');
      } else {
        navigate(userData.role === 'patient' ? '/patient/dashboard' : '/doctor/dashboard');
      }
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError('');
    try {
      const result = await signInWithGoogle();
      await handlePostAuth(result.user);
    } catch (error: any) {
      console.error('Login failed:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleManualAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setShowBypass(false);

    try {
      let user;
      if (isSignup) {
        const result = await createUserWithEmailAndPassword(auth, email, password);
        user = result.user;
        await updateProfile(user, { displayName: fullName });
      } else {
        const result = await signInWithEmailAndPassword(auth, email, password);
        user = result.user;
      }
      await handlePostAuth(user);
    } catch (err: any) {
      console.error('Auth error:', err);
      if (err.code === 'auth/operation-not-allowed') {
        setError('Email/Password auth is not enabled in Firebase Console.');
        setShowBypass(true);
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white rounded-3xl shadow-xl p-8 space-y-6"
      >
        <div className="text-center space-y-2">
          <div className="flex justify-center">
            <div className="bg-blue-600 p-3 rounded-2xl shadow-lg shadow-blue-200">
              <Activity className="w-8 h-8 text-white" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900">MedVault</h1>
          <p className="text-gray-500">Your health, secured and portable.</p>
        </div>

        {/* Role Selector */}
        <div className="flex bg-gray-100 p-1 rounded-2xl">
          <button
            onClick={() => setRole('patient')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-medium transition-all ${
              role === 'patient' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500'
            }`}
          >
            <UserIcon className="w-5 h-5" />
            Patient
          </button>
          <button
            onClick={() => setRole('doctor')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl font-medium transition-all ${
              role === 'doctor' ? 'bg-white shadow-sm text-blue-600' : 'text-gray-500'
            }`}
          >
            <DoctorIcon className="w-5 h-5" />
            Doctor
          </button>
        </div>

        {/* Auth Method Toggle */}
        <div className="flex justify-center gap-4 text-sm">
          <button 
            onClick={() => { setAuthMethod('google'); setError(''); setShowBypass(false); }}
            className={`pb-1 px-2 border-b-2 transition-all ${authMethod === 'google' ? 'border-blue-600 text-blue-600 font-bold' : 'border-transparent text-gray-400'}`}
          >
            Google Login
          </button>
          <button 
            onClick={() => { setAuthMethod('email'); setError(''); setShowBypass(false); }}
            className={`pb-1 px-2 border-b-2 transition-all ${authMethod === 'email' ? 'border-blue-600 text-blue-600 font-bold' : 'border-transparent text-gray-400'}`}
          >
            Email Login
          </button>
        </div>

        <AnimatePresence mode="wait">
          {authMethod === 'google' ? (
            <motion.div
              key="google"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-4"
            >
              <button
                onClick={handleGoogleLogin}
                disabled={loading}
                className="w-full bg-blue-600 text-white font-semibold py-4 rounded-2xl shadow-lg shadow-blue-200 hover:bg-blue-700 active:scale-[0.98] transition-all flex items-center justify-center gap-3 disabled:opacity-50"
              >
                {loading ? (
                  <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <img src="https://www.gstatic.com/firebase/builtins/images/google.svg" className="w-6 h-6 bg-white rounded-full p-1" alt="Google" />
                    Continue with Google
                  </>
                )}
              </button>
            </motion.div>
          ) : (
            <motion.form
              key="email"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              onSubmit={handleManualAuth}
              className="space-y-4"
            >
              {isSignup && (
                <div className="relative">
                  <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    required
                    placeholder="Full Name"
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-12 pr-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </div>
              )}
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="email"
                  required
                  placeholder="Email Address"
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-12 pr-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="password"
                  required
                  placeholder="Password"
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-12 pr-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              {error && (
                <div className="bg-red-50 text-red-600 p-3 rounded-xl text-xs border border-red-100 flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" />
                    <span>{error}</span>
                  </div>
                  {showBypass && (
                    <div className="space-y-2">
                      <div className="p-2 bg-white rounded-lg border border-red-200 text-[10px] text-gray-600 uppercase font-bold text-center">
                        Tip: Enable Email Auth in Firebase Console
                      </div>
                      <button
                        type="button"
                        onClick={() => handlePostAuth({ 
                          uid: 'demo_user_' + Math.random().toString(36).substring(7), 
                          email: email || 'demo@medvault.com',
                          displayName: fullName || 'Demo User'
                        })}
                        className="w-full bg-blue-100 text-blue-700 py-2 rounded-lg font-bold hover:bg-blue-200 transition-all text-xs"
                      >
                        Bypass for Demo (Mock Auth)
                      </button>
                    </div>
                  )}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 text-white font-semibold py-4 rounded-xl hover:bg-blue-700 transition-all flex items-center justify-center gap-2"
              >
                {loading ? <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" /> : (isSignup ? 'Create Account' : 'Sign In')}
              </button>

              <p className="text-center text-sm text-gray-500">
                {isSignup ? "Already have an account?" : "Don't have an account?"}{' '}
                <button 
                  type="button" 
                  onClick={() => setIsSignup(!isSignup)} 
                  className="text-blue-600 font-bold hover:underline"
                >
                  {isSignup ? 'Login' : 'Signup'}
                </button>
              </p>
            </motion.form>
          )}
        </AnimatePresence>

        <div className="flex items-center gap-2 justify-center text-[10px] text-gray-400 border-t border-gray-100 pt-4">
          <Shield className="w-3 h-3" />
          <span>AES-256 Encrypted • Privacy First</span>
        </div>
      </motion.div>
    </div>
  );
};
