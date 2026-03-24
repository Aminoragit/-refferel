'use client';

import React, { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, query, getDocs, where, orderBy } from 'firebase/firestore';
import { Search as SearchIcon, User, Link as LinkIcon } from 'lucide-react';
import Link from 'next/link';
import { PLATFORMS } from '@/lib/constants';
import Image from 'next/image';

export default function SearchPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchType, setSearchType] = useState<'user' | 'platform'>('user');
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const handleSearch = async () => {
    if (!searchTerm.trim()) return;
    setLoading(true);
    try {
      if (searchType === 'user') {
        // Simple prefix search for displayName
        const q = query(
          collection(db, 'users'), 
          where('displayName', '>=', searchTerm), 
          where('displayName', '<=', searchTerm + '\uf8ff')
        );
        const snapshot = await getDocs(q);
        setResults(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as any)));
      } else {
        // Search by platform
        // Since referrals are stored inside the user document as an array, we need to fetch all users and filter client-side,
        // OR if we stored them in a separate collection, we could query that.
        // Currently, referrals are stored in the 'users' document under 'referrals' array.
        // Firestore cannot query inside an array of objects easily without a specific index or structure.
        // For this prototype, we will fetch all users who have referrals and filter them.
        const q = query(collection(db, 'users'));
        const snapshot = await getDocs(q);
        const matchedUsers = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as any)).filter((u: any) => {
          if (!u.referrals) return false;
          return u.referrals.some((r: any) => r.platform.toLowerCase().includes(searchTerm.toLowerCase()));
        });
        setResults(matchedUsers);
      }
    } catch (error) {
      console.error(error);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-white text-zinc-900 w-full font-sans">
      <div className="border-b border-zinc-200 p-4 sticky top-0 bg-white/80 backdrop-blur-md z-10 space-y-4">
        <h1 className="text-xl font-bold tracking-tight text-zinc-900">Search</h1>
        
        <div className="flex gap-2">
          <div className="relative flex-1">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
            {searchType === 'platform' ? (
              <select 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-zinc-100 border-transparent rounded-xl pl-10 pr-4 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-200 focus:bg-white transition-all appearance-none"
              >
                <option value="">Select Platform...</option>
                {PLATFORMS.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
            ) : (
              <input 
                type="text" 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                placeholder="Search users..."
                className="w-full bg-zinc-100 border-transparent rounded-xl pl-10 pr-4 py-2 text-sm text-zinc-900 focus:outline-none focus:ring-2 focus:ring-zinc-200 focus:bg-white transition-all"
              />
            )}
          </div>
          <button 
            onClick={() => setSearchType(searchType === 'user' ? 'platform' : 'user')}
            className="px-3 py-2 bg-zinc-100 text-zinc-600 rounded-xl text-xs font-bold hover:bg-zinc-200 transition-colors whitespace-nowrap"
          >
            By {searchType === 'user' ? 'Platform' : 'User'}
          </button>
          <button 
            onClick={handleSearch} 
            disabled={loading}
            className="px-4 py-2 bg-zinc-900 text-white rounded-xl font-bold hover:bg-zinc-800 transition-all disabled:opacity-50 flex items-center justify-center"
          >
            {loading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <SearchIcon size={16} />}
          </button>
        </div>
      </div>

      <div className="divide-y divide-zinc-200">
        {results.length > 0 ? (
          results.map(user => (
            <Link key={user.id} href={`/profile/${user.referralCode || user.uid}`} className="flex items-center gap-3 p-4 hover:bg-zinc-50 transition-colors group">
              <div className="w-12 h-12 rounded-full overflow-hidden border border-zinc-200 shrink-0">
                <Image src={user.photoURL || 'https://picsum.photos/seed/user/100/100'} alt="" width={48} height={48} className="object-cover w-full h-full" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-bold text-zinc-900 group-hover:text-zinc-600 transition-colors truncate">{user.displayName}</h3>
                <p className="text-xs text-zinc-500 truncate">{user.bio || 'No bio provided.'}</p>
              </div>
              <div className="text-right shrink-0">
                <span className="text-[10px] font-bold text-zinc-500 bg-zinc-100 px-2 py-1 rounded-md">
                  {user.referrals?.length || 0} Refs
                </span>
              </div>
            </Link>
          ))
        ) : (
          searchTerm && !loading && (
            <div className="text-center py-12 text-zinc-400">
              <SearchIcon size={32} className="mx-auto mb-3 opacity-20" />
              <p className="text-sm">No results found.</p>
            </div>
          )
        )}
      </div>
    </div>
  );
}
