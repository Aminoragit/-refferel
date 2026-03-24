'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from './FirebaseProvider';
import { Home, Compass, Search, PlusSquare, User, LogOut, Settings, Menu, Edit3 } from 'lucide-react';
import { signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import Image from 'next/image';
import { AnimatePresence, motion } from 'motion/react';

export default function Sidebar({ expanded, setExpanded }: { expanded: boolean, setExpanded: (val: boolean) => void }) {
  const { user, profile } = useAuth();
  const pathname = usePathname();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (!user) return null;

  const handleLogout = async () => {
    await signOut(auth);
  };

  const profileId = profile?.referralCode || user.uid;

  const mainNavItems = [
    { name: 'Home', href: '/', icon: Home },
    { name: 'Search', href: '/search', icon: Search },
    { name: 'Explore', href: '/feed', icon: Compass },
  ];

  const mobileNavItems = [
    ...mainNavItems,
    { name: 'Profile', href: `/profile/${profileId}`, icon: User },
  ];

  return (
    <>
      {/* Mobile Top Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-14 bg-white border-b border-zinc-200 z-40 flex items-center justify-between px-4">
        <Link href="/" className="font-bold text-xl text-zinc-900 tracking-tight">RefGram</Link>
        <Link href="/settings" className="text-zinc-900"><Settings size={24} /></Link>
      </div>

      {/* Mobile Bottom Navigation */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 h-14 bg-white border-t border-zinc-200 z-50 flex items-center justify-around px-2 pb-safe">
        {mobileNavItems.map((item) => {
          const isActive = pathname === item.href || (item.name === 'Profile' && pathname.startsWith('/profile'));
          return (
            <Link key={item.name} href={item.href} className="p-2">
              {item.name === 'Profile' ? (
                <div className={`w-7 h-7 rounded-full overflow-hidden border-2 ${isActive ? 'border-zinc-900' : 'border-transparent'}`}>
                  <Image src={user.photoURL || 'https://picsum.photos/seed/user/100/100'} alt="Profile" width={28} height={28} className="object-cover w-full h-full" />
                </div>
              ) : (
                <item.icon size={26} className={isActive ? 'text-zinc-900' : 'text-zinc-800'} strokeWidth={isActive ? 2.5 : 2} />
              )}
            </Link>
          );
        })}
      </div>

      {/* Desktop Sidebar */}
      <div className={`hidden md:block fixed top-0 left-0 bottom-0 z-40 transition-all duration-300 ${expanded ? 'w-64' : 'w-20'}`}>
        <div className="flex flex-col h-full bg-white border-r border-zinc-200">
          <div className="h-20 flex items-center px-6 justify-between">
            <Link href="/" className={`font-bold text-zinc-900 tracking-tight transition-all ${expanded ? 'text-2xl' : 'text-sm hidden md:block'}`}>
              {expanded ? 'RefGram' : 'RG'}
            </Link>
            <button onClick={() => setExpanded(!expanded)} className="p-2 hover:bg-zinc-100 rounded-lg transition-colors">
              <Menu size={24} className="text-zinc-900" />
            </button>
          </div>

          <div className="flex-1 py-4 px-3 space-y-2">
            <nav className="space-y-2">
              {mainNavItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link key={item.name} href={item.href} className={`flex items-center gap-4 px-3 py-3 rounded-lg transition-colors group hover:bg-zinc-50 ${isActive ? 'font-bold text-zinc-900' : 'text-zinc-800 font-medium'}`}>
                    <item.icon size={24} className={`transition-transform group-hover:scale-105 ${isActive ? 'text-zinc-900' : 'text-zinc-800'}`} strokeWidth={isActive ? 2.5 : 2} />
                    {expanded && <span className="text-base">{item.name}</span>}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="p-4 relative" ref={menuRef}>
            <AnimatePresence>
              {showUserMenu && (
                <motion.div 
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className={`absolute bottom-full mb-2 bg-white border border-zinc-200 shadow-lg rounded-xl overflow-hidden z-50 ${expanded ? 'left-4 right-4' : 'left-4 w-48'}`}
                >
                  <div className="flex flex-col py-1">
                    <Link href={`/profile/${profileId}`} onClick={() => setShowUserMenu(false)} className="flex items-center gap-3 px-4 py-3 hover:bg-zinc-50 text-sm font-medium text-zinc-800 transition-colors">
                      <User size={18} /> Profile
                    </Link>
                    <Link href="/profile/edit" onClick={() => setShowUserMenu(false)} className="flex items-center gap-3 px-4 py-3 hover:bg-zinc-50 text-sm font-medium text-zinc-800 transition-colors">
                      <Edit3 size={18} /> Edit Profile
                    </Link>
                    <Link href="/settings" onClick={() => setShowUserMenu(false)} className="flex items-center gap-3 px-4 py-3 hover:bg-zinc-50 text-sm font-medium text-zinc-800 transition-colors">
                      <Settings size={18} /> Settings
                    </Link>
                    <div className="h-px bg-zinc-200 my-1" />
                    <button onClick={() => { setShowUserMenu(false); handleLogout(); }} className="flex items-center gap-3 px-4 py-3 hover:bg-zinc-50 text-sm font-medium text-red-600 transition-colors w-full text-left">
                      <LogOut size={18} /> Log out
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <button 
              onClick={() => setShowUserMenu(!showUserMenu)} 
              className={`flex items-center gap-3 px-2 py-2 w-full rounded-lg transition-colors hover:bg-zinc-50 group ${!expanded && 'justify-center'}`}
            >
              <div className="w-8 h-8 rounded-full overflow-hidden shrink-0 border border-zinc-200">
                <Image src={user.photoURL || 'https://picsum.photos/seed/user/100/100'} alt="Profile" width={32} height={32} className="object-cover w-full h-full" />
              </div>
              {expanded && (
                <div className="flex-1 text-left overflow-hidden">
                  <p className="text-sm font-bold text-zinc-900 truncate">{profile?.displayName || user.displayName || 'User'}</p>
                  <p className="text-xs text-zinc-500 truncate">@{profile?.referralCode || 'user'}</p>
                </div>
              )}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
