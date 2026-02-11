import React from 'react';
import HeroSection from '@/components/landing/HeroSection';
import FeaturesSection from '@/components/landing/FeaturesSection';

export default function LandingPage() {
  return (
    <>
      <HeroSection />
      <FeaturesSection />
      <footer className="py-8 text-center text-sm text-text-muted dark:text-text-muted border-t border-border-default dark:border-border-default">
        Task Manager — Stay organized, get things done.
      </footer>
    </>
  );
}
