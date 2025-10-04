import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { quizSessions } from '@/lib/db/schema';
import { verifyPhaseToken } from '@/lib/auth';
import { eq, and, sql } from 'drizzle-orm';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { token, questionId, answerIndex } = body;

    if (!token || questionId === undefined || answerIndex === undefined) {
      return NextResponse.json(
        { error: 'Token, question ID, and answer index are required' },
        { status: 400 }
      );
    }

    // Verify the token
    const tokenPayload = await verifyPhaseToken(token);
    if (!tokenPayload || tokenPayload.phase !== 3) {
      return NextResponse.json(
        { error: 'Invalid or expired token' },
        { status: 401 }
      );
    }

    // Get the quiz session
    const session = await db.query.quizSessions.findFirst({
      where: (quizSessions, { eq, and }) => and(
        eq(quizSessions.candidateId, tokenPayload.candidateId),
        eq(quizSessions.completedAt, null),
        sql`${quizSessions.expiresAt} > NOW()`
      ),
    });

    if (!session) {
      return NextResponse.json(
        { error: 'No active quiz session found' },
        { status: 404 }
      );
    }

    // Update the answers
    const currentAnswers = session.answers as Record<number, number> || {};
    const updatedAnswers = {
      ...currentAnswers,
      [questionId]: answerIndex,
    };

    await db.update(quizSessions)
      .set({
        answers: updatedAnswers,
      })
      .where(eq(quizSessions.id, session.id));

    return NextResponse.json({
      success: true,
      message: 'Answer saved successfully',
    });

  } catch (error) {
    console.error('Save answer error:', error);
    return NextResponse.json(
      { error: 'An error occurred while saving your answer' },
      { status: 500 }
    );
  }
}
