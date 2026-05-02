import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth, db } from '../../lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { Navbar } from '../../components/Navbar';
import { 
  Search, 
  User as UserIcon, 
  QrCode, 
  AlertCircle, 
  ArrowRight, 
  Loader2, 
  Camera, 
  X, 
  ShieldCheck,
  Stethoscope,
  BriefcaseMedical,
  History
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Html5QrcodeScanner } from 'html5-qrcode';

export const DoctorDashboard: React.FC = () => {
  const [patientId, setPatientId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showScanner, setShowScanner] = useState(false);
  const [doctorProfile, setDoctorProfile] = useState<any>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDocProfile = async () => {
      const user = auth.currentUser;
      if (user) {
        const snap = await getDoc(doc(db, 'users', user.uid));
        if (snap.exists()) setDoctorProfile(snap.data());
      }
    };
    fetchDocProfile();
  }, []);

  useEffect(() => {
    if (showScanner) {
      const scanner = new Html5QrcodeScanner(
        "reader",
        { fps: 10, qrbox: { width: 250, height: 250 } },
        /* verbose= */ false
      );

      scanner.render((decodedText) => {
        // Handle scanned QR
        //medvault:patient:ID or just URL
        let id = decodedText;
        if (decodedText.includes('/doctor/patient/')) {
          id = decodedText.split('/doctor/patient/')[1];
        }
        
        setPatientId(id);
        setShowScanner(false);
        scanner.clear();
      }, (err) => {
        // error scanning
      });

      return () => {
        scanner.clear();
      };
    }
  }, [showScanner]);

  const handleSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!patientId.trim()) return;

    setLoading(true);
    setError('');

    try {
      const idToSearch = patientId.trim();
      const patientRef = doc(db, 'users', idToSearch);
      const patientSnap = await getDoc(patientRef);

      if (patientSnap.exists()) {
        const data = patientSnap.data();
        if (data.role === 'patient') {
          navigate(`/doctor/patient/${idToSearch}`);
        } else {
          setError('This ID belongs to another doctor.');
        }
      } else {
        setError('Patient record not found.');
      }
    } catch (err) {
      setError('Error accessing patient data.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-16 pb-24">
      <Navbar />
      
      <main className="max-w-md mx-auto p-6 space-y-8">
        {/* Doctor Header */}
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h2 className="text-2xl font-bold text-gray-900">Portal Dashboard</h2>
            <p className="text-sm text-gray-500">Welcome, {doctorProfile?.name || 'Doctor'}</p>
          </div>
          <div className="bg-blue-600/10 p-3 rounded-2xl text-blue-600">
            <Stethoscope className="w-6 h-6" />
          </div>
        </div>

        {/* Quick Access Card */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-[2rem] shadow-xl shadow-gray-200/50 border border-gray-100 overflow-hidden"
        >
          <div className="bg-blue-600 p-6 text-white text-center space-y-2">
            <div className="bg-white/20 w-16 h-16 rounded-3xl mx-auto flex items-center justify-center">
              <QrCode className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-bold">Access Patient</h3>
            <p className="text-blue-100 text-sm">Scan QR or enter ID to view files</p>
          </div>

          <div className="p-8 space-y-6">
            <div className="flex gap-4">
              <button 
                onClick={() => setShowScanner(true)}
                className="flex-1 bg-gray-50 border border-gray-200 p-4 rounded-2xl flex flex-col items-center gap-2 hover:bg-blue-50 hover:border-blue-200 transition-all group"
              >
                <div className="bg-white p-3 rounded-xl shadow-sm text-gray-400 group-hover:text-blue-600 transition-colors">
                  <Camera className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-gray-600 group-hover:text-blue-700">Open Camera</span>
              </button>
              
              <div className="flex-1 bg-gray-50 border border-gray-200 p-4 rounded-2xl flex flex-col items-center gap-2">
                <div className="bg-white p-3 rounded-xl shadow-sm text-gray-400">
                  <History className="w-5 h-5" />
                </div>
                <span className="text-xs font-bold text-gray-600">Recent Visits</span>
              </div>
            </div>

            <div className="relative flex items-center gap-2">
              <div className="flex-1 relative">
                <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input 
                  type="text" 
                  placeholder="Patient Unique ID..."
                  className="w-full bg-gray-50 border border-gray-200 rounded-2xl pl-10 pr-4 py-4 focus:ring-2 focus:ring-blue-500 outline-none transition-all font-mono text-xs"
                  value={patientId}
                  onChange={(e) => setPatientId(e.target.value)}
                />
              </div>
            </div>

            {error && (
              <div className="flex items-center gap-2 text-red-600 text-xs bg-red-50 p-3 rounded-xl border border-red-100">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <p className="font-medium">{error}</p>
              </div>
            )}

            <button
              onClick={() => handleSearch()}
              disabled={loading || !patientId.trim()}
              className="w-full bg-blue-600 text-white font-bold py-4 rounded-2xl shadow-lg shadow-blue-300 hover:bg-blue-700 active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (
                <>
                  Verify Access
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </button>
          </div>
        </motion.div>

        {/* Info Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm space-y-3">
            <div className="bg-green-50 w-10 h-10 rounded-xl flex items-center justify-center text-green-600">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Security</p>
              <p className="text-xs font-medium text-gray-600">Encrypted Access</p>
            </div>
          </div>
          <div className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm space-y-3">
            <div className="bg-orange-50 w-10 h-10 rounded-xl flex items-center justify-center text-orange-600">
              <BriefcaseMedical className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Total Patients</p>
              <p className="text-xs font-medium text-gray-600">Active History</p>
            </div>
          </div>
        </div>
      </main>

      {/* QR Scanner Modal */}
      <AnimatePresence>
        {showScanner && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/80 z-[100] flex flex-col items-center justify-center p-6 backdrop-blur-sm"
          >
            <div className="w-full max-w-sm bg-white rounded-3xl overflow-hidden shadow-2xl">
              <div className="p-4 bg-gray-50 flex items-center justify-between border-b">
                <h3 className="font-bold">Scan Patient QR</h3>
                <button onClick={() => setShowScanner(false)} className="p-1 hover:bg-gray-200 rounded-full transition-colors">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="p-4 bg-black aspect-square" id="reader"></div>
              <div className="p-6 text-center text-sm text-gray-500">
                Hold the patient's dashboard QR code within the frame.
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

function Shield({ className }: { className?: string }) {
  return (
    <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/></svg>
  )
}
