'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/components/FirebaseProvider';
import { db } from '@/lib/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { Edit3, Check, AlertCircle, ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function ProfileEditPage() {
  const { user, profile, loading } = useAuth();
  const [displayName, setDisplayName] = useState<string>('');
  const [bio, setBio] = useState<string>('');
  const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  const router = useRouter();

  useEffect(() => {
    let isMounted = true;
    const updateState = () => {
      if (profile && isMounted) {
        setDisplayName((prev: string) => prev === '' ? (profile.displayName || user?.displayName || '') : prev);
        setBio((prev: string) => prev === '' ? (profile.bio || '') : prev);
      }
    };
    updateState();
    return () => { isMounted = false; };
  }, [profile, user]);

  const handleSave = async () => {
    if (!user) return;
    if (displayName.length < 2) {
      setStatus({ type: 'error', message: 'Name must be at least 2 characters long.' });
      return;
    }
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        displayName,
        bio
      });
      setStatus({ type: 'success', message: 'Profile updated successfully!' });
      setTimeout(() => router.push(`/profile/${profile?.referralCode || user.uid}`), 1500);
    } catch (error) {
      console.error(error);
      setStatus({ type: 'error', message: 'Failed to update profile.' });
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
      <div className="border-b border-zinc-200 p-4 sticky top-0 bg-white/80 backdrop-blur-md z-10 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => router.back()} className="p-1 hover:bg-zinc-100 rounded-full transition-colors">
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-xl font-bold tracking-tight text-zinc-900">Edit Profile</h1>
        </div>
        <button 
          onClick={handleSave} 
          className="text-blue-500 font-bold text-sm hover:text-blue-600"
        >
          Done
        </button>
      </div>

      <main className="w-full p-6">
        <div className="space-y-6">
          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Name</label>
            <input 
              type="text" 
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full border-b border-zinc-200 py-2 text-zinc-900 focus:outline-none focus:border-zinc-900 transition-colors bg-transparent"
              placeholder="Your name"
            />
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Bio</label>
            <textarea 
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={3}
              className="w-full border-b border-zinc-200 py-2 text-zinc-900 focus:outline-none focus:border-zinc-900 transition-colors resize-none bg-transparent"
              placeholder="Write something about yourself..."
            />
          </div>
        </div>

        {status && (
          <div className={`mt-8 p-3 text-sm font-bold text-center rounded-lg ${status.type === 'success' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
            {status.message}
          </div>
        )}
      </main>
    </div>
  );
}
