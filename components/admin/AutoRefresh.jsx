'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

// Re-renders the server page every few seconds (new chat messages) unless the user is typing.
export default function AutoRefresh({ ms = 6000 }) {
  const router = useRouter();
  useEffect(() => {
    const iv = setInterval(() => {
      const a = document.activeElement;
      if (document.hidden || (a && (a.tagName === 'TEXTAREA' || a.tagName === 'INPUT') && a.value)) return;
      router.refresh();
    }, ms);
    return () => clearInterval(iv);
  }, [router, ms]);
  return null;
}
