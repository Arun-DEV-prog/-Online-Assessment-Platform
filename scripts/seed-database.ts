import { connectDB } from '@/db/connect';
import { OnlineTest, Question, User } from '@/models';
import bcryptjs from 'bcryptjs';

async function seedDatabase() {
  try {
    await connectDB();
    console.log('✅ Connected to database');

    // Clear existing data (optional - comment out to keep existing data)
    // await OnlineTest.deleteMany({});
    // await Question.deleteMany({});
    // console.log('🗑️  Cleared existing tests and questions');

    // Check if tests already exist
    const existingTestCount = await OnlineTest.countDocuments({});
    if (existingTestCount > 0) {
      console.log(`⚠️  Found ${existingTestCount} existing tests. Skipping seed.`);
      return;
    }

    // Create an admin/employer user if not exists
    const adminUser = await User.findOne({ email: 'admin@example.com' });
    let adminId = adminUser?._id;

    if (!adminUser) {
      const hashedPassword = await bcryptjs.hash('Admin@123', 10);
      const newAdmin = await User.create({
        name: 'Admin User',
        email: 'admin@example.com',
        password: hashedPassword,
        role: 'employer',
        referenceId: 'ADMIN001',
        isActive: true,
      });
      adminId = newAdmin._id;
      console.log('✅ Created admin user: admin@example.com');
    }

    // Create sample tests
    const tests = [
      {
        title: 'Psychometric Test for Management Trainee Officer',
        description: 'Assessment of personality, aptitude and intelligence',
        duration: 30,
        totalQuestions: 30,
        negativeMarking: -0.25,
        passingScore: 40,
        category: 'psychometric',
        difficulty: 'medium' as const,
        createdBy: adminId,
        isPublished: true,
      },
      {
        title: 'Python Programming Fundamentals',
        description: 'Test your Python programming skills',
        duration: 45,
        totalQuestions: 25,
        negativeMarking: -0.5,
        passingScore: 50,
        category: 'programming',
        difficulty: 'medium' as const,
        createdBy: adminId,
        isPublished: true,
      },
      {
        title: 'General Aptitude Test',
        description: 'Reasoning, math and logical aptitude',
        duration: 60,
        totalQuestions: 40,
        negativeMarking: -0.25,
        passingScore: 45,
        category: 'aptitude',
        difficulty: 'hard' as const,
        createdBy: adminId,
        isPublished: true,
      },
    ];

    const createdTests = await OnlineTest.insertMany(tests);
    console.log(`✅ Created ${createdTests.length} tests`);

    // Create sample questions for each test
    for (let i = 0; i < createdTests.length; i++) {
      const test = createdTests[i];
      const questions = [];

      for (let j = 1; j <= test.totalQuestions; j++) {
        questions.push({
          testId: test._id,
          questionNumber: j,
          text: `Question ${j}: ${test.title.substring(0, 20)}... - What is your answer?`,
          type: j % 3 === 0 ? 'true-false' : 'multiple-choice',
          options:
            j % 3 === 0
              ? [
                  { text: 'True', isCorrect: true },
                  { text: 'False', isCorrect: false },
                ]
              : [
                  { text: `Option A for Q${j}`, isCorrect: false },
                  { text: `Option B for Q${j}`, isCorrect: true },
                  { text: `Option C for Q${j}`, isCorrect: false },
                  { text: `Option D for Q${j}`, isCorrect: false },
                ],
          correctAnswer: j % 3 === 0 ? 'True' : `Option B for Q${j}`,
          explanation: `This is the explanation for question ${j}`,
          marks: 1,
        });
      }

      await Question.insertMany(questions);
      console.log(`✅ Created ${questions.length} questions for test: ${test.title}`);
    }

    console.log('\n✨ Database seeding completed successfully!');
    console.log('\nYou can now:');
    console.log('1. Sign up as a candidate at http://localhost:3000/signup');
    console.log('2. Go to dashboard to see the published tests');
    console.log('3. Click "Start" to take any test');
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
}

seedDatabase();
