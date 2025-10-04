import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { candidates, quizQuestions, quizSessions } from '@/lib/db/schema';
import { verifyPhaseToken } from '@/lib/auth';
import { generateQuizId } from '@/lib/utils';
import { eq, and, sql } from 'drizzle-orm';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { token } = body;

    if (!token) {
      return NextResponse.json(
        { error: 'Authentication token is required' },
        { status: 401 }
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

    // Check if candidate exists and is eligible
    const candidate = await db.query.candidates.findFirst({
      where: (candidates, { eq, and }) => and(
        eq(candidates.candidateId, tokenPayload.candidateId),
        eq(candidates.email, tokenPayload.email),
        eq(candidates.eligible, true),
        eq(candidates.active, true),
        eq(candidates.currentPhase, 2)
      ),
    });

    if (!candidate) {
      return NextResponse.json(
        { error: 'Candidate not found or not eligible for quiz' },
        { status: 404 }
      );
    }

    // Check if candidate already has an active quiz session
    const existingSession = await db.query.quizSessions.findFirst({
      where: (quizSessions, { eq, and }) => and(
        eq(quizSessions.candidateId, tokenPayload.candidateId),
        sql`${quizSessions.expiresAt} > NOW()`,
        eq(quizSessions.completedAt, null)
      ),
    });

    if (existingSession) {
      return NextResponse.json({
        success: true,
        session: existingSession,
        message: 'Resuming existing quiz session',
      });
    }

    // Get 15 random questions
    const questions = await db.execute(sql`
      SELECT * FROM quiz_questions 
      ORDER BY RANDOM() 
      LIMIT 15
    `);

    if (questions.length === 0) {
      return NextResponse.json(
        { error: 'No quiz questions available. Please contact support.' },
        { status: 500 }
      );
    }

    // Create quiz session
    const quizId = generateQuizId();
    const startedAt = new Date();
    const expiresAt = new Date(startedAt.getTime() + 5 * 60 * 60 * 1000); // 5 hours

    const newSession = await db.insert(quizSessions).values({
      candidateId: tokenPayload.candidateId,
      questions: questions.map((q: any) => q.id),
      answers: {},
      startedAt,
      expiresAt,
    }).returning();

    if (newSession.length === 0) {
      throw new Error('Failed to create quiz session');
    }

    // Update candidate to Phase 3
    await db.update(candidates)
      .set({
        currentPhase: 3,
        updatedAt: new Date(),
      })
      .where(eq(candidates.candidateId, tokenPayload.candidateId));

    return NextResponse.json({
      success: true,
      session: newSession[0],
      questions: questions.map((q: any) => ({
        id: q.id,
        topic: q.topic,
        question: q.question,
        options: q.options,
        difficulty: q.difficulty,
      })),
      expiresAt: expiresAt.toISOString(),
    });

  } catch (error) {
    console.error('Quiz start error:', error);
    return NextResponse.json(
      { error: 'An error occurred while starting the quiz. Please try again.' },
      { status: 500 }
    );
  }
}
