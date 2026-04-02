import { useState, useEffect } from 'react';
import type { BreakPoint } from '@/types/ui';
import { BREAKPOINTS } from '@/utils/constants';

function getBreakpoint(width: number): BreakPoint {
  if (width < BREAKPOINTS.sm) return 'mobile';
  if (width < BREAKPOINTS.lg) return 'tablet';
  return 'desktop';
}

export function useMediaQuery(): BreakPoint {
  const [breakpoint, setBreakpoint] = useState<BreakPoint>(() => {
    if (typeof window === 'undefined') return 'desktop';
    return getBreakpoint(window.innerWidth);
  });

  useEffect(() => {
    const handleResize = () => {
      setBreakpoint(getBreakpoint(window.innerWidth));
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return breakpoint;
}

export default useMediaQuery;
