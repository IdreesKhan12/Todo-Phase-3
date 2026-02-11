import React from 'react';
import Link from 'next/link';

export default function HeroSection() {
  return (
    <section className="py-16 sm:py-24 px-4">
      <div className="max-w-3xl mx-auto text-center">
        <h1 className="text-4xl sm:text-5xl font-extrabold text-text-primary dark:text-text-primary tracking-tight">
          Manage Your Tasks{' '}
          <span className="text-accent-primary dark:text-accent-primary">Effortlessly</span>
        </h1>
        <p className="mt-4 text-lg sm:text-xl text-text-secondary dark:text-text-secondary max-w-2xl mx-auto">
          Stay organized, boost productivity, and let AI help you manage your to-do list.
          Simple, fast, and built for the way you work.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/signup"
            className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 text-base font-medium text-white bg-accent-primary dark:bg-accent-primary rounded-lg hover:opacity-90 shadow-sm transition-opacity min-h-[44px]"
          >
            Get Started
          </Link>
          <Link
            href="/signin"
            className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 text-base font-medium text-text-primary dark:text-text-primary bg-bg-surface dark:bg-bg-surface border border-border-default dark:border-border-default rounded-lg hover:bg-bg-card dark:hover:bg-bg-card transition-colors min-h-[44px]"
          >
            Sign In
          </Link>
        </div>
      </div>
    </section>
  );
}
