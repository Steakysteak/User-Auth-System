import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { authService } from '@/lib/modules/auth/auth.service';
import { withErrorHandler } from '@/lib/utils/withErrorHandler';
import { ACCESS_TOKEN_EXPIRY, REFRESH_TOKEN_EXPIRY } from '@/lib/utils/jwt';
import { cookies } from 'next/headers';

const loginSchema = z.object({
  email: z.string().email().toLowerCase(),
  password: z.string().min(6),
});

async function handler(request: NextRequest): Promise<NextResponse> {
  const body = await request.json();
  const validatedData = loginSchema.parse(body);

  const tokens = await authService.login(validatedData);

  const cookieStore = await cookies();

  cookieStore.set('accessToken', tokens.accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: ACCESS_TOKEN_EXPIRY,
    path: '/',
  });

  cookieStore.set('refreshToken', tokens.refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: REFRESH_TOKEN_EXPIRY,
    path: '/',
  });

  return NextResponse.json({ message: 'Login successful' });
}

export const POST = withErrorHandler(handler);