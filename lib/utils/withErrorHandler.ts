import { NextRequest, NextResponse } from 'next/server';
import { ZodError } from 'zod';

type HandlerFunction = (request: NextRequest, context?: any) => Promise<NextResponse>;

export function withErrorHandler(handler: HandlerFunction) {
  return async (request: NextRequest, context?: any): Promise<NextResponse> => {
    try {
      return await handler(request, context);
    } catch (error) {
      console.error('API Error:', error);

      if (error instanceof ZodError) {
        const messages = error.issues.map((i) => i.message);
        return NextResponse.json(
          messages.length === 1 ? { error: messages[0] } : { errors: messages },
          { status: 400 }
        );
      }

      if (error instanceof Error) {
        if (error.message === 'Invalid credentials') {
          return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
        }

        if (error.message.includes('duplicate key')) {
          return NextResponse.json({ error: 'User already exists' }, { status: 409 });
        }

        if (
          error.message.includes('ENOTFOUND') ||
          error.message.includes('ECONNREFUSED') ||
          error.message.includes('MongoNetworkError') ||
          error.message.includes('MongoServerSelectionError') ||
          (error as any).name === 'MongoNetworkError' ||
          (error as any).name === 'MongoServerSelectionError'
        ) {
          return NextResponse.json({ error: 'Database unavailable, please try again' }, { status: 503 });
        }
      }

      return NextResponse.json({ error: 'Something went wrong, please try again' }, { status: 500 });
    }
  };
}