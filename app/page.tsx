/**
 * Home Page - Dashboard
 * Lists all documents and allows navigation to document editor
 */

'use client';

import { IconSettings } from '@tabler/icons-react';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Dashboard } from '@/app/_pages/Dashboard';
import { useHeaderStore } from '@/lib/header-store';

export default function HomePage() {
  const router = useRouter();
  const setHeader = useHeaderStore((state) => state.setHeader);

  // Configure header for this page
  useEffect(() => {
    setHeader({
      title: 'Doc Enhancer',
      subtitle: 'Documents',
      showBackButton: false,
      actions: [
        {
          icon: <IconSettings size={20} />,
          label: 'Settings',
          onClick: () => router.push('/settings'),
        },
      ],
    });
  }, [setHeader, router]);

  return <Dashboard />;
}
