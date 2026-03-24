'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { db } from '@/lib/firebase';
import { doc, getDoc, collection, query, where, getDocs } from 'firebase/firestore';
import Image from 'next/image';
import { PLATFORMS } from '@/lib/constants';
import { Star, Link as LinkIcon, User, ArrowLeft } from 'lucide-react';
import CopyButton from '@/components/CopyButton';
import { useRouter } from 'next/navigation';

export default function ProfilePage() {
  const { uid } = useParams();
  const router = useRouter();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (uid) {
      const fetchProfile = async () => {
        try {
          const q = query(collection(db, 'users'), where('referralCode', '==', uid));
          const snap = await getDocs(q);
          if (!snap.empty) {
            setProfile(snap.docs[0].data());
          } else {
            const docSnap = await getDoc(doc(db, 'users', uid as string));
            if (docSnap.exists()) {
              setProfile(docSnap.data());
            }
          }
        } catch (error) {
          console.error("Error fetching profile:", error);
        } finally {
          setLoading(false);
        }
      };
      fetchProfile();
    }
  }, [uid]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 text-blue-600">
      <div className="w-8 h-8 border-2 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
    </div>
  );

  if (!profile) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 text-slate-500">
      <User size={48} className="opacity-20 mb-4" />
      <p className="text-xl font-bold text-slate-800">User not found</p>
    </div>
  );

  const referrals = profile.referrals || [];
  const repReferrals = referrals.filter((r: any) => r.isRepresentative);
  const normalReferrals = referrals.filter((r: any) => !r.isRepresentative);

  return (
    <div className="min-h-screen bg-white text-zinc-900 font-sans pb-20 md:pb-0">
      <div className="border-b border-zinc-200 p-4 sticky top-0 bg-white/80 backdrop-blur-md z-10 flex items-center gap-3">
        <button onClick={() => router.back()} className="p-1 hover:bg-zinc-100 rounded-full transition-colors">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-xl font-bold tracking-tight text-zinc-900">{profile.displayName}</h1>
      </div>

      <main className="w-full">
        
        {/* Profile Overview */}
        <section className="p-6 flex flex-col items-center gap-4 border-b border-zinc-200">
          <div className="relative w-24 h-24 shrink-0">
            <Image 
              src={profile.photoURL || 'https://picsum.photos/seed/user/200/200'} 
              alt="" 
              fill
              className="rounded-full border border-zinc-200 object-cover"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="text-center space-y-1">
            <h2 className="text-xl font-bold text-zinc-900">{profile.displayName}</h2>
            <p className="text-zinc-500 text-sm whitespace-pre-wrap">{profile.bio || 'No bio provided.'}</p>
          </div>
          <div className="flex items-center gap-6 mt-2">
            <div className="text-center">
              <p className="text-xl font-bold text-zinc-900">{referrals.length}</p>
              <p className="text-xs text-zinc-500">Referrals</p>
            </div>
          </div>
        </section>

        {/* Referrals Grid */}
        <section className="p-1">
          <div className="grid grid-cols-2 gap-1">
            {referrals.map((ref: any) => {
              const platform = PLATFORMS.find(p => p.id === ref.platform);
              const Icon = platform?.icon || Star;
              return (
                <div key={ref.id} className="bg-zinc-50 border border-zinc-200 aspect-square p-4 relative group flex flex-col justify-between">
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
          {referrals.length === 0 && (
            <div className="col-span-2 py-12 text-center text-zinc-500 text-sm">
              No referrals shared yet.
            </div>
          )}
        </section>

      </main>
    </div>
  );
}
