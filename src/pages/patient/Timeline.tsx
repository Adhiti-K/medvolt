import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth, db } from '../../lib/firebase';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { MedicalRecord } from '../../types';
import { motion } from 'motion/react';
import { Navbar } from '../../components/Navbar';
import { FileText, Calendar, ExternalLink, ArrowLeft, Filter, Search } from 'lucide-react';

export const Timeline: React.FC = () => {
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) {
      navigate('/login');
      return;
    }

    const q = query(
      collection(db, 'records'),
      where('patientId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsub = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as MedicalRecord[];
      setRecords(docs);
      setLoading(false);
    });

    return () => unsub();
  }, [navigate]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="w-12 h-12 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 pt-16">
      <Navbar />
      
      <main className="max-w-lg mx-auto p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button onClick={() => navigate(-1)} className="p-2 -ml-2 text-gray-500 hover:text-blue-600 transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h2 className="text-2xl font-bold text-gray-900">Medical Timeline</h2>
          </div>
          <div className="bg-white p-2 rounded-xl shadow-sm border border-gray-100 text-gray-500">
            <Filter className="w-5 h-5" />
          </div>
        </div>

        {records.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 flex flex-col items-center gap-4">
            <div className="bg-gray-50 p-6 rounded-full text-gray-300">
              <FileText className="w-12 h-12" />
            </div>
            <div className="space-y-1">
              <p className="font-bold text-gray-900">No records found</p>
              <p className="text-sm text-gray-500">Add your first prescription or report.</p>
            </div>
            <button 
              onClick={() => navigate('/patient/upload')}
              className="mt-2 text-blue-600 font-bold hover:underline"
            >
              Upload Now
            </button>
          </div>
        ) : (
          <div className="relative space-y-6 before:content-[''] before:absolute before:left-6 before:top-4 before:bottom-4 before:w-0.5 before:bg-gray-200">
            {records.map((record, index) => (
              <motion.div 
                key={record.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className="relative pl-12"
              >
                {/* Timeline Dot */}
                <div className={`absolute left-4 top-4 w-4 h-4 rounded-full border-4 border-white shadow-sm ring-2 ${
                  record.type === 'prescription' ? 'bg-blue-600 ring-blue-100' : 'bg-green-600 ring-green-100'
                }`} />

                <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 space-y-4 group hover:shadow-md transition-all">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className={`inline-block px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider mb-2 ${
                        record.type === 'prescription' ? 'bg-blue-50 text-blue-700' : 'bg-green-50 text-green-700'
                      }`}>
                        {record.type}
                      </span>
                      <h3 className="font-bold text-gray-900 line-clamp-1">{record.fileName}</h3>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-1.5 text-gray-400 text-xs font-medium">
                        <Calendar className="w-3 h-3" />
                        {record.createdAt?.toDate().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <a 
                      href={record.fileURL} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 text-blue-600 text-sm font-bold hover:text-blue-700 hover:underline"
                    >
                      <ExternalLink className="w-4 h-4" />
                      View Document
                    </a>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};
