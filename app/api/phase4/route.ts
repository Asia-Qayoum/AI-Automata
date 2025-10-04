import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { candidates } from '@/lib/db/schema';
import { videoSubmissionSchema } from '@/lib/validations';
import { verifyPhaseToken } from '@/lib/auth';
import { OpenAIService } from '@/lib/openai';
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
    if (!tokenPayload || tokenPayload.phase !== 4) {
      return NextResponse.json(
        { error: 'Invalid or expired token' },
        { status: 401 }
      );
    }

    // Validate the form data
    const validatedData = videoSubmissionSchema.parse(formData);

    // Check if candidate exists and is in the correct phase
    const existingCandidate = await db.query.candidates.findFirst({
      where: (candidates, { eq, and }) => and(
        eq(candidates.candidateId, tokenPayload.candidateId),
        eq(candidates.email, tokenPayload.email),
        eq(candidates.eligible, true),
        eq(candidates.active, true),
        eq(candidates.quizPassed, true),
        eq(candidates.currentPhase, 4)
      ),
    });

    if (!existingCandidate) {
      return NextResponse.json(
        { error: 'Candidate not found or not eligible for video submission' },
        { status: 404 }
      );
    }

    // Analyze the video using OpenAI
    let videoAnalysis = null;
    try {
      videoAnalysis = await OpenAIService.analyzeVideoScript(
        validatedData.videoUrl,
        existingCandidate.name || 'Candidate'
      );
    } catch (error) {
      console.error('Video analysis failed:', error);
      // Continue without analysis - admin can review manually
      videoAnalysis = {
        summary: 'Video analysis failed. Manual review required.',
        keyPoints: ['Video submitted successfully'],
        communicationSkills: 'Analysis pending',
        personalityInsights: 'Analysis pending',
        recommendation: 'moderate' as const,
      };
    }

    // Update candidate with video submission
    const updatedCandidate = await db.update(candidates)
      .set({
        videoUrl: validatedData.videoUrl,
        videoScriptSummary: JSON.stringify(videoAnalysis),
        videoSubmittedAt: new Date(),
        currentPhase: 4, // Stay in Phase 4 until admin approval
        updatedAt: new Date(),
      })
      .where(eq(candidates.candidateId, tokenPayload.candidateId))
      .returning();

    if (updatedCandidate.length === 0) {
      throw new Error('Failed to update candidate record');
    }

    return NextResponse.json({
      success: true,
      message: 'Video submitted successfully! Our team will review your submission within 3-5 business days.',
      videoAnalysis: {
        summary: videoAnalysis.summary,
        keyPoints: videoAnalysis.keyPoints,
        communicationSkills: videoAnalysis.communicationSkills,
        personalityInsights: videoAnalysis.personalityInsights,
        recommendation: videoAnalysis.recommendation,
      },
      submittedAt: new Date().toISOString(),
    });

  } catch (error) {
    console.error('Phase 4 submission error:', error);
    
    if (error instanceof Error && error.message.includes('validation')) {
      return NextResponse.json(
        { error: 'Invalid form data. Please check your inputs.' },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'An error occurred while processing your video submission. Please try again.' },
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
    if (!tokenPayload || tokenPayload.phase !== 4) {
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

    // Check if candidate has already submitted video
    if (candidate.videoUrl) {
      return NextResponse.json(
        { error: 'You have already submitted your video' },
        { status: 400 }
      );
    }

    // Check if candidate is eligible for Phase 4
    if (candidate.currentPhase !== 4 || !candidate.quizPassed) {
      return NextResponse.json(
        { error: 'You are not eligible for Phase 4' },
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
        quizPassed: candidate.quizPassed,
        quizScore: candidate.quizScore,
      },
    });

  } catch (error) {
    console.error('Error fetching candidate for Phase 4:', error);
    return NextResponse.json(
      { error: 'An error occurred while fetching candidate data' },
      { status: 500 }
    );
  }
}
