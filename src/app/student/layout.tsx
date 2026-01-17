'use client';

import React from 'react';
import PageContainer from '@/components/layout/page-container';

/**
 * StudentLayout Component
 * 
 * Main layout wrapper for the student portal.
 * Implements the design system specifications with:
 * - Pure white background (#FFFFFF)
 * - Consistent page container with proper padding
 * - Mobile-first responsive design
 * 
 * @requirements 4.9 - Student portal maintains consistent 20px horizontal padding on mobile
 * @requirements 4.10 - Student portal uses card-based layout for content organization
 */

export default function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-white">
      {/* Main content area with proper spacing for top nav and bottom nav */}
      <main className="pb-20 md:pb-0">
        {/* PageContainer provides consistent padding and max-width */}
        <PageContainer 
          maxWidth="lg" 
          padding="md"
          className="py-4"
        >
          {children}
        </PageContainer>
      </main>
    </div>
  );
}
