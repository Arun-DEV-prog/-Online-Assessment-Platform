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
  text: String,
});

const OnlineTest = mongoose.model("OnlineTest", testSchema);
const Question = mongoose.model("Question", questionSchema);

async function checkDatabase() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("✅ Connected to database\n");

    const tests = await OnlineTest.find({}).limit(5);
    console.log(
      `📚 Tests in database: ${await OnlineTest.countDocuments({})} total\n`,
    );

    for (const test of tests) {
      const questionsCount = await Question.countDocuments({
        testId: test._id,
      });
      console.log(`📖 Test: "${test.title}"`);
      console.log(`   - Total Questions (field): ${test.totalQuestions}`);
      console.log(`   - Questions in DB: ${questionsCount}`);
      console.log(`   - Published: ${test.isPublished ? "✅ Yes" : "❌ No"}\n`);
    }

    await mongoose.disconnect();
  } catch (error) {
    console.error("❌ Error:", error.message);
    process.exit(1);
  }
}

checkDatabase();
