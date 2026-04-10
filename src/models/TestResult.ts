import mongoose, { Schema, Document } from 'mongoose';

export interface ITestResult extends Document {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  testId: mongoose.Types.ObjectId;
  score: number;
  totalMarks: number;
  percentage: number;
  isPassed: boolean;
  status: 'completed' | 'in-progress' | 'abandoned';
  answers: Array<{
    questionId: mongoose.Types.ObjectId;
    selectedAnswer: string | string[];
    isCorrect: boolean;
    marksObtained: number;
  }>;
  startedAt: Date;
  completedAt?: Date;
  duration: number; // in seconds
  createdAt: Date;
  updatedAt: Date;
}

const AnswerSchema = new Schema({
  questionId: {
    type: Schema.Types.ObjectId,
    ref: 'Question',
    required: true,
  },
  selectedAnswer: mongoose.Schema.Types.Mixed,
  isCorrect: Boolean,
  marksObtained: {
    type: Number,
    default: 0,
  },
});

const TestResultSchema = new Schema<ITestResult>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    testId: {
      type: Schema.Types.ObjectId,
      ref: 'OnlineTest',
      required: true,
    },
    score: {
      type: Number,
      default: 0,
    },
    totalMarks: {
      type: Number,
      required: true,
    },
    percentage: {
      type: Number,
      default: 0,
    },
    isPassed: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ['completed', 'in-progress', 'abandoned'],
      default: 'in-progress',
    },
    answers: [AnswerSchema],
    startedAt: {
      type: Date,
      required: true,
    },
    completedAt: Date,
    duration: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

// Index for faster queries
TestResultSchema.index({ userId: 1, testId: 1 });
TestResultSchema.index({ userId: 1, createdAt: -1 });

export const TestResult =
  mongoose.models.TestResult ||
  mongoose.model<ITestResult>('TestResult', TestResultSchema);
