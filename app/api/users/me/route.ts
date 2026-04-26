import { NextRequest, NextResponse } from 'next/server';
import { authService } from '@/lib/modules/auth/auth.service';
import { withErrorHandler } from '@/lib/utils/withErrorHandler';
import { cookies } from 'next/headers';

async function handler(request: NextRequest): Promise<NextResponse> {
  const cookieStore = await cookies();
  const token = cookieStore.get('accessToken')?.value;

  if (!token) {
    return NextResponse.json({ error: 'No access token provided' }, { status: 401 });
  }

  const user = await authService.getUserFromToken(token);

  return NextResponse.json({ user });
}

export const GET = withErrorHandler(handler);
