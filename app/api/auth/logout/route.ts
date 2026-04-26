import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

async function handler(request: NextRequest): Promise<NextResponse> {
  const cookieStore = await cookies();

  cookieStore.set('accessToken', '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 0,
    path: '/',
  });

  cookieStore.set('refreshToken', '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 0,
    path: '/',
  });

  return NextResponse.json({ message: 'Logged out successfully' });
}

export const POST = handler;