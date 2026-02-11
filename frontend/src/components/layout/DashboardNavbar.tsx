'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import type { Route } from 'next';

const navLinks: { href: Route; label: string }[] = [
  { href: '/dashboard' as Route, label: 'Dashboard' },
  { href: '/chat' as Route, label: 'Chat' },
];

export default function DashboardNavbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = () => {
    sessionStorage.removeItem('chat-conversation-id');
    logout();
    router.push('/' as Route);
  };

  return (
    <nav className="bg-bg-surface dark:bg-bg-surface shadow-sm border-b border-border-default dark:border-border-default">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-14">
          {/* Logo + nav links */}
          <div className="flex items-center gap-4">
            <Link href="/dashboard" className="text-xl font-bold text-text-primary dark:text-text-primary">
              Task Manager
            </Link>
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={`hidden md:inline text-sm transition-colors ${
                  pathname === link.href
                    ? 'text-accent-primary dark:text-accent-primary font-medium'
                    : 'text-text-secondary hover:text-text-primary'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Desktop right section */}
          <div className="hidden md:flex items-center gap-3">
            <button
              onClick={toggleTheme}
              className="p-2 text-text-secondary dark:text-text-secondary hover:text-text-primary dark:hover:text-text-primary rounded-md"
              aria-label="Toggle theme"
            >
              {theme === 'light' ? (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              )}
            </button>
            <span className="text-sm text-text-secondary dark:text-text-secondary">{user?.email}</span>
            <button
              onClick={handleLogout}
              className="px-3 py-1.5 text-sm font-medium text-text-primary dark:text-text-primary hover:bg-accent-danger dark:hover:bg-accent-danger hover:text-white rounded-md transition-colors"
            >
              Logout
            </button>
          </div>

          {/* Mobile hamburger */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="inline-flex items-center justify-center p-2 rounded-md text-text-primary dark:text-text-primary hover:bg-bg-surface dark:hover:bg-bg-surface focus:outline-none focus:ring-2 focus:ring-inset focus:ring-accent-primary min-h-[44px] min-w-[44px]"
              aria-expanded={mobileOpen}
            >
              <span className="sr-only">Open main menu</span>
              {!mobileOpen ? (
                <svg className="block h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              ) : (
                <svg className="block h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu panel */}
      {mobileOpen && (
        <>
          <div
            className="fixed inset-0 bg-black/50 z-40 md:hidden"
            onClick={() => setMobileOpen(false)}
          />
          <div className="fixed top-14 left-0 right-0 bg-bg-card dark:bg-bg-card shadow-lg z-50 border-t border-border-default dark:border-border-default md:hidden">
            <div className="px-2 pt-2 pb-3 space-y-1">
              <div className="px-3 py-2 text-sm text-text-secondary dark:text-text-secondary border-b border-border-default dark:border-border-default">
                {user?.email}
              </div>
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={`block w-full text-left px-3 py-2 rounded-md text-base font-medium min-h-[44px] ${
                    pathname === link.href
                      ? 'text-accent-primary bg-accent-primary/10'
                      : 'text-text-primary dark:text-text-primary hover:bg-accent-primary hover:text-white'
                  }`}
                >
                  {link.label}
                </Link>
              ))}
              <div className="flex items-center justify-between px-3 py-2 border-t border-border-default dark:border-border-default mt-1">
                <span className="text-sm text-text-secondary">Theme</span>
                <button
                  onClick={toggleTheme}
                  className="p-2 text-text-secondary hover:text-text-primary rounded-md"
                  aria-label="Toggle theme"
                >
                  {theme === 'light' ? (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                    </svg>
                  ) : (
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                    </svg>
                  )}
                </button>
              </div>
              <button
                onClick={() => {
                  setMobileOpen(false);
                  handleLogout();
                }}
                className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-white bg-accent-danger dark:bg-accent-danger hover:opacity-90 min-h-[44px]"
              >
                Logout
              </button>
            </div>
          </div>
        </>
      )}
    </nav>
  );
}
