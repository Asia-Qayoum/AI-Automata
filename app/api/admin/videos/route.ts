import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { candidates } from '@/lib/db/schema';
import { sendFinalApprovalEmail } from '@/lib/email';
import { eq, and, isNotNull } from 'drizzle-orm';

// Simple admin authentication
const ADMIN_SECRET = process.env.ADMIN_SECRET || 'admin-secret-key';

function verifyAdminAuth(request: NextRequest): boolean {
  const authHeader = request.headers.get('authorization');
  return authHeader === `Bearer ${ADMIN_SECRET}`;
}

export async function GET(request: NextRequest) {
  try {
    // Verify admin authentication
    if (!verifyAdminAuth(request)) {
      return NextResponse.json(
        { error: 'Unauthorized. Admin access required.' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status'); // 'pending', 'approved', 'rejected'

    // Build query conditions
    let whereConditions = and(
      isNotNull(candidates.videoUrl),
      eq(candidates.active, true)
    );

    if (status === 'pending') {
      whereConditions = and(
        whereConditions,
        eq(candidates.videoApproved, null)
      );
    } else if (status === 'approved') {
      whereConditions = and(
        whereConditions,
        eq(candidates.videoApproved, true)
      );
    } else if (status === 'rejected') {
      whereConditions = and(
        whereConditions,
        eq(candidates.videoApproved, false)
      );
    }

    // Get candidates with video submissions
    const candidatesWithVideos = await db.query.candidates.findMany({
      where: whereConditions,
      orderBy: (candidates, { desc }) => [desc(candidates.videoSubmittedAt)],
    });

    const videos = candidatesWithVideos.map(candidate => ({
      id: candidate.id,
      candidateId: candidate.candidateId,
      name: candidate.name,
      email: candidate.email,
      videoUrl: candidate.videoUrl,
      videoScriptSummary: candidate.videoScriptSummary ? JSON.parse(candidate.videoScriptSummary) : null,
      videoApproved: candidate.videoApproved,
      videoSubmittedAt: candidate.videoSubmittedAt,
      quizScore: candidate.quizScore,
      quizPassed: candidate.quizPassed,
      currentPhase: candidate.currentPhase,
      createdAt: candidate.createdAt,
    }));

    return NextResponse.json({
      success: true,
      videos,
      total: videos.length,
    });

  } catch (error) {
    console.error('Error fetching video submissions:', error);
    return NextResponse.json(
      { error: 'An error occurred while fetching video submissions' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    // Verify admin authentication
    if (!verifyAdminAuth(request)) {
      return NextResponse.json(
        { error: 'Unauthorized. Admin access required.' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { candidateId, approved, adminNotes } = body;

    if (!candidateId || typeof approved !== 'boolean') {
      return NextResponse.json(
        { error: 'Candidate ID and approval status are required' },
        { status: 400 }
      );
    }

    // Get the candidate
    const candidate = await db.query.candidates.findFirst({
      where: (candidates, { eq, and }) => and(
        eq(candidates.candidateId, candidateId),
        isNotNull(candidates.videoUrl)
      ),
    });

    if (!candidate) {
      return NextResponse.json(
        { error: 'Candidate not found or no video submitted' },
        { status: 404 }
      );
    }

    // Update candidate approval status
    const updatedCandidate = await db.update(candidates)
      .set({
        videoApproved: approved,
        active: approved, // Deactivate if rejected
        currentPhase: approved ? 5 : 4, // Move to final phase if approved
        updatedAt: new Date(),
      })
      .where(eq(candidates.candidateId, candidateId))
      .returning();

    if (updatedCandidate.length === 0) {
      throw new Error('Failed to update candidate record');
    }

    // Send final approval email if approved
    let emailSent = false;
    if (approved && candidate.email) {
      emailSent = await sendFinalApprovalEmail(
        candidate.email,
        candidate.name || 'Candidate'
      );
    }

    return NextResponse.json({
      success: true,
      message: approved 
        ? 'Candidate approved and final interview email sent'
        : 'Candidate rejected',
      emailSent,
      candidate: {
        candidateId: candidate.candidateId,
        name: candidate.name,
        email: candidate.email,
        videoApproved: approved,
        currentPhase: approved ? 5 : 4,
      },
    });

  } catch (error) {
    console.error('Error updating video approval:', error);
    return NextResponse.json(
      { error: 'An error occurred while updating video approval' },
      { status: 500 }
    );
  }
}
