import { connectDB } from '@/db/connect';
import { OnlineTest } from '@/models';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get('q') || '';
    const page = parseInt(searchParams.get('page') || '1');
    const pageSize = parseInt(searchParams.get('pageSize') || '8');
    const skip = (page - 1) * pageSize;

    // Search tests by title or description
    const searchRegex = new RegExp(query, 'i');
    const tests = await OnlineTest.find({
      isPublished: true,
      $or: [
        { title: searchRegex },
        { description: searchRegex },
        { category: searchRegex },
      ],
    })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(pageSize);

    const total = await OnlineTest.countDocuments({
      isPublished: true,
      $or: [
        { title: searchRegex },
        { description: searchRegex },
        { category: searchRegex },
      ],
    });

    // Format response
    const formattedTests = tests.map((test) => ({
      id: test._id.toString(),
      title: test.title,
      description: test.description,
      duration: test.duration,
      totalQuestions: test.totalQuestions,
      negativeMarking: test.negativeMarking,
      category: test.category,
      difficulty: test.difficulty,
      status: 'available',
    }));

    return NextResponse.json(
      {
        success: true,
        data: {
          tests: formattedTests,
          total,
          page,
          pageSize,
          totalPages: Math.ceil(total / pageSize),
        },
        message: 'Search completed',
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('Search tests error:', error);
    return NextResponse.json(
      {
        success: false,
        message: error.message || 'Search failed',
      },
      { status: 500 }
    );
  }
}
