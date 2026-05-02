import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { auth, db } from '../../lib/firebase';
import { doc, onSnapshot, updateDoc } from 'firebase/firestore';
import { UserProfile } from '../../types';
import { motion, AnimatePresence } from 'motion/react';
import { QRCodeSVG } from 'qrcode.react';
import { Navbar } from '../../components/Navbar';
import { 
  Upload, 
  Clock, 
  Share2, 
  User as UserIcon, 
  Activity, 
  MapPin, 
  Droplets,
  ChevronRight,
  Eye,
  EyeOff,
  Bell,
  CheckCircle,
  Plus
} from 'lucide-react';

export const PatientDashboard: React.FC = () => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [reminders, setReminders] = useState([
    { id: 1, text: "Take Morning Insulin", completed: false, time: "08:00 AM" },
    { id: 2, text: "Drink 2L Water", completed: true, time: "Daily goal" },
    { id: 3, text: "Check Blood Pressure", completed: false, time: "06:00 PM" }
  ]);
  const navigate = useNavigate();

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) {
      navigate('/login');
      return;
    }

    const unsub = onSnapshot(doc(db, 'users', user.uid), (doc) => {
      if (doc.exists()) {
        setProfile(doc.data() as UserProfile);
      }
      setLoading(false);
    });

    return () => unsub();
  }, [navigate]);

  const toggleSharing = async () => {
    if (!profile) return;
    await updateDoc(doc(db, 'users', profile.id), {
      isSharingEnabled: !profile.isSharingEnabled
    });
  };

  const toggleReminder = (id: number) => {
    setReminders(prev => prev.map(r => r.id === id ? { ...r, completed: !r.completed } : r));
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!profile) return null;

  const patientViewUrl = `${window.location.origin}/doctor/patient/${profile.id}`;

  return (
    <div className="min-h-screen bg-gray-50 pt-16 pb-32">
      <Navbar />
      
      <main className="max-w-lg mx-auto p-4 space-y-6">
        {/* Welcome Section */}
        <motion.div 
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          className="px-2 pt-4"
        >
          <h1 className="text-3xl font-bold text-gray-900 leading-tight">
            Hi, {profile.name.split(' ')[0]} 👋
          </h1>
          <p className="text-gray-500 font-medium">Keep tracking your health records.</p>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4">
          <motion.div 
            whileHover={{ y: -2 }}
            className="bg-blue-600 p-5 rounded-[2rem] text-white shadow-lg shadow-blue-200 space-y-4"
          >
            <div className="bg-white/20 w-10 h-10 rounded-2xl flex items-center justify-center">
              <Droplets className="w-5 h-5" />
            </div>
            <div>
              <p className="text-blue-100 text-[10px] font-bold uppercase tracking-wider">Blood Group</p>
              <p className="text-xl font-bold">{profile.bloodGroup}</p>
            </div>
          </motion.div>

          <motion.div 
            whileHover={{ y: -2 }}
            className="bg-white p-5 rounded-[2rem] border border-gray-100 shadow-sm space-y-4"
          >
            <div className="bg-green-50 w-10 h-10 rounded-2xl flex items-center justify-center text-green-600">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <p className="text-gray-400 text-[10px] font-bold uppercase tracking-wider">Age</p>
              <p className="text-xl font-bold text-gray-900">{profile.age} Years</p>
            </div>
          </motion.div>
        </div>

        {/* Reminders Section */}
        <section className="space-y-4">
          <div className="flex items-center justify-between px-2">
            <h3 className="font-bold text-gray-900 flex items-center gap-2">
              <Bell className="w-4 h-4 text-blue-600" />
              Reminders
            </h3>
            <button className="text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1.5 rounded-xl flex items-center gap-1">
              <Plus className="w-3 h-3" /> Add
            </button>
          </div>
          
          <div className="bg-white rounded-3xl p-4 shadow-sm border border-gray-100 space-y-3">
            {reminders.map((rem) => (
              <div 
                key={rem.id}
                onClick={() => toggleReminder(rem.id)}
                className={`group flex items-center gap-3 p-3 rounded-2xl transition-all cursor-pointer ${
                  rem.completed ? 'bg-gray-50 opacity-60' : 'bg-gray-50 hover:bg-white border border-transparent hover:border-blue-100'
                }`}
              >
                <div className={`w-6 h-6 rounded-lg flex items-center justify-center transition-colors ${
                  rem.completed ? 'bg-blue-600 text-white' : 'bg-white border-2 border-gray-200 text-transparent'
                }`}>
                  <CheckCircle className="w-4 h-4" />
                </div>
                <div className="flex-1">
                  <p className={`text-sm font-bold ${rem.completed ? 'line-through text-gray-400' : 'text-gray-700'}`}>
                    {rem.text}
                  </p>
                  <p className="text-[10px] text-gray-400">{rem.time}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Main Actions */}
        <div className="grid grid-cols-2 gap-3">
          <Link 
            to="/patient/upload"
            className="bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100 text-center space-y-3 hover:border-blue-200 hover:shadow-md transition-all active:scale-95"
          >
            <div className="bg-blue-50 w-12 h-12 rounded-2xl flex items-center justify-center text-blue-600 mx-auto">
              <Upload className="w-6 h-6" />
            </div>
            <p className="font-bold text-sm">Upload</p>
          </Link>

          <Link 
            to="/patient/timeline"
            className="bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100 text-center space-y-3 hover:border-indigo-200 hover:shadow-md transition-all active:scale-95"
          >
            <div className="bg-indigo-50 w-12 h-12 rounded-2xl flex items-center justify-center text-indigo-600 mx-auto">
              <Clock className="w-6 h-6" />
            </div>
            <p className="font-bold text-sm">Records</p>
          </Link>
        </div>

        {/* Sharing Control */}
        <motion.div 
          className={`p-6 rounded-[2rem] border-2 transition-all flex flex-col gap-4 ${
            profile.isSharingEnabled 
              ? 'bg-blue-600 border-blue-500 shadow-xl shadow-blue-200 text-white' 
              : 'bg-white border-gray-100 shadow-sm text-gray-900'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className={`p-3 rounded-2xl ${profile.isSharingEnabled ? 'bg-white/20' : 'bg-blue-50 text-blue-600'}`}>
                {profile.isSharingEnabled ? <Eye className="w-6 h-6" /> : <EyeOff className="w-6 h-6" />}
              </div>
              <div>
                <h4 className="font-bold">Privacy Control</h4>
                <p className={`text-xs ${profile.isSharingEnabled ? 'text-blue-100' : 'text-gray-400'}`}>
                  {profile.isSharingEnabled ? 'Doctors can scan your QR' : 'Your data is locked'}
                </p>
              </div>
            </div>
            <button 
              onClick={toggleSharing}
              className={`w-14 h-8 rounded-full p-1 transition-colors relative ${profile.isSharingEnabled ? 'bg-white' : 'bg-gray-200'}`}
            >
              <div className={`w-6 h-6 rounded-full shadow-sm transition-transform absolute top-1 ${
                profile.isSharingEnabled ? 'left-7 bg-blue-600' : 'left-1 bg-white'
              }`} />
            </button>
          </div>

          <AnimatePresence>
            {profile.isSharingEnabled && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="pt-4 border-t border-white/10 flex flex-col items-center gap-4"
              >
                <div className="bg-white p-4 rounded-3xl shadow-lg">
                  <QRCodeSVG 
                    value={patientViewUrl} 
                    size={140}
                    level="H"
                    includeMargin={true}
                  />
                </div>
                <div className="text-center space-y-1">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-blue-100">Unique ID</p>
                  <p className="text-xs font-mono bg-white/10 px-3 py-1 rounded-full">{profile.id}</p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </main>
    </div>
  );
};
