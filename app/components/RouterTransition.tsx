/**
 * Router Transition Component
 * Shows a loading progress bar at the top during navigation
 */

'use client';

import { NavigationProgress, nprogress } from '@mantine/nprogress';
import { usePathname, useSearchParams } from 'next/navigation';
import { Suspense, useEffect } from 'react';

function NavigationProgressContent() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // We intentionally depend on pathname and searchParams to trigger on route changes
  // biome-ignore lint/correctness/useExhaustiveDependencies: Route change detection requires these deps
  useEffect(() => {
    // Complete the progress bar when route changes
    nprogress.complete();

    return () => {
      // Start progress bar when component unmounts (navigation starting)
      nprogress.start();
    };
  }, [pathname, searchParams]);

  return null;
}

export function RouterTransition() {
  return (
    <>
      <NavigationProgress />
      <Suspense fallback={null}>
        <NavigationProgressContent />
      </Suspense>
    </>
  );
}
