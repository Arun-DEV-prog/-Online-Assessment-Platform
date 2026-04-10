import { connectDB } from '@/db/connect';
import { OnlineTest, Question, TestResult } from '@/models';
import { verifyToken, JWTPayload } from '@/lib/jwt';
import { NextRequest, NextResponse } from 'next/server';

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
        { success: false, message: 'Unauthorized - No token provided' },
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

    // Get test details
    const test = await OnlineTest.findById(testId).populate('questions');

    if (!test) {
      return NextResponse.json(
        { success: false, message: 'Test not found' },
        { status: 404 }
      );
    }

    // Check if test is published
    if (!test.isPublished) {
      return NextResponse.json(
        { success: false, message: 'Test is not available' },
        { status: 403 }
      );
    }

    // Check if user already started this test
    const existingResult = await TestResult.findOne({
      userId: decoded.userId,
      testId: testId,
      status: { $in: ['in-progress', 'completed'] },
    });

    if (existingResult?.status === 'completed') {
      return NextResponse.json(
        { success: false, message: 'You have already completed this test' },
        { status: 403 }
      );
    }

    let testResult = existingResult;

    // Create new test result if not already started
    if (!testResult) {
      testResult = await TestResult.create({
        userId: decoded.userId,
        testId: testId,
        totalMarks: test.questions.length * 1, // 1 mark per question by default
        startedAt: new Date(),
        status: 'in-progress',
        answers: [],
      });
    }

    return NextResponse.json(
      {
        success: true,
        data: {
          testResult: {
            _id: testResult._id,
            startedAt: testResult.startedAt,
            duration: test.duration,
          },
          test: {
            _id: test._id,
            title: test.title,
            description: test.description,
            duration: test.duration,
            totalQuestions: test.questions.length,
            passingScore: test.passingScore,
            questions: test.questions.map((q: any) => ({
              _id: q._id,
              text: q.text,
              type: q.type,
              options: q.type === 'multiple-choice' && q.options 
                ? q.options.map((opt: any) => typeof opt === 'string' ? opt : opt.text)
                : [],
              correctAnswer: undefined, // Don't send correct answer to client
            })),
          },
        },
        message: 'Test started successfully',
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error('Error starting test:', error);
    const message = error instanceof Error ? error.message : 'Failed to start test';
    return NextResponse.json(
      { success: false, message },
      { status: 500 }
    );
  }
}
