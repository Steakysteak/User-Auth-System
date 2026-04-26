import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { authService } from '@/lib/modules/auth/auth.service';
import { withErrorHandler } from '@/lib/utils/withErrorHandler';

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  preferredNickname: z.string().optional(),
  age: z.number().int().min(1).max(150).optional(),
  dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid date format. Use YYYY-MM-DD').optional(),
});

async function handler(request: NextRequest): Promise<NextResponse> {
  const body = await request.json();
  const validatedData = registerSchema.parse(body);

  const user = await authService.register(validatedData);

  return NextResponse.json({
    user,
    message: 'User registered successfully',
  }, { status: 201 });
}

export const POST = withErrorHandler(handler);