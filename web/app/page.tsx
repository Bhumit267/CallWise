'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import { Loader2 } from 'lucide-react';

export default function HomePage() {
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading) {
      if (user) {
        router.replace('/inbox');
      } else {
        router.replace('/login');
      }
    }
  }, [user, isLoading, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#fbfaf6]">
      <div className="p-6 bg-white brutal-border-3 rounded-2xl brutal-shadow-lg flex items-center gap-3">
        <Loader2 className="w-6 h-6 animate-spin text-black" />
        <span className="font-black text-sm uppercase tracking-wider">Loading Callwise...</span>
      </div>
    </div>
  );
}

