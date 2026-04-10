import { connectDB } from '@/db/connect';
import { OnlineTest, Question, TestResult } from '@/models';
import { verifyToken, JWTPayload } from '@/lib/jwt';
import { NextRequest, NextResponse } from 'next/server';

export async function PUT(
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
    } catch {
      return NextResponse.json(
        { success: false, message: 'Invalid or expired token' },
        { status: 401 }
      );
    }

    const { id } = await params;
    const testResultId = id;
    const body = await request.json();
    const { answers, isCompleted } = body;

    // Get test result
    const testResult = await TestResult.findById(testResultId);

    if (!testResult) {
      return NextResponse.json(
        { success: false, message: 'Test result not found' },
        { status: 404 }
      );
    }

    // Verify user owns this test result
    if (testResult.userId.toString() !== decoded.userId) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized - You can only submit your own test' },
        { status: 403 }
      );
    }

    // Update answers
    if (answers && Array.isArray(answers)) {
      testResult.answers = answers;
    }

    // If test is being completed, calculate score
    if (isCompleted) {
      testResult.status = 'completed';
      testResult.completedAt = new Date();

      // Calculate duration in seconds
      const startTime = new Date(testResult.startedAt);
      const endTime = new Date();
      testResult.duration = Math.floor((endTime.getTime() - startTime.getTime()) / 1000);

      // Calculate score
      let score = 0;
      let correctCount = 0;

      for (const answer of testResult.answers) {
        const question = await Question.findById(answer.questionId);

        if (!question) continue;

        let isCorrect = false;

        if (question.type === 'multiple-choice') {
          isCorrect =
            Array.isArray(answer.selectedAnswer) && Array.isArray(question.correctAnswer)
              ? JSON.stringify(answer.selectedAnswer.sort()) ===
                JSON.stringify(question.correctAnswer.sort())
              : answer.selectedAnswer === question.correctAnswer;
        } else if (question.type === 'true-false') {
          isCorrect = answer.selectedAnswer === question.correctAnswer;
        } else if (question.type === 'short-answer') {
          // Normalize strings for comparison
          const selected = String(answer.selectedAnswer).toLowerCase().trim();
          const correct = String(question.correctAnswer).toLowerCase().trim();
          isCorrect = selected === correct;
        }

        answer.isCorrect = isCorrect;
        answer.marksObtained = isCorrect ? 1 : 0;

        if (isCorrect) {
          score += 1;
          correctCount += 1;
        }
      }

      testResult.score = score;
      testResult.percentage = (score / testResult.answers.length) * 100;
      testResult.isPassed =
        testResult.percentage >= (testResult.totalMarks > 0 ? 50 : 0); // 50% passing threshold
    }

    await testResult.save();

    return NextResponse.json(
      {
        success: true,
        data: {
          _id: testResult._id,
          score: testResult.score,
          totalMarks: testResult.totalMarks,
          percentage: testResult.percentage,
          isPassed: testResult.isPassed,
          status: testResult.status,
          completedAt: testResult.completedAt,
          duration: testResult.duration,
        },
        message: isCompleted ? 'Test submitted successfully' : 'Answers saved successfully',
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error('Error submitting test:', error);
    const message = error instanceof Error ? error.message : 'Failed to submit test';
    return NextResponse.json(
      { success: false, message },
      { status: 500 }
    );
  }
}

// GET - Retrieve submitted test result
export async function GET(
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
    } catch {
      return NextResponse.json(
        { success: false, message: 'Invalid or expired token' },
        { status: 401 }
      );
    }

    const { id } = await params;
    const testResultId = id;

    const testResult = await TestResult.findById(testResultId).populate({
      path: 'testId',
      select: 'title description',
    });

    if (!testResult) {
      return NextResponse.json(
        { success: false, message: 'Test result not found' },
        { status: 404 }
      );
    }

    // Verify user owns this test result
    if (testResult.userId.toString() !== decoded.userId) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized' },
        { status: 403 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        data: testResult,
        message: 'Test result retrieved successfully',
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error('Error retrieving test result:', error);
    const message = error instanceof Error ? error.message : 'Failed to retrieve test result';
    return NextResponse.json(
      { success: false, message },
      { status: 500 }
    );
  }
}
