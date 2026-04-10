import mongoose, { Schema, Document } from 'mongoose';

export interface IQuestion extends Document {
  _id: mongoose.Types.ObjectId;
  testId: mongoose.Types.ObjectId;
  questionNumber: number;
  text: string;
  type: 'multiple-choice' | 'true-false' | 'short-answer';
  options: Array<{
    _id?: mongoose.Types.ObjectId;
    text: string;
    isCorrect: boolean;
  }>;
  correctAnswer?: string;
  explanation?: string;
  marks: number;
  createdAt: Date;
  updatedAt: Date;
}

const OptionSchema = new Schema({
  text: {
    type: String,
    required: true,
  },
  isCorrect: {
    type: Boolean,
    required: true,
  },
});

const QuestionSchema = new Schema<IQuestion>(
  {
    testId: {
      type: Schema.Types.ObjectId,
      ref: 'OnlineTest',
      required: true,
    },
    questionNumber: {
      type: Number,
      required: true,
    },
    text: {
      type: String,
      required: [true, 'Please provide question text'],
    },
    type: {
      type: String,
      enum: ['multiple-choice', 'true-false', 'short-answer'],
      default: 'multiple-choice',
    },
    options: [OptionSchema],
    correctAnswer: String,
    explanation: String,
    marks: {
      type: Number,
      default: 1,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

export const Question =
  mongoose.models.Question || mongoose.model<IQuestion>('Question', QuestionSchema);
