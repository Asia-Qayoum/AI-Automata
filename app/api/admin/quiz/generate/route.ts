import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { quizQuestions } from '@/lib/db/schema';
import { quizGenerationSchema } from '@/lib/validations';
import { OpenAIService } from '@/lib/openai';

// Simple admin authentication (in production, use proper auth)
const ADMIN_SECRET = process.env.ADMIN_SECRET || 'admin-secret-key';

function verifyAdminAuth(request: NextRequest): boolean {
  const authHeader = request.headers.get('authorization');
  return authHeader === `Bearer ${ADMIN_SECRET}`;
}

export async function POST(request: NextRequest) {
  try {
    // Verify admin authentication
    if (!verifyAdminAuth(request)) {
      return NextResponse.json(
        { error: 'Unauthorized. Admin access required.' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const validatedData = quizGenerationSchema.parse(body);

    // Generate questions using OpenAI
    const generatedQuestions = await OpenAIService.generateQuizQuestions({
      topics: validatedData.topics,
      numberOfQuestions: validatedData.numberOfQuestions,
      difficulty: validatedData.difficulty,
    });

    // Save questions to database
    const savedQuestions = [];
    for (const question of generatedQuestions) {
      const savedQuestion = await db.insert(quizQuestions).values({
        topic: question.topic,
        question: question.question,
        options: question.options,
        correctAnswer: question.correctAnswer,
        difficulty: question.difficulty,
      }).returning();

      savedQuestions.push({
        id: savedQuestion[0].id,
        ...question,
      });
    }

    return NextResponse.json({
      success: true,
      message: `Successfully generated ${savedQuestions.length} quiz questions`,
      questions: savedQuestions,
      metadata: {
        topics: validatedData.topics,
        difficulty: validatedData.difficulty,
        totalQuestions: savedQuestions.length,
        generatedAt: new Date().toISOString(),
      },
    });

  } catch (error) {
    console.error('Quiz generation error:', error);
    
    if (error instanceof Error && error.message.includes('validation')) {
      return NextResponse.json(
        { error: 'Invalid request data. Please check your inputs.' },
        { status: 400 }
      );
    }

    if (error instanceof Error && error.message.includes('OpenAI')) {
      return NextResponse.json(
        { error: 'Failed to generate questions. Please check OpenAI API configuration.' },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { error: 'An error occurred while generating quiz questions. Please try again.' },
      { status: 500 }
    );
  }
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
    const topic = searchParams.get('topic');
    const difficulty = searchParams.get('difficulty');
    const limit = parseInt(searchParams.get('limit') || '50');

    // Build query conditions
    let whereConditions = {};
    if (topic) {
      whereConditions = { ...whereConditions, topic };
    }
    if (difficulty) {
      whereConditions = { ...whereConditions, difficulty };
    }

    // Get existing questions
    const questions = await db.query.quizQuestions.findMany({
      where: whereConditions,
      limit,
      orderBy: (quizQuestions, { desc }) => [desc(quizQuestions.createdAt)],
    });

    return NextResponse.json({
      success: true,
      questions: questions.map(q => ({
        id: q.id,
        topic: q.topic,
        question: q.question,
        options: q.options,
        correctAnswer: q.correctAnswer,
        difficulty: q.difficulty,
        createdAt: q.createdAt,
      })),
      total: questions.length,
    });

  } catch (error) {
    console.error('Error fetching quiz questions:', error);
    return NextResponse.json(
      { error: 'An error occurred while fetching quiz questions' },
      { status: 500 }
    );
  }
}
