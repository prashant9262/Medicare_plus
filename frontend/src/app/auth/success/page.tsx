'use client';

import { Suspense, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { userAuthStore } from '@/store/authStore';

function AuthSuccessHandler() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    const token = searchParams.get('token');
    const type = searchParams.get('type') as 'doctor' | 'patient' | null;
    const userParam = searchParams.get('user');

    if (!token || !type || !userParam) {
      router.replace('/login/patient');
      return;
    }

    try {
      const parsedUser = JSON.parse(userParam);
      const user = { ...parsedUser, type };
      userAuthStore.getState().setUser(user, token);
      router.replace(type === 'doctor' ? '/doctor/dashboard' : '/patient/dashboard');
    } catch (error) {
      router.replace('/login/patient');
    }
  }, [router, searchParams]);

  return (
    <p className="text-gray-700">Signing you in with Google...</p>
  );
}

export default function AuthSuccessPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <Suspense fallback={<p className="text-gray-700">Loading...</p>}>
        <AuthSuccessHandler />
      </Suspense>
    </div>
  );
}
