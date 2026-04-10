const mongoose = require("mongoose");
require("dotenv").config({ path: ".env.local" });

const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://localhost:27017/akij-resource";

const testSchema = new mongoose.Schema({
  title: String,
  totalQuestions: Number,
  isPublished: Boolean,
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

const OnlineTest = mongoose.model("OnlineTest", testSchema);
const Question = mongoose.model("Question", questionSchema);

async function populateMissingQuestions() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("✅ Connected to database\n");

    const tests = await OnlineTest.find({});
    let questionsAdded = 0;

    for (const test of tests) {
      const questionsCount = await Question.countDocuments({
        testId: test._id,
      });

      if (questionsCount === 0) {
        console.log(`📝 Creating questions for: "${test.title}"`);
        console.log(`   Total questions to create: ${test.totalQuestions}`);

        const questions = [];
        for (let j = 1; j <= (test.totalQuestions || 5); j++) {
          questions.push({
            testId: test._id,
            questionNumber: j,
            text: `Question ${j}: ${test.title}? What is the answer to this question?`,
            type: j % 3 === 0 ? "true-false" : "multiple-choice",
            options:
              j % 3 === 0
                ? [
                    { text: "True", isCorrect: true },
                    { text: "False", isCorrect: false },
                  ]
                : [
                    { text: `Option A for Q${j}`, isCorrect: false },
                    { text: `Option B for Q${j}`, isCorrect: true },
                    { text: `Option C for Q${j}`, isCorrect: false },
                    { text: `Option D for Q${j}`, isCorrect: false },
                  ],
            correctAnswer: j % 3 === 0 ? "True" : `Option B for Q${j}`,
            explanation: `This is an explanation for question ${j} in the test "${test.title}"`,
            marks: 1,
          });
        }

        const created = await Question.insertMany(questions);
        questionsAdded += created.length;
        console.log(`   ✅ Created ${created.length} questions\n`);
      }
    }

    console.log(`\n✨ Process complete!`);
    console.log(`   - Total questions added: ${questionsAdded}`);
    console.log(
      `\n🎉 All tests now have questions! Candidates can start taking tests.`,
    );

    await mongoose.disconnect();
  } catch (error) {
    console.error("❌ Error:", error.message);
    process.exit(1);
  }
}

populateMissingQuestions();
