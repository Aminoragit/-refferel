"use client";

import { useState } from 'react';
import { db } from '@/lib/firebase';
import { collection, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { PLATFORMS } from '@/lib/constants';

const DUMMY_NAMES = [
  "Alex Johnson", "Sam Smith", "Jordan Lee", "Casey Taylor", "Riley Brown",
  "Morgan Davis", "Taylor Wilson", "Drew Moore", "Jamie Taylor", "Avery White",
  "Quinn Harris", "Skyler Martin", "Reese Thompson", "Blake Garcia", "Rowan Martinez",
  "Hayden Robinson", "Dakota Clark", "Peyton Rodriguez", "Charlie Lewis", "Finley Lee",
  "Emerson Walker", "River Hall", "Phoenix Allen", "Justice Young", "Milan Hernandez",
  "Eden King", "Amari Wright", "Remi Lopez", "Zion Hill", "Sage Scott"
];

const DUMMY_BIOS = [
  "Tech enthusiast and early adopter.",
  "Always looking for the best deals.",
  "Sharing my favorite platforms with you.",
  "Join me and let's get rewards together!",
  "Minimalist. Creator. Explorer.",
  "Coffee lover and code writer.",
];

export default function SeedPage() {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const generateRandomReferrals = () => {
    const numReferrals = Math.floor(Math.random() * 5) + 1; // 1 to 5 referrals
    const refs = [];
    const usedPlatforms = new Set();
  
    for (let i = 0; i < numReferrals; i++) {
      let platform;
      do {
        platform = PLATFORMS[Math.floor(Math.random() * PLATFORMS.length)];
      } while (usedPlatforms.has(platform.id));
      
      usedPlatforms.add(platform.id);
  
      refs.push({
        id: Date.now().toString() + Math.random().toString(36).substring(7),
        platform: platform.id,
        title: `Join ${platform.name}!`,
        description: `Use my link to get a special bonus when you sign up for ${platform.name}. Highly recommended!`,
        codeOrLink: `https://${platform.id}.com/invite/${Math.random().toString(36).substring(7)}`,
        isRepresentative: i < 2, // First 1-2 are representative
        createdAt: new Date().toISOString()
      });
    }
    return refs;
  };

  const handleSeed = async () => {
    setLoading(true);
    setMessage('Seeding...');
    try {
      const usersRef = collection(db, 'users');
      
      for (let i = 0; i < 30; i++) {
        const uid = `dummy_user_${i}_${Date.now()}`;
        const name = DUMMY_NAMES[i];
        const bio = DUMMY_BIOS[Math.floor(Math.random() * DUMMY_BIOS.length)];
        
        await setDoc(doc(usersRef, uid), {
          uid,
          email: `dummy${i}@example.com`,
          displayName: name,
          photoURL: `https://picsum.photos/seed/${uid}/200/200`,
          referralCode: Math.random().toString(36).substring(2, 8).toUpperCase(),
          bio,
          referrals: generateRandomReferrals(),
          createdAt: serverTimestamp(),
          isDummy: true
        });
      }
      setMessage('Successfully created 30 dummy users!');
    } catch (error: any) {
      setMessage(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-10">
      <h1 className="text-2xl font-bold mb-4">Seed Database</h1>
      <button 
        onClick={handleSeed} 
        disabled={loading}
        className="bg-blue-600 text-white px-4 py-2 rounded disabled:opacity-50"
      >
        {loading ? 'Seeding...' : 'Generate 30 Dummy Users'}
      </button>
      {message && <p className="mt-4">{message}</p>}
    </div>
  );
}
