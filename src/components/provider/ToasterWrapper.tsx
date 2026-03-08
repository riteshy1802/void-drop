'use client';

import { useAppSelector } from '@/store/hooks';
import { Toaster } from 'react-hot-toast';

export function ToasterWrapper({children}:{children:React.ReactNode}) {

  const isSecret = useAppSelector((state) => state.privacy.isSecret);
  const isMobile = useAppSelector((state) => state.device.isMobile);
  return (
    <>
      {children}
      <Toaster
        position="bottom-center"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#000',
            color: '#fff',
            border: '2px solid #fff',
            borderRadius: '0',
            padding: '12px 16px',
            fontFamily: 'JetBrains Mono, monospace',
            fontWeight: 'bold',
            fontSize: isMobile ? '12px' : '16px',
            minWidth: '250px',
            boxShadow: isSecret ? '3px 3px 0px #FF007A' : '3px 3px 0px #CCFF00',
          },
        }}
      />
    </>
  );
}
