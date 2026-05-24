
"use client";

import { NeoOSProvider } from '@/hooks/use-neo-os';
import { Desktop } from '@/components/neo-os/desktop';
import { Toaster } from '@/components/ui/toaster';

export default function Home() {
  return (
    <NeoOSProvider>
      <Desktop />
      <Toaster />
    </NeoOSProvider>
  );
}
