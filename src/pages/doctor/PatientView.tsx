import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { db } from '../../lib/firebase';
import { doc, getDoc, collection, query, where, orderBy, getDocs } from 'firebase/firestore';
import { UserProfile, MedicalRecord } from '../../types';
import { motion, AnimatePresence } from 'motion/react';
import { Navbar } from '../../components/Navbar';
import { 
  ArrowLeft, 
  User as UserIcon, 
  Droplets, 
  Activity, 
  Lock, 
  ShieldAlert,
  FileText,
  Calendar,
  ExternalLink,
  Loader2
} from 'lucide-react';

export const PatientView: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [patient, setPatient] = useState<UserProfile | null>(null);
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      if (!id) return;
      setLoading(true);
      setError('');

      try {
        // 1. Fetch patient profile
        const patientSnap = await getDoc(doc(db, 'users', id));
        if (!patientSnap.exists()) {
          setError('Patient not found.');
          setLoading(false);
          return;
        }

        const patientData = patientSnap.data() as UserProfile;
        setPatient(patientData);

        // 2. Check if sharing is enabled
        if (!patientData.isSharingEnabled) {
          setLoading(false);
          return;
        }

        // 3. Fetch records
        const q = query(
          collection(db, 'records'),
          where('patientId', '==', id),
          orderBy('createdAt', 'desc')
        );
        const recordsSnap = await getDocs(q);
        const docs = recordsSnap.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as MedicalRecord[];
        setRecords(docs);
      } catch (err) {
        console.error(err);
        setError('Unauthorized access or patient data is restricted.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="flex flex-col items-center gap-4">
        <Loader2 className="w-12 h-12 text-blue-600 animate-spin" />
        <p className="text-gray-500 font-medium">Fetching patient data...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 pt-16">
      <Navbar />
      
      <main className="max-w-lg mx-auto p-6 space-y-6">
        <div className="flex items-center gap-2">
          <button onClick={() => navigate('/doctor/dashboard')} className="p-2 -ml-2 text-gray-500 hover:text-blue-600 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h2 className="text-2xl font-bold text-gray-900">Patient Details</h2>
        </div>

        {error ? (
          <div className="bg-white rounded-3xl p-10 border border-red-100 flex flex-col items-center text-center gap-4">
            <div className="bg-red-50 p-4 rounded-full text-red-500">
              <ShieldAlert className="w-12 h-12" />
            </div>
            <div className="space-y-1">
              <p className="text-xl font-bold text-gray-900">Access Restricted</p>
              <p className="text-gray-500">{error}</p>
            </div>
            <button 
              onClick={() => navigate('/doctor/dashboard')}
              className="mt-2 text-blue-600 font-bold hover:underline"
            >
              Return to Portal
            </button>
          </div>
        ) : patient && !patient.isSharingEnabled ? (
          <div className="bg-white rounded-3xl p-10 border border-gray-100 flex flex-col items-center text-center gap-4">
            <div className="bg-gray-50 p-4 rounded-full text-gray-400">
              <Lock className="w-12 h-12" />
            </div>
            <div className="space-y-1">
              <p className="text-xl font-bold text-gray-900">Data Sharing OFF</p>
              <p className="text-gray-500">This patient has not shared their medical data with you.</p>
            </div>
             <div className="bg-blue-50 p-4 rounded-2xl text-blue-700 text-sm mt-2">
              <p>Please ask the patient to toggle <strong>Sharing ON</strong> in their dashboard.</p>
            </div>
          </div>
        ) : patient && (
          <div className="space-y-6">
            {/* Patient Header */}
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 flex items-center gap-4"
            >
              <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600">
                <UserIcon className="w-8 h-8" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">{patient.name}</h2>
                <p className="text-gray-500 text-sm">{patient.email}</p>
              </div>
            </motion.div>

            {/* Vitals */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white p-4 rounded-3xl shadow-sm border border-gray-100 flex items-center gap-3">
                <div className="bg-red-50 p-2 rounded-xl text-red-600">
                  <Droplets className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-gray-400">Blood</p>
                  <p className="font-bold text-gray-900">{patient.bloodGroup || 'N/A'}</p>
                </div>
              </div>
              <div className="bg-white p-4 rounded-3xl shadow-sm border border-gray-100 flex items-center gap-3">
                <div className="bg-green-50 p-2 rounded-xl text-green-600">
                  <Activity className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-xs text-gray-400">Age</p>
                  <p className="font-bold text-gray-900">{patient.age || 'N/A'}</p>
                </div>
              </div>
            </div>

            {/* Address */}
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
               <p className="text-xs text-gray-400 mb-2 uppercase tracking-wider font-bold">Residing Address</p>
               <p className="text-gray-700 leading-relaxed">{patient.address || 'No address provided'}</p>
            </div>

            {/* Records Timeline */}
            <div className="space-y-4">
              <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2 px-2">
                <FileText className="w-5 h-5 text-blue-600" />
                Medical Records
              </h3>

              {records.length === 0 ? (
                <div className="bg-white rounded-3xl p-8 text-center border border-dashed border-gray-200">
                  <p className="text-gray-500">No medical records uploaded by patient.</p>
                </div>
              ) : (
                <div className="relative space-y-4 before:content-[''] before:absolute before:left-6 before:top-4 before:bottom-4 before:w-0.5 before:bg-gray-100">
                  {records.map((record, index) => (
                    <motion.div 
                      key={record.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="relative pl-12"
                    >
                      <div className={`absolute left-4 top-4 w-4 h-4 rounded-full border-4 border-white shadow-sm ${
                        record.type === 'prescription' ? 'bg-blue-600' : 'bg-green-600'
                      }`} />

                      <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 space-y-3">
                        <div className="flex items-start justify-between">
                          <div>
                            <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider mb-1 ${
                              record.type === 'prescription' ? 'bg-blue-50 text-blue-700' : 'bg-green-50 text-green-700'
                            }`}>
                              {record.type}
                            </span>
                            <h3 className="font-bold text-gray-900 text-sm line-clamp-1">{record.fileName}</h3>
                          </div>
                          <div className="text-gray-400 text-[10px] flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {record.createdAt?.toDate().toLocaleDateString()}
                          </div>
                        </div>

                        <a 
                          href={record.fileURL} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 text-blue-600 text-xs font-bold hover:underline"
                        >
                          <ExternalLink className="w-3 h-3" />
                          View Document
                        </a>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
