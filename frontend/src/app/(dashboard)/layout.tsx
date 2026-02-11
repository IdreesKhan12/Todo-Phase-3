'use client';

import React, { ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import DashboardNavbar from '@/components/layout/DashboardNavbar';

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { isAuthenticated, loading } = useAuth();
  const router = useRouter();

  // Show loading spinner while auth state is being determined
  if (loading) {
    return (
      <div className="min-h-screen bg-bg-primary dark:bg-bg-primary flex items-center justify-center">
        <p className="text-text-muted dark:text-text-muted">Loading...</p>
      </div>
    );
  }

  // Redirect unauthenticated users to sign in
  if (!isAuthenticated) {
    router.push('/signin');
    return null;
  }

  return (
    <div className="min-h-screen bg-bg-primary dark:bg-bg-primary flex flex-col">
      <DashboardNavbar />
      {children}
    </div>
  );
}
