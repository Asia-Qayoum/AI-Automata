import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { candidates, quizQuestions, quizSessions } from '@/lib/db/schema';
import { verifyPhaseToken } from '@/lib/auth';
import { sendVideoSubmissionEmail } from '@/lib/email';
import { eq, and, sql } from 'drizzle-orm';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { token, answers } = body;

    if (!token || !answers) {
      return NextResponse.json(
        { error: 'Authentication token and answers are required' },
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

    // Get the questions to calculate score
    const questionIds = session.questions as number[];
    const questions = await db.query.quizQuestions.findMany({
      where: (quizQuestions, { inArray }) => inArray(quizQuestions.id, questionIds),
    });

    // Calculate score
    let correctAnswers = 0;
    const totalQuestions = questions.length;
    
    for (const question of questions) {
      const userAnswer = answers[question.id];
      if (userAnswer !== undefined && userAnswer === question.correctAnswer) {
        correctAnswers++;
      }
    }

    const score = Math.round((correctAnswers / totalQuestions) * 100);
    const passed = score >= 70; // 70% passing score

    // Update quiz session
    const completedAt = new Date();
    await db.update(quizSessions)
      .set({
        answers,
        score,
        passed,
        completedAt,
      })
      .where(eq(quizSessions.id, session.id));

    // Update candidate
    await db.update(candidates)
      .set({
        quizScore: score,
        quizPassed: passed,
        quizAnswers: answers,
        quizCompletedAt: completedAt,
        currentPhase: passed ? 4 : 3, // Move to Phase 4 if passed, stay in Phase 3 if failed
        active: passed, // Deactivate if failed
        updatedAt: new Date(),
      })
      .where(eq(candidates.candidateId, tokenPayload.candidateId));

    // Send Phase 4 email if passed
    let emailSent = false;
    if (passed) {
      const candidate = await db.query.candidates.findFirst({
        where: eq(candidates.candidateId, tokenPayload.candidateId),
      });

      if (candidate) {
        emailSent = await sendVideoSubmissionEmail(
          candidate.email,
          candidate.candidateId,
          candidate.name || 'Candidate'
        );
      }
    }

    return NextResponse.json({
      success: true,
      message: passed 
        ? 'Congratulations! You passed the quiz and can proceed to Phase 4.'
        : 'Unfortunately, you did not pass the quiz. Thank you for your interest.',
      score,
      passed,
      correctAnswers,
      totalQuestions,
      emailSent: emailSent && passed,
      currentPhase: passed ? 4 : 3,
    });

  } catch (error) {
    console.error('Quiz submission error:', error);
    return NextResponse.json(
      { error: 'An error occurred while submitting the quiz. Please try again.' },
      { status: 500 }
    );
  }
}
