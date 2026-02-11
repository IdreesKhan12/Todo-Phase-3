'use client';

import React, { useState } from 'react';
import Link from 'next/link';

export default function PublicNavbar() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="bg-bg-surface dark:bg-bg-surface shadow-sm border-b border-border-default dark:border-border-default">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-14">
          {/* Logo */}
          <div className="flex items-center">
            <Link href="/" className="text-xl font-bold text-text-primary dark:text-text-primary">
              Task Manager
            </Link>
          </div>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-3">
            <Link
              href="/signin"
              className="px-3 py-1.5 text-sm font-medium text-text-primary dark:text-text-primary hover:text-accent-primary dark:hover:text-accent-primary transition-colors"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="px-4 py-1.5 text-sm font-medium text-white bg-accent-primary dark:bg-accent-primary rounded-lg hover:opacity-90 transition-opacity"
            >
              Sign Up
            </Link>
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
              <Link
                href="/signin"
                onClick={() => setMobileOpen(false)}
                className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-text-primary dark:text-text-primary hover:bg-accent-primary hover:text-white min-h-[44px]"
              >
                Sign In
              </Link>
              <Link
                href="/signup"
                onClick={() => setMobileOpen(false)}
                className="block w-full text-left px-3 py-2 rounded-md text-base font-medium text-white bg-accent-primary dark:bg-accent-primary hover:opacity-90 min-h-[44px]"
              >
                Sign Up
              </Link>
            </div>
          </div>
        </>
      )}
    </nav>
  );
}
