'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';

interface User {
  id: string;
  email: string;
  preferredNickname?: string | null;
  age?: number | null;
  dateOfBirth?: string | null;
  createdAt: string;
  updatedAt: string;
}

interface UseAuthReturn {
  user: User | null;
  isLoading: boolean;
  logout: () => Promise<void>;
  refreshToken: () => Promise<{ success: boolean }>;
}

export function useAuth(): UseAuthReturn {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchUser = useCallback(async () => {
    try {
      let res = await fetch('/api/users/me', { credentials: 'include' });

      if (res.status === 401) {
        const refreshRes = await fetch('/api/auth/refresh', {
          method: 'POST',
          credentials: 'include',
        });

        if (!refreshRes.ok) {
          router.push('/login');
          return;
        }

        res = await fetch('/api/users/me', { credentials: 'include' });
      }

      if (!res.ok) {
        router.push('/login');
        return;
      }

      const data = await res.json();
      setUser(data.user);
    } catch {
      router.push('/login');
    } finally {
      setIsLoading(false);
    }
  }, [router]);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  const logout = useCallback(async () => {
    await fetch('/api/auth/logout', {
      method: 'POST',
      credentials: 'include',
    });
    router.push('/login');
  }, [router]);

  const refreshToken = useCallback(async (): Promise<{ success: boolean }> => {
    try {
      const res = await fetch('/api/auth/refresh', {
        method: 'POST',
        credentials: 'include',
      });

      if (!res.ok) {
        await logout();
        return { success: false };
      }

      return { success: true };
    } catch {
      await logout();
      return { success: false };
    }
  }, [logout]);

  return { user, isLoading, logout, refreshToken };
}
