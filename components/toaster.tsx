'use client';

import { Toaster as HotToaster } from 'react-hot-toast';

export function Toaster() {
  return (
    <HotToaster
      position="top-right"
      toastOptions={{
        duration: 4000,
        style: {
          background: 'var(--card)',
          color: 'var(--card-foreground)',
          border: '1px solid var(--border)',
        },
        success: {
          iconTheme: {
            primary: 'oklch(0.55 0.18 145)',
            secondary: 'white',
          },
        },
        error: {
          iconTheme: {
            primary: 'oklch(0.55 0.22 27)',
            secondary: 'white',
          },
        },
      }}
    />
  );
}
