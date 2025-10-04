import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { candidates } from '@/lib/db/schema';
import { phase1Schema } from '@/lib/validations';
import { generateCandidateId } from '@/lib/utils';
import { sendPhase1CompletionEmail } from '@/lib/email';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Validate the request body
    const validatedData = phase1Schema.parse(body);
    
    // Check if email already exists
    const existingCandidate = await db.query.candidates.findFirst({
      where: (candidates, { eq }) => eq(candidates.email, validatedData.email),
    });

    if (existingCandidate) {
      return NextResponse.json(
        { error: 'An application with this email already exists.' },
        { status: 400 }
      );
    }

    // Generate unique candidate ID
    const candidateId = generateCandidateId();

    // Insert candidate data into database
    const newCandidate = await db.insert(candidates).values({
      candidateId,
      email: validatedData.email,
      name: validatedData.name,
      education: validatedData.education,
      city: validatedData.city,
      age: validatedData.age,
      institution: validatedData.institution,
      whatsapp: validatedData.whatsapp,
      heardAboutUs: validatedData.heardAboutUs,
      currentPhase: 1,
      eligible: true,
      active: true,
    }).returning();

    if (newCandidate.length === 0) {
      throw new Error('Failed to create candidate record');
    }

    // Send Phase 1 completion email with Phase 2 link
    const emailSent = await sendPhase1CompletionEmail(
      validatedData.email,
      candidateId,
      validatedData.name
    );

    if (!emailSent) {
      console.error('Failed to send Phase 1 completion email');
      // Don't fail the request if email fails, just log it
    }

    return NextResponse.json({
      success: true,
      message: 'Application submitted successfully!',
      candidateId,
      emailSent,
    });

  } catch (error) {
    console.error('Phase 1 submission error:', error);
    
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
    const candidateId = searchParams.get('candidateId');
    
    if (!candidateId) {
      return NextResponse.json(
        { error: 'Candidate ID is required' },
        { status: 400 }
      );
    }

    const candidate = await db.query.candidates.findFirst({
      where: (candidates, { eq }) => eq(candidates.candidateId, candidateId),
    });

    if (!candidate) {
      return NextResponse.json(
        { error: 'Candidate not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      candidate: {
        candidateId: candidate.candidateId,
        name: candidate.name,
        email: candidate.email,
        currentPhase: candidate.currentPhase,
        eligible: candidate.eligible,
        active: candidate.active,
        createdAt: candidate.createdAt,
      },
    });

  } catch (error) {
    console.error('Error fetching candidate:', error);
    return NextResponse.json(
      { error: 'An error occurred while fetching candidate data' },
      { status: 500 }
    );
  }
}
