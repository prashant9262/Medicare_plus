'use client';

import Link from 'next/link';
import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';

function AuthErrorContent() {
  const searchParams = useSearchParams();
  const message = searchParams.get('message') || 'Google sign-in failed. Please try again.';

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="max-w-md w-full border rounded-lg p-6 shadow-sm bg-white">
        <h1 className="text-xl font-semibold text-gray-900 mb-3">Google Sign-in Error</h1>
        <p className="text-sm text-red-600 mb-6">{message}</p>
        <div className="flex gap-3">
          <Link
            href="/login/patient"
            className="inline-flex items-center justify-center rounded-md bg-blue-600 px-4 py-2 text-white text-sm hover:bg-blue-700"
          >
            Go to Patient Login
          </Link>
          <Link
            href="/login/doctor"
            className="inline-flex items-center justify-center rounded-md border px-4 py-2 text-sm hover:bg-gray-50"
          >
            Go to Doctor Login
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function AuthErrorPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center p-6">Loading...</div>}>
      <AuthErrorContent />
    </Suspense>
  );
}
