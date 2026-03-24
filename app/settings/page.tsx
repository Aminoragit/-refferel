'use client';

import React, { useState } from 'react';
import { useAuth } from '@/components/FirebaseProvider';
import { auth, db } from '@/lib/firebase';
import { deleteUser } from 'firebase/auth';
import { doc, deleteDoc } from 'firebase/firestore';
import { Settings as SettingsIcon, Trash2, AlertTriangle, X, ArrowLeft, LogOut, Edit3 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';

export default function SettingsPage() {
  const { user, loading } = useAuth();
  const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const router = useRouter();

  const handleDeleteAccount = async () => {
    if (!user) return;
    setShowConfirm(false);

    try {
      // Delete user document from Firestore
      await deleteDoc(doc(db, 'users', user.uid));
      // Delete user from Firebase Auth
      await deleteUser(user);
      setStatus({ type: 'success', message: 'Account deleted successfully.' });
      router.push('/');
    } catch (error: any) {
      console.error(error);
      if (error.code === 'auth/requires-recent-login') {
        setStatus({ type: 'error', message: 'Please log out and log back in to delete your account.' });
      } else {
        setStatus({ type: 'error', message: 'Failed to delete account. Please try again later.' });
      }
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 text-blue-600">
      <div className="w-8 h-8 border-2 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
    </div>
  );

  if (!user) return null;

  return (
    <div className="min-h-screen bg-white text-zinc-900 font-sans pb-20 md:pb-0">
      <div className="border-b border-zinc-200 p-4 sticky top-0 bg-white/80 backdrop-blur-md z-10 flex items-center gap-3">
        <button onClick={() => router.back()} className="p-1 hover:bg-zinc-100 rounded-full transition-colors">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-xl font-bold tracking-tight text-zinc-900">Settings</h1>
      </div>

      <main className="w-full">
        <div className="divide-y divide-zinc-200">
          
          {/* Account Section */}
          <div className="p-6 space-y-4">
            <h2 className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Account</h2>
            
            <div className="space-y-4">
              <div className="flex flex-col gap-1">
                <span className="text-sm font-bold text-zinc-900">Email</span>
                <span className="text-sm text-zinc-500">{user.email}</span>
              </div>
              
              <div className="flex flex-col gap-1">
                <span className="text-sm font-bold text-zinc-900">Joined</span>
                <span className="text-sm text-zinc-500">{new Date(user.metadata.creationTime || '').toLocaleDateString()}</span>
              </div>
            </div>
          </div>

          {/* Admin Tools */}
          {user.email === 'wjsxkxk1@gmail.com' && (
            <div className="p-6 space-y-4">
              <h2 className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Admin</h2>
              <button 
                onClick={() => router.push('/seed')}
                className="w-full py-2.5 bg-zinc-900 text-white rounded-xl font-bold text-sm hover:bg-zinc-800 transition-colors"
              >
                Seed Database
              </button>
            </div>
          )}

          {/* Actions Section */}
          <div className="p-6 space-y-2">
            <button 
              onClick={() => router.push('/profile/edit')}
              className="w-full flex items-center gap-3 p-3 text-zinc-900 hover:bg-zinc-50 rounded-xl transition-colors text-sm font-bold"
            >
              <Edit3 size={20} />
              Edit Profile
            </button>

            <button 
              onClick={() => auth.signOut()}
              className="w-full flex items-center gap-3 p-3 text-zinc-900 hover:bg-zinc-50 rounded-xl transition-colors text-sm font-bold"
            >
              <LogOut size={20} />
              Log Out
            </button>

            <button 
              onClick={() => setShowConfirm(true)}
              className="w-full flex items-center gap-3 p-3 text-red-500 hover:bg-red-50 rounded-xl transition-colors text-sm font-bold"
            >
              <Trash2 size={20} />
              Delete Account
            </button>
          </div>

        </div>
      </main>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {showConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-xl"
            >
              <h3 className="text-lg font-bold text-zinc-900 mb-2">Delete Account?</h3>
              <p className="text-sm text-zinc-500 mb-6">
                This action cannot be undone. All your data, including referrals, will be permanently deleted.
              </p>
              
              {status && status.type === 'error' && (
                <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-lg">
                  {status.message}
                </div>
              )}

              <div className="flex gap-3">
                <button 
                  onClick={() => setShowConfirm(false)}
                  className="flex-1 py-2.5 bg-zinc-100 text-zinc-900 rounded-xl font-bold text-sm hover:bg-zinc-200 transition-colors"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleDeleteAccount}
                  className="flex-1 py-2.5 bg-red-500 text-white rounded-xl font-bold text-sm hover:bg-red-600 transition-colors"
                >
                  Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
