import { useEffect, useState } from 'react';

export interface ViewportInfo {
  width: number;
  height: number;
  aspect: number;
  isPortrait: boolean;
  isMobile: boolean;
  isTablet: boolean;
  /** True when the photo detail card should sit at the bottom instead of the right side */
  useBottomCard: boolean;
}

function readViewport(): ViewportInfo {
  const width = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const height = typeof window !== 'undefined' ? window.innerHeight : 800;
  const aspect = width / Math.max(1, height);
  const isPortrait = aspect < 1.0;
  const isMobile = width < 640 || (isPortrait && width < 700);
  const isTablet = !isMobile && width < 1100;
  const useBottomCard = width < 820 || aspect < 1.05;
  return { width, height, aspect, isPortrait, isMobile, isTablet, useBottomCard };
}

export function useViewport(): ViewportInfo {
  const [vp, setVp] = useState<ViewportInfo>(readViewport);

  useEffect(() => {
    const update = () => setVp(readViewport());
    window.addEventListener('resize', update);
    window.addEventListener('orientationchange', update);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
    };
  }, []);

  return vp;
}
