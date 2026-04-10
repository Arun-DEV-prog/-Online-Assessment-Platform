'use client';

import { ReactNode } from 'react';

/**
 * Root Provider Component
 * 
 * Wraps your application with necessary providers:
 * - Include in your root layout.tsx
 */

export default function Providers({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
