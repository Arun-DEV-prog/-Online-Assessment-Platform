import mongoose, { Schema, Document } from 'mongoose';

export interface IOnlineTest extends Document {
  _id: mongoose.Types.ObjectId;
  title: string;
  description?: string;
  duration: number; // in minutes
  totalQuestions: number;
  negativeMarking: number;
  passingScore: number; // percentage
  category?: string;
  difficulty: 'easy' | 'medium' | 'hard';
  createdBy: mongoose.Types.ObjectId; // Admin who created
  isPublished: boolean;
  scheduledStartTime?: Date; // When exam becomes available
  scheduledEndTime?: Date; // When exam expires
  createdAt: Date;
  updatedAt: Date;
}

const OnlineTestSchema = new Schema<IOnlineTest>(
  {
    title: {
      type: String,
      required: [true, 'Please provide test title'],
      trim: true,
      minlength: 5,
      maxlength: 200,
    },
    description: {
      type: String,
      maxlength: 1000,
    },
    duration: {
      type: Number,
      required: [true, 'Please provide test duration'],
      min: 5,
      max: 480, // 8 hours max
    },
    totalQuestions: {
      type: Number,
      required: [true, 'Please provide total questions'],
      min: 0,
      max: 500,
    },
    negativeMarking: {
      type: Number,
      default: -0.25,
    },
    passingScore: {
      type: Number,
      default: 40,
      min: 0,
      max: 100,
    },
    category: {
      type: String,
      enum: [
        'management',
        'technical',
        'programming',
        'psychometric',
        'aptitude',
        'english',
      ],
    },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      default: 'medium',
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    isPublished: {
      type: Boolean,
      default: false,
    },
    scheduledStartTime: {
      type: Date,
      default: null,
    },
    scheduledEndTime: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// Virtual to get questions for this test
OnlineTestSchema.virtual('questions', {
  ref: 'Question',
  localField: '_id',
  foreignField: 'testId',
  justOne: false,
});

export const OnlineTest =
  mongoose.models.OnlineTest ||
  mongoose.model<IOnlineTest>('OnlineTest', OnlineTestSchema);
