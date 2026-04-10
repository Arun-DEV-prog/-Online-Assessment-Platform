import { connectDB } from '@/db/connect';
import { TestResult, User } from '@/models';
import { verifyToken, JWTPayload } from '@/lib/jwt';
import { NextRequest, NextResponse } from 'next/server';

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

    const { id: testId } = await params;

    // Get pagination params
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1');
    const pageSize = parseInt(searchParams.get('pageSize') || '10');
    const skip = (page - 1) * pageSize;

    // Get all test results for this test with user info
    const results = await TestResult.find({ testId })
      .populate('userId', 'name email referenceId ')
      .sort({ completedAt: -1, createdAt: -1 })
      .skip(skip)
      .limit(pageSize);

    const total = await TestResult.countDocuments({ testId });

    return NextResponse.json(
      {
        success: true,
        data: results,
        pagination: {
          page,
          pageSize,
          total,
          pages: Math.ceil(total / pageSize),
        },
        message: 'Test results retrieved successfully',
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error('Error fetching test results:', error);
    const message = error instanceof Error ? error.message : 'Failed to fetch test results';
    return NextResponse.json(
      { success: false, message },
      { status: 500 }
    );
  }
}
