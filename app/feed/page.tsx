'use client';

import React, { useEffect, useState } from 'react';
import { db } from '@/lib/firebase';
import { collection, query, getDocs, orderBy, limit } from 'firebase/firestore';
import Image from 'next/image';
import Link from 'next/link';
import { PLATFORMS } from '@/lib/constants';
import { Rss, Star } from 'lucide-react';
import CopyButton from '@/components/CopyButton';

export default function FeedPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeed = async () => {
      // Fetch recent users who have referrals
      const q = query(collection(db, 'users'), orderBy('createdAt', 'desc'), limit(20));
      const snap = await getDocs(q);
      const feedUsers = snap.docs.map(d => ({ id: d.id, ...d.data() } as any)).filter((u: any) => u.referrals && u.referrals.length > 0);
      setUsers(feedUsers);
      setLoading(false);
    };
    fetchFeed();
  }, []);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 text-blue-600">
      <div className="w-8 h-8 border-2 border-blue-200 border-t-blue-600 rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="min-h-screen bg-white text-zinc-900 w-full font-sans">
      <div className="border-b border-zinc-200 p-4 sticky top-0 bg-white/80 backdrop-blur-md z-10">
        <h1 className="text-xl font-bold tracking-tight text-zinc-900">Explore</h1>
      </div>

      <div className="divide-y divide-zinc-200">
        {users.map(user => {
          const repReferrals = user.referrals.filter((r: any) => r.isRepresentative);
          const displayRefs = repReferrals.length > 0 ? repReferrals : user.referrals.slice(0, 3);

          return (
            <div key={user.id} className="py-6 space-y-4">
              <div className="px-4 flex items-center justify-between">
                <Link href={`/profile/${user.referralCode || user.uid}`} className="flex items-center gap-3 group">
                  <div className="w-10 h-10 rounded-full overflow-hidden border border-zinc-200">
                    <Image src={user.photoURL || 'https://picsum.photos/seed/user/100/100'} alt="" width={40} height={40} className="object-cover w-full h-full" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-zinc-900 group-hover:text-zinc-600 transition-colors">{user.displayName}</h3>
                    <p className="text-xs text-zinc-500">{user.referrals.length} Referrals</p>
                  </div>
                </Link>
              </div>
              
              <div className="px-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {displayRefs.map((ref: any, i: number) => {
                  const platform = PLATFORMS.find(p => p.id === ref.platform);
                  const Icon = platform?.icon || Star;
                  return (
                    <div key={i} className="bg-zinc-50 border border-zinc-200 rounded-xl p-4 flex flex-col justify-between min-h-[120px]">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <Icon size={14} className={platform?.color || 'text-zinc-500'} />
                          <p className={`text-[10px] font-bold uppercase tracking-widest ${platform?.color || 'text-zinc-600'}`}>
                            {platform?.name || ref.platform}
                          </p>
                        </div>
                        <h4 className="font-bold text-sm text-zinc-900 mb-1 line-clamp-1">{ref.title}</h4>
                        <p className="text-xs text-zinc-500 line-clamp-2">{ref.description}</p>
                      </div>
                      <div className="mt-3 pt-3 border-t border-zinc-200 flex justify-end">
                        <CopyButton textToCopy={ref.codeOrLink} className="!py-1.5 !px-3 !text-[10px]" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
