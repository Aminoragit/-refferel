'use client';

import React, { useState } from 'react';
import Sidebar from './Sidebar';
import { useAuth } from './FirebaseProvider';

export default function LayoutWrapper({ children }: { children: React.ReactNode }) {
  const [expanded, setExpanded] = useState(true);
  const { user } = useAuth();

  return (
    <div className="flex min-h-screen bg-zinc-50">
      <Sidebar expanded={expanded} setExpanded={setExpanded} />
      <div className={`flex-1 transition-all duration-300 ${user ? (expanded ? 'md:ml-64 pt-14 md:pt-0 pb-14 md:pb-0' : 'md:ml-20 pt-14 md:pt-0 pb-14 md:pb-0') : ''}`}>
        <div className="max-w-2xl mx-auto w-full min-h-screen bg-white md:border-x md:border-zinc-200">
          {children}
        </div>
      </div>
    </div>
  );
}
