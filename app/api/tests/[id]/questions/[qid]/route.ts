import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/db/connect';
import { OnlineTest, Question } from '@/models';
import { verifyToken, JWTPayload } from '@/lib/jwt';

// PUT /api/tests/:id/questions/:qid - Update a question
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; qid: string }> }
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

    const { id, qid } = await params;
    const testId = id;
    const questionId = qid;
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

    const question = await Question.findByIdAndUpdate(questionId, body, {
      new: true,
      runValidators: true,
    });

    if (!question) {
      return NextResponse.json(
        { success: false, message: 'Question not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        data: question,
        message: 'Question updated successfully',
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('Error updating question:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to update question' },
      { status: 500 }
    );
  }
}

// DELETE /api/tests/:id/questions/:qid - Delete a question
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; qid: string }> }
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

    const { id, qid } = await params;
    const testId = id;
    const questionId = qid;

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

    const question = await Question.findByIdAndDelete(questionId);

    if (!question) {
      return NextResponse.json(
        { success: false, message: 'Question not found' },
        { status: 404 }
      );
    }

    // Update test's totalQuestions
    test.totalQuestions = Math.max(0, (test.totalQuestions || 1) - 1);
    await test.save();

    return NextResponse.json(
      {
        success: true,
        message: 'Question deleted successfully',
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('Error deleting question:', error);
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to delete question' },
      { status: 500 }
    );
  }
}
