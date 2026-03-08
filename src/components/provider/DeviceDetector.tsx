'use client';

import { useEffect } from 'react';
import { useAppDispatch } from '@/store/hooks';
import { setIsMobile } from '@/store/reducer/deviceStore';

export function DeviceDetector() {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const checkMobile = () => dispatch(setIsMobile(window.innerWidth < 640));
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, [dispatch]);

  return null;
}
