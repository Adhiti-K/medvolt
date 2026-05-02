import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth, db, storage } from '../../lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { motion } from 'motion/react';
import { Navbar } from '../../components/Navbar';
import { Upload, FileType, CheckCircle2, AlertCircle, ArrowLeft, Loader2 } from 'lucide-react';

export const UploadRecord: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [type, setType] = useState<'prescription' | 'report'>('prescription');
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError('');
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !auth.currentUser) return;

    setUploading(true);
    setError('');

    try {
      // 1. Upload to Firebase Storage
      const storagePath = `records/${auth.currentUser.uid}/${Date.now()}_${file.name}`;
      const storageRef = ref(storage, storagePath);
      await uploadBytes(storageRef, file);
      const fileURL = await getDownloadURL(storageRef);

      // 2. Save metadata to Firestore
      await addDoc(collection(db, 'records'), {
        patientId: auth.currentUser.uid,
        fileURL,
        fileName: file.name,
        type,
        createdAt: serverTimestamp(),
      });

      navigate('/patient/timeline');
    } catch (err: any) {
      console.error(err);
      setError('Failed to upload file. Please check rules or file size.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-16">
      <Navbar />
      
      <main className="max-w-md mx-auto p-6 space-y-6">
        <div className="flex items-center gap-2">
          <button onClick={() => navigate(-1)} className="p-2 -ml-2 text-gray-500 hover:text-blue-600 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h2 className="text-2xl font-bold text-gray-900">Upload Record</h2>
        </div>

        <form onSubmit={handleUpload} className="space-y-6">
          {/* File Dropzone */}
          <div 
            className={`relative border-2 border-dashed rounded-3xl p-10 flex flex-col items-center justify-center gap-4 transition-all ${
              file ? 'border-blue-600 bg-blue-50' : 'border-gray-200 bg-white hover:border-blue-400'
            }`}
          >
            <input 
              type="file" 
              className="absolute inset-0 opacity-0 cursor-pointer"
              onChange={handleFileChange}
              accept=".pdf,image/*"
            />
            {file ? (
              <>
                <div className="bg-blue-600 p-4 rounded-2xl text-white shadow-lg shadow-blue-200">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div className="text-center">
                  <p className="font-bold text-blue-700 truncate max-w-[200px]">{file.name}</p>
                  <p className="text-xs text-blue-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                </div>
              </>
            ) : (
              <>
                <div className="bg-gray-100 p-4 rounded-2xl text-gray-400">
                  <Upload className="w-8 h-8" />
                </div>
                <div className="text-center">
                  <p className="font-bold text-gray-900">Choose a file</p>
                  <p className="text-sm text-gray-500">PDF or Images (Max 5MB)</p>
                </div>
              </>
            )}
          </div>

          {/* Type Selector */}
          <div className="space-y-3">
            <label className="text-sm font-medium text-gray-700 ml-1">Record Type</label>
            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => setType('prescription')}
                className={`flex-1 p-4 rounded-2xl border-2 transition-all flex items-center justify-center gap-3 font-semibold ${
                  type === 'prescription' ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-gray-100 bg-white text-gray-500'
                }`}
              >
                <FileType className="w-5 h-5" />
                Prescription
              </button>
              <button
                type="button"
                onClick={() => setType('report')}
                className={`flex-1 p-4 rounded-2xl border-2 transition-all flex items-center justify-center gap-3 font-semibold ${
                  type === 'report' ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-gray-100 bg-white text-gray-500'
                }`}
              >
                <FileType className="w-5 h-5" />
                Report
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 p-4 rounded-2xl flex items-center gap-3 text-sm border border-red-100">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <p>{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={!file || uploading}
            className="w-full bg-blue-600 text-white font-bold py-5 rounded-2xl shadow-lg shadow-blue-200 hover:bg-blue-700 active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-3"
          >
            {uploading ? (
              <>
                <Loader2 className="w-6 h-6 animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <CheckCircle2 className="w-6 h-6" />
                Upload Record
              </>
            )}
          </button>
        </form>
      </main>
    </div>
  );
};
