import { NextRequest, NextResponse } from 'next/server';
import { authService } from '@/lib/modules/auth/auth.service';
import { withErrorHandler } from '@/lib/utils/withErrorHandler';
import { ACCESS_TOKEN_EXPIRY } from '@/lib/utils/jwt';
import { cookies } from 'next/headers';

async function handler(request: NextRequest): Promise<NextResponse> {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get('refreshToken')?.value;

  if (!refreshToken) {
    return NextResponse.json({ error: 'No refresh token' }, { status: 401 });
  }

  const newAccessToken = await authService.refreshAccessToken(refreshToken);

  cookieStore.set('accessToken', newAccessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: ACCESS_TOKEN_EXPIRY,
    path: '/',
  });

  return NextResponse.json({ message: 'Token refreshed successfully' });
}

export const POST = withErrorHandler(handler);