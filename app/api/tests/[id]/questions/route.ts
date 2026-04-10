import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/db/connect';
import { OnlineTest, Question } from '@/models';
import { verifyToken, JWTPayload } from '@/lib/jwt';

// GET /api/tests/:id/questions - Get all questions for a test
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;
    const testId = id;

    const questions = await Question.find({ testId }).sort({ createdAt: 1 });

    return NextResponse.json(
      {
        success: true,
        data: questions,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('Error fetching questions:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to fetch questions' },
      { status: 500 }
    );
  }
}

// POST /api/tests/:id/questions - Add a question to a test
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();

    const authHeader = request.headers.get('Authorization');
    const token = authHeader?.replace('Bearer ', '');

    if (!token) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 401 }
      );
    }

    let decoded: JWTPayload;
    try {
      decoded = verifyToken(token);
    } catch (error) {
      return NextResponse.json(
        { success: false, message: 'Invalid or expired token' },
        { status: 401 }
      );
    }

    const { id } = await params;
    const testId = id;
    const body = await request.json();

    // Verify test exists and user owns it
    const test = await OnlineTest.findById(testId);

    if (!test) {
      return NextResponse.json(
        { success: false, message: 'Test not found' },
        { status: 404 }
      );
    }

    if (test.createdBy.toString() !== decoded.userId) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 403 }
      );
    }

    // Get the current question count to set question number
    const existingQuestions = await Question.find({ testId });
    const questionNumber = existingQuestions.length + 1;

    const questionData = {
      ...body,
      testId,
      questionNumber,
    };

    const question = await Question.create(questionData);

    // Update test's totalQuestions
    test.totalQuestions = (test.totalQuestions || 0) + 1;
    await test.save();

    return NextResponse.json(
      {
        success: true,
        data: question,
        message: 'Question added successfully',
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Error creating question:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to create question' },
      { status: 500 }
    );
  }
}
