import { NextRequest, NextResponse } from 'next/server';
import { connectDB } from '@/db/connect';
import { OnlineTest } from '@/models';
import { verifyToken, JWTPayload } from '@/lib/jwt';

// GET /api/tests/:id - Get a specific test
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();
    const { id } = await params;
    const testId = id;

    const test = await OnlineTest.findById(testId);

    if (!test) {
      return NextResponse.json(
        { success: false, message: 'Test not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        data: test,
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error('Error fetching test:', error);
    const message = error instanceof Error ? error.message : 'Failed to fetch test';
    return NextResponse.json(
      { success: false, message },
      { status: 500 }
    );
  }
}

// PUT /api/tests/:id - Update a test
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
    const testId = id;
    const body = await request.json();

    const test = await OnlineTest.findById(testId);

    if (!test) {
      return NextResponse.json(
        { success: false, message: 'Test not found' },
        { status: 404 }
      );
    }

    // Check authorization
    if (test.createdBy.toString() !== decoded.userId) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized - You can only edit your own tests' },
        { status: 403 }
      );
    }

    const updatedTest = await OnlineTest.findByIdAndUpdate(testId, body, {
      new: true,
      runValidators: true,
    });

    return NextResponse.json(
      {
        success: true,
        data: updatedTest,
        message: 'Test updated successfully',
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error('Error updating test:', error);
    const message = error instanceof Error ? error.message : 'Failed to update test';
    return NextResponse.json(
      { success: false, message },
      { status: 500 }
    );
  }
}

// DELETE /api/tests/:id - Delete a test
export async function DELETE(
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
    const testId = id;

    const test = await OnlineTest.findById(testId);

    if (!test) {
      return NextResponse.json(
        { success: false, message: 'Test not found' },
        { status: 404 }
      );
    }

    // Check authorization
    if (test.createdBy.toString() !== decoded.userId) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized - You can only delete your own tests' },
        { status: 403 }
      );
    }

    await OnlineTest.findByIdAndDelete(testId);

    return NextResponse.json(
      {
        success: true,
        message: 'Test deleted successfully',
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error('Error deleting test:', error);
    const message = error instanceof Error ? error.message : 'Failed to delete test';
    return NextResponse.json(
      { success: false, message },
      { status: 500 }
    );
  }
}
