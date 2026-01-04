/**
 * Settings Page
 * Application settings and configuration
 */

'use client';

import { IconHome } from '@tabler/icons-react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Settings as SettingsComponent } from '@/app/_pages/Settings';
import { useHeaderStore } from '@/lib/header-store';

export default function SettingsPage() {
  const router = useRouter();
  const setHeader = useHeaderStore((state) => state.setHeader);

  // Configure header for this page
  useEffect(() => {
    setHeader({
      title: 'Doc Enhancer',
      subtitle: 'Settings',
      showBackButton: false,
      actions: [
        {
          icon: <IconHome size={20} />,
          label: 'Home',
          onClick: () => router.push('/'),
        },
      ],
    });
  }, [setHeader, router]);

  return <SettingsComponent />;
}
