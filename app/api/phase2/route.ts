import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { candidates } from '@/lib/db/schema';
import { phase2Schema } from '@/lib/validations';
import { verifyPhaseToken } from '@/lib/auth';
import { EligibilityEngine } from '@/lib/eligibility';
import { sendQuizInvitationEmail } from '@/lib/email';
import { eq } from 'drizzle-orm';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { token, ...formData } = body;

    if (!token) {
      return NextResponse.json(
        { error: 'Authentication token is required' },
        { status: 401 }
      );
    }

    // Verify the token
    const tokenPayload = await verifyPhaseToken(token);
    if (!tokenPayload || tokenPayload.phase !== 2) {
      return NextResponse.json(
        { error: 'Invalid or expired token' },
        { status: 401 }
      );
    }

    // Validate the form data
    const validatedData = phase2Schema.parse(formData);

    // Check if candidate exists and is in the correct phase
    const existingCandidate = await db.query.candidates.findFirst({
      where: (candidates, { eq, and }) => and(
        eq(candidates.candidateId, tokenPayload.candidateId),
        eq(candidates.email, tokenPayload.email)
      ),
    });

    if (!existingCandidate) {
      return NextResponse.json(
        { error: 'Candidate not found' },
        { status: 404 }
      );
    }

    if (existingCandidate.currentPhase !== 1) {
      return NextResponse.json(
        { error: 'You have already completed Phase 2 or are in a different phase' },
        { status: 400 }
      );
    }

    // Update candidate with Phase 2 data
    const updatedCandidate = await db.update(candidates)
      .set({
        name: validatedData.name,
        email: validatedData.email,
        institution: validatedData.institution,
        skills: validatedData.skills,
        achievements: validatedData.achievements,
        positiveSides: validatedData.positiveSides,
        weakSides: validatedData.weakSides,
        dedicationLevel: validatedData.dedicationLevel,
        weekendAvailability: validatedData.weekendAvailability,
        currentPhase: 2,
        updatedAt: new Date(),
      })
      .where(eq(candidates.candidateId, tokenPayload.candidateId))
      .returning();

    if (updatedCandidate.length === 0) {
      throw new Error('Failed to update candidate record');
    }

    // Run eligibility evaluation
    const eligibilityResult = await EligibilityEngine.evaluateCandidate(tokenPayload.candidateId);
    
    // Update candidate eligibility status
    await EligibilityEngine.updateCandidateEligibility(
      tokenPayload.candidateId,
      eligibilityResult.eligible,
      eligibilityResult.reasons
    );

    // If eligible, send quiz invitation
    let emailSent = false;
    if (eligibilityResult.eligible) {
      emailSent = await sendQuizInvitationEmail(
        validatedData.email,
        tokenPayload.candidateId,
        validatedData.name
      );

      if (!emailSent) {
        console.error('Failed to send quiz invitation email');
      }
    }

    return NextResponse.json({
      success: true,
      message: eligibilityResult.eligible 
        ? 'Phase 2 completed successfully! You are eligible to proceed to Phase 3.'
        : 'Phase 2 completed. Unfortunately, you do not meet our current eligibility criteria.',
      eligible: eligibilityResult.eligible,
      reasons: eligibilityResult.reasons,
      emailSent: emailSent && eligibilityResult.eligible,
      currentPhase: 2,
    });

  } catch (error) {
    console.error('Phase 2 submission error:', error);
    
    if (error instanceof Error && error.message.includes('validation')) {
      return NextResponse.json(
        { error: 'Invalid form data. Please check your inputs.' },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'An error occurred while processing your application. Please try again.' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const token = searchParams.get('token');
    
    if (!token) {
      return NextResponse.json(
        { error: 'Authentication token is required' },
        { status: 401 }
      );
    }

    // Verify the token
    const tokenPayload = await verifyPhaseToken(token);
    if (!tokenPayload || tokenPayload.phase !== 2) {
      return NextResponse.json(
        { error: 'Invalid or expired token' },
        { status: 401 }
      );
    }

    // Get candidate data
    const candidate = await db.query.candidates.findFirst({
      where: (candidates, { eq, and }) => and(
        eq(candidates.candidateId, tokenPayload.candidateId),
        eq(candidates.email, tokenPayload.email)
      ),
    });

    if (!candidate) {
      return NextResponse.json(
        { error: 'Candidate not found' },
        { status: 404 }
      );
    }

    if (candidate.currentPhase !== 1) {
      return NextResponse.json(
        { error: 'You have already completed Phase 2' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      candidate: {
        candidateId: candidate.candidateId,
        name: candidate.name,
        email: candidate.email,
        currentPhase: candidate.currentPhase,
      },
    });

  } catch (error) {
    console.error('Error fetching candidate for Phase 2:', error);
    return NextResponse.json(
      { error: 'An error occurred while fetching candidate data' },
      { status: 500 }
    );
  }
}
