import { SignJWT, jwtVerify } from 'jose';
import { NextRequest } from 'next/server';

const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'fallback-secret-key');

export interface TokenPayload {
  candidateId: string;
  phase: number;
  email: string;
  exp?: number;
  iat?: number;
}

export async function createPhaseToken(payload: Omit<TokenPayload, 'exp' | 'iat'>): Promise<string> {
  const token = await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime(getTokenExpiration(payload.phase))
    .sign(secret);

  return token;
}

export async function verifyPhaseToken(token: string): Promise<TokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secret);
    return payload as TokenPayload;
  } catch (error) {
    console.error('Token verification failed:', error);
    return null;
  }
}

export async function getTokenFromRequest(request: NextRequest): Promise<TokenPayload | null> {
  const token = request.cookies.get('phase-token')?.value || 
                request.headers.get('authorization')?.replace('Bearer ', '');
  
  if (!token) return null;
  
  return verifyPhaseToken(token);
}

function getTokenExpiration(phase: number): string {
  switch (phase) {
    case 2:
      return '7d'; // Phase 2 link valid for 7 days
    case 3:
      return '5h'; // Quiz valid for 5 hours
    case 4:
      return '3d'; // Video submission valid for 3 days
    default:
      return '1d';
  }
}

export function createQuizToken(candidateId: string, email: string): Promise<string> {
  return createPhaseToken({
    candidateId,
    phase: 3,
    email,
  });
}

export function createVideoSubmissionToken(candidateId: string, email: string): Promise<string> {
  return createPhaseToken({
    candidateId,
    phase: 4,
    email,
  });
}
