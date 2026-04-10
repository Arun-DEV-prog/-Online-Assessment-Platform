import { connectDB } from '@/db/connect';
import { OnlineTest } from '@/models';
import { NextRequest, NextResponse } from 'next/server';
import { verifyToken, JWTPayload } from '@/lib/jwt';

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    // Get pagination params
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1');
    const pageSize = parseInt(searchParams.get('pageSize') || '10');
    const isEmployer = searchParams.get('isEmployer') === 'true';
    const skip = (page - 1) * pageSize;

    // Get auth token for employer view
    const authHeader = request.headers.get('Authorization');
    const token = authHeader?.replace('Bearer ', '');

    let tests;
    let total;

    if (isEmployer && token) {
      try {
        const decoded = verifyToken(token);
        tests = await OnlineTest.find({ createdBy: decoded.userId })
          .sort({ createdAt: -1 })
          .skip(skip)
          .limit(pageSize);

        total = await OnlineTest.countDocuments({ createdBy: decoded.userId });
      } catch (err) {
        return NextResponse.json(
          { success: false, message: 'Invalid authorization token' },
          { status: 401 }
        );
      }
    } else {
      // Fetch published tests for candidates
      tests = await OnlineTest.find({ isPublished: true })
        .select('-questions')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(pageSize);

      total = await OnlineTest.countDocuments({ isPublished: true });
    }

    return NextResponse.json(
      {
        success: true,
        data: tests,
        pagination: {
          page,
          pageSize,
          total,
          pages: Math.ceil(total / pageSize),
        },
        message: 'Tests fetched successfully',
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error('Fetch tests error:', error);
    const message = error instanceof Error ? error.message : 'Failed to fetch tests';
    return NextResponse.json(
      {
        success: false,
        message,
      },
      { status: 500 }
    );
  }
}

// POST /api/tests - Create a new test
export async function POST(request: NextRequest) {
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

    const body = await request.json();

    const testData = {
      ...body,
      createdBy: decoded.userId,
    };

    const test = await OnlineTest.create(testData);

    return NextResponse.json(
      {
        success: true,
        data: test,
        message: 'Test created successfully',
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error('Error creating test:', error);
    const message = error instanceof Error ? error.message : 'Failed to create test';
    const status = error instanceof Error && 'status' in error ? (error.status as number) : 500;
    return NextResponse.json(
      { success: false, message },
      { status }
    );
  }
}
