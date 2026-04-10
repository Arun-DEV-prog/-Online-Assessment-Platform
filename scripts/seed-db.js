const mongoose = require("mongoose");
const bcryptjs = require("bcryptjs");
require("dotenv").config({ path: ".env.local" });

// MongoDB connection
const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://localhost:27017/akij-resource";

// Define Schemas inline for this script
const userSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true },
  password: String,
  role: { type: String, enum: ["user", "employer", "admin"], default: "user" },
  referenceId: { type: String, unique: true },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

const testSchema = new mongoose.Schema({
  title: String,
  description: String,
  duration: Number,
  totalQuestions: Number,
  negativeMarking: Number,
  passingScore: Number,
  category: String,
  difficulty: String,
  createdBy: mongoose.Schema.Types.ObjectId,
  isPublished: Boolean,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

const questionSchema = new mongoose.Schema({
  testId: mongoose.Schema.Types.ObjectId,
  questionNumber: Number,
  text: String,
  type: String,
  options: [
    {
      text: String,
      isCorrect: Boolean,
    },
  ],
  correctAnswer: String,
  explanation: String,
  marks: Number,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

const User = mongoose.model("User", userSchema);
const OnlineTest = mongoose.model("OnlineTest", testSchema);
const Question = mongoose.model("Question", questionSchema);

async function seedDatabase() {
  try {
    // Connect to MongoDB
    await mongoose.connect(MONGODB_URI);
    console.log("✅ Connected to database:", MONGODB_URI);

    // Check if tests already exist
    const existingTestCount = await OnlineTest.countDocuments({});
    if (existingTestCount > 0) {
      console.log(`⚠️  Found ${existingTestCount} existing tests.`);

      // Check if all tests are published
      const unpublishedCount = await OnlineTest.countDocuments({
        isPublished: false,
      });
      if (unpublishedCount > 0) {
        console.log(`📢 Publishing ${unpublishedCount} unpublished tests...`);
        await OnlineTest.updateMany(
          { isPublished: false },
          { isPublished: true },
        );
        console.log(`✅ All tests are now published!`);
      }

      await mongoose.disconnect();
      return;
    }

    // Create an admin/employer user if not exists
    let adminUser = await User.findOne({ email: "admin@example.com" });
    let adminId = adminUser?._id;

    if (!adminUser) {
      const hashedPassword = await bcryptjs.hash("Admin@123", 10);
      const newAdmin = await User.create({
        name: "Admin User",
        email: "admin@example.com",
        password: hashedPassword,
        role: "employer",
        referenceId: "ADMIN001",
        isActive: true,
      });
      adminId = newAdmin._id;
      console.log("✅ Created admin user: admin@example.com / Admin@123");
    } else {
      console.log("✅ Admin user already exists");
    }

    // Create sample tests
    const tests = [
      {
        title: "Psychometric Test for Management Trainee Officer",
        description: "Assessment of personality, aptitude and intelligence",
        duration: 30,
        totalQuestions: 10, // Reduced for demo
        negativeMarking: -0.25,
        passingScore: 40,
        category: "psychometric",
        difficulty: "medium",
        createdBy: adminId,
        isPublished: true,
      },
      {
        title: "Python Programming Fundamentals",
        description: "Test your Python programming skills",
        duration: 45,
        totalQuestions: 10,
        negativeMarking: -0.5,
        passingScore: 50,
        category: "programming",
        difficulty: "medium",
        createdBy: adminId,
        isPublished: true,
      },
      {
        title: "General Aptitude Test",
        description: "Reasoning, math and logical aptitude",
        duration: 60,
        totalQuestions: 15,
        negativeMarking: -0.25,
        passingScore: 45,
        category: "aptitude",
        difficulty: "hard",
        createdBy: adminId,
        isPublished: true,
      },
      {
        title: "English Language Assessment",
        description: "Grammar, vocabulary and comprehension",
        duration: 40,
        totalQuestions: 20,
        negativeMarking: -0.25,
        passingScore: 50,
        category: "english",
        difficulty: "medium",
        createdBy: adminId,
        isPublished: true,
      },
    ];

    const createdTests = await OnlineTest.insertMany(tests);
    console.log(`✅ Created ${createdTests.length} tests`);

    // Create sample questions for each test
    let totalQuestionsCreated = 0;
    for (let i = 0; i < createdTests.length; i++) {
      const test = createdTests[i];
      const questions = [];

      for (let j = 1; j <= test.totalQuestions; j++) {
        questions.push({
          testId: test._id,
          questionNumber: j,
          text: `Question ${j}: Sample question from ${test.title.substring(0, 20)}... What is the correct answer?`,
          type: j % 3 === 0 ? "true-false" : "multiple-choice",
          options:
            j % 3 === 0
              ? [
                  { text: "True", isCorrect: true },
                  { text: "False", isCorrect: false },
                ]
              : [
                  { text: `Option A`, isCorrect: false },
                  { text: `Option B`, isCorrect: true },
                  { text: `Option C`, isCorrect: false },
                  { text: `Option D`, isCorrect: false },
                ],
          correctAnswer: j % 3 === 0 ? "True" : "Option B",
          explanation: `This is the explanation for question ${j} in ${test.title}`,
          marks: 1,
        });
      }

      await Question.insertMany(questions);
      totalQuestionsCreated += questions.length;
      console.log(
        `✅ Created ${questions.length} questions for test: ${test.title}`,
      );
    }

    console.log("\n✨ Database seeding completed successfully!");
    console.log(`\n📊 Summary:`);
    console.log(`   - ${createdTests.length} tests created`);
    console.log(`   - ${totalQuestionsCreated} questions created`);
    console.log("\n🚀 Next steps:");
    console.log("1. Run: npm run dev");
    console.log("2. Visit: http://localhost:3000/signup");
    console.log("3. Sign up as a candidate");
    console.log("4. Go to dashboard to see published tests");
    console.log('5. Click "Start" to take a test');

    await mongoose.disconnect();
  } catch (error) {
    console.error("❌ Error seeding database:", error);
    process.exit(1);
  }
}

seedDatabase();
