'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { auth, db } from '@/lib/firebase';
import { GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import { useAuth } from './FirebaseProvider';
import { LogIn, Copy, Check, Star, Trash2, Plus, Settings } from 'lucide-react';
import { PLATFORMS } from '@/lib/constants';
import CopyButton from './CopyButton';
import { motion, AnimatePresence } from 'motion/react';
import { doc, updateDoc, getDocs, collection, query, where, addDoc, serverTimestamp, orderBy, limit } from 'firebase/firestore';
import Link from 'next/link';

export default function Dashboard() {
  const { user, profile, loading } = useAuth();
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  const [newReferral, setNewReferral] = useState({ platform: '', title: '', description: '', codeOrLink: '', isRepresentative: false });
  const [recommendedUsers, setRecommendedUsers] = useState<any[]>([]);

  useEffect(() => {
    if (user) {
      // Fetch some recommended users (random or recent)
      const fetchRecommendations = async () => {
        const q = query(collection(db, 'users'), orderBy('createdAt', 'desc'), limit(3));
        const snap = await getDocs(q);
        const recs = snap.docs.map(d => ({ id: d.id, ...d.data() } as any)).filter((u: any) => u.uid !== user.uid);
        setRecommendedUsers(recs);
      };
      fetchRecommendations();
    }
  }, [user]);

  const login = async () => {
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
  };

  const copyToClipboard = () => {
    const url = `${window.location.origin}?ref=${profile?.referralCode}`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const registerReferral = async () => {
    if (!newReferral.platform || !newReferral.title || !newReferral.description || !newReferral.codeOrLink) {
      setStatus({ type: 'error', message: 'All fields are required.' });
      return;
    }
    if (newReferral.title.length > 10) {
      setStatus({ type: 'error', message: 'Title must be 10 characters or less.' });
      return;
    }
    
    const currentReferrals = profile?.referrals || [];
    if (currentReferrals.length >= 10) {
      setStatus({ type: 'error', message: 'Maximum 10 referrals allowed.' });
      return;
    }

    let updatedReferrals = [...currentReferrals];
    
    // Check representative limit
    if (newReferral.isRepresentative) {
      const repCount = updatedReferrals.filter(r => r.isRepresentative).length;
      if (repCount >= 3) {
        setStatus({ type: 'error', message: 'Maximum 3 representative referrals allowed.' });
        return;
      }
    }

    try {
      const userRef = doc(db, 'users', user!.uid);
      updatedReferrals.push({ 
        ...newReferral, 
        id: Date.now().toString(),
        createdAt: new Date().toISOString() 
      });
      
      await updateDoc(userRef, { referrals: updatedReferrals });
      setStatus({ type: 'success', message: 'Referral registered!' });
      setNewReferral({ platform: '', title: '', description: '', codeOrLink: '', isRepresentative: false });
    } catch (error) {
      console.error(error);
      setStatus({ type: 'error', message: 'Failed to register referral.' });
    }
  };

  const deleteReferral = async (id: string) => {
    try {
      const userRef = doc(db, 'users', user!.uid);
      const updatedReferrals = (profile?.referrals || []).filter((r: any) => r.id !== id);
      await updateDoc(userRef, { referrals: updatedReferrals });
      setStatus({ type: 'success', message: 'Referral deleted.' });
    } catch (error) {
      console.error(error);
      setStatus({ type: 'error', message: 'Failed to delete referral.' });
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-blue-600">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-8 h-8 border-2 border-blue-200 border-t-blue-600 rounded-full"
        />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-white text-slate-900 flex flex-col items-center justify-center p-6 relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-blue-50 blur-[120px] rounded-full pointer-events-none" />
        
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full text-center space-y-12 relative z-10"
        >
          <div className="space-y-6">
            <h1 className="text-7xl font-bold tracking-tighter text-blue-600 leading-none">RefGram</h1>
            <p className="text-slate-500 font-medium text-lg tracking-wide max-w-[280px] mx-auto">
              The premium referral network for elite communities.
            </p>
          </div>
          
          <div className="space-y-4">
            <button 
              onClick={login}
              className="w-full py-5 bg-blue-600 text-white rounded-2xl font-semibold flex items-center justify-center gap-3 hover:bg-blue-700 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl shadow-blue-600/20"
            >
              <LogIn size={22} strokeWidth={2.5} />
              Connect with Google
            </button>
            <p className="text-[10px] uppercase tracking-[0.3em] text-slate-400 font-bold">Invite only access</p>
          </div>
        </motion.div>
      </div>
    );
  }

  const myReferrals = profile?.referrals || [];
  const repReferrals = myReferrals.filter((r: any) => r.isRepresentative);
  const normalReferrals = myReferrals.filter((r: any) => !r.isRepresentative);

  return (
    <div className="min-h-screen bg-white text-zinc-900 font-sans pb-20 md:pb-0">
      <main className="w-full">
        
        {/* Profile Overview */}
        <section className="p-6 flex flex-col items-center gap-4 border-b border-zinc-200">
          <div className="relative w-24 h-24 shrink-0">
            <Image 
              src={user.photoURL || 'https://picsum.photos/seed/user/200/200'} 
              alt="" 
              fill
              className="rounded-full border border-zinc-200 object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="text-center space-y-1">
            <h2 className="text-xl font-bold text-zinc-900">{user.displayName}</h2>
            <p className="text-zinc-500 text-sm whitespace-pre-wrap">{profile?.bio || 'Welcome to RefGram! Update your profile in settings.'}</p>
          </div>
          <div className="flex items-center gap-6 mt-2">
            <div className="text-center">
              <p className="text-xl font-bold text-zinc-900">{myReferrals.length}</p>
              <p className="text-xs text-zinc-500">Referrals</p>
            </div>
          </div>
          <div className="flex gap-2 w-full mt-4">
            <button onClick={copyToClipboard} className="w-full py-1.5 bg-zinc-100 text-zinc-900 text-sm font-bold rounded-lg flex items-center justify-center gap-2 hover:bg-zinc-200 transition-colors">
              {copied ? <Check size={16} /> : <Copy size={16} />} Share Profile
            </button>
          </div>
        </section>

        <AnimatePresence>
          {status && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className={`p-3 text-sm font-bold text-center ${status.type === 'success' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}
            >
              {status.message}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Register New Referral */}
        <section className="p-6 border-b border-zinc-200 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-zinc-900">Add New Referral</h3>
            <span className="text-xs font-bold text-zinc-500">{myReferrals.length} / 10 Used</span>
          </div>
          
          <div className="space-y-3">
            <div className="flex gap-3">
              <select 
                value={newReferral.platform}
                onChange={(e) => setNewReferral({...newReferral, platform: e.target.value})}
                className="w-1/3 bg-zinc-50 border border-zinc-200 rounded-lg px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:border-zinc-400"
              >
                <option value="">Platform</option>
                {PLATFORMS.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
              <input 
                type="text" 
                placeholder="Title (max 10 chars)"
                value={newReferral.title}
                onChange={(e) => setNewReferral({...newReferral, title: e.target.value})}
                maxLength={10}
                className="flex-1 bg-zinc-50 border border-zinc-200 rounded-lg px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:border-zinc-400"
              />
            </div>
            <textarea 
              placeholder="Description..."
              value={newReferral.description}
              onChange={(e) => setNewReferral({...newReferral, description: e.target.value})}
              rows={2}
              className="w-full bg-zinc-50 border border-zinc-200 rounded-lg px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:border-zinc-400 resize-none"
            />
            <input 
              type="text" 
              placeholder="Referral Code or Link (Hidden from public)"
              value={newReferral.codeOrLink}
              onChange={(e) => setNewReferral({...newReferral, codeOrLink: e.target.value})}
              className="w-full bg-zinc-50 border border-zinc-200 rounded-lg px-3 py-2 text-sm text-zinc-900 focus:outline-none focus:border-zinc-400"
            />
            <div className="flex items-center justify-between pt-2">
              <label className="flex items-center gap-2 text-xs font-medium text-zinc-600 cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={newReferral.isRepresentative}
                  onChange={(e) => setNewReferral({...newReferral, isRepresentative: e.target.checked})}
                  className="w-4 h-4 rounded border-zinc-300 text-zinc-900 focus:ring-zinc-900"
                />
                Set as Representative (Max 3)
              </label>
              <button 
                onClick={registerReferral}
                disabled={myReferrals.length >= 10}
                className="px-4 py-2 bg-zinc-900 text-white text-sm rounded-lg font-bold hover:bg-zinc-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <Plus size={16} /> Add
              </button>
            </div>
          </div>
        </section>

        {/* Referrals Grid */}
        <section className="p-1">
          <div className="grid grid-cols-2 gap-1">
            {myReferrals.slice(0, 5).map((ref: any) => {
              const platform = PLATFORMS.find(p => p.id === ref.platform);
              const Icon = platform?.icon || Star;
              return (
                <div key={ref.id} className="bg-zinc-50 border border-zinc-200 aspect-square p-4 relative group flex flex-col justify-between">
                  <button onClick={() => deleteReferral(ref.id)} className="absolute top-2 right-2 p-1 bg-white/80 backdrop-blur rounded-full text-zinc-400 hover:text-red-500 transition-colors z-10">
                    <Trash2 size={14} />
                  </button>
                  {ref.isRepresentative && (
                    <div className="absolute top-2 left-2 p-1 bg-yellow-400 rounded-full text-white z-10">
                      <Star size={10} className="fill-white" />
                    </div>
                  )}
                  <div className="flex-1 flex flex-col items-center justify-center text-center mt-4">
                    <Icon size={24} className={`mb-2 ${platform?.color || 'text-zinc-400'}`} />
                    <h4 className="font-bold text-sm text-zinc-900 line-clamp-1">{ref.title}</h4>
                    <p className="text-[10px] text-zinc-500 uppercase tracking-wider mt-1">{platform?.name || ref.platform}</p>
                  </div>
                  <div className="mt-auto pt-2 flex justify-center">
                    <CopyButton textToCopy={ref.codeOrLink} className="!py-1 !px-3 !text-[10px] w-full justify-center" />
                  </div>
                </div>
              );
            })}
          </div>
          {myReferrals.length > 5 && (
            <div className="p-4 flex justify-center">
              <Link href={`/profile/${profile?.referralCode || user.uid}`} className="text-sm font-bold text-blue-600 hover:text-blue-700 transition-colors">
                전체보기 (View All)
              </Link>
            </div>
          )}
        </section>

      </main>
    </div>
  );
}
