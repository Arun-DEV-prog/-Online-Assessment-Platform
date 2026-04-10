export interface OnlineTest {
  _id?: string; // MongoDB ObjectId
  id?: string; // Fallback for compatibility
  title: string;
  description?: string;
  duration: number; // in minutes
  totalQuestions: number;
  negativeMarking: number; // e.g., -0.25
  passingScore?: number; // percentage
  category?: 'management' | 'technical' | 'programming' | 'psychometric' | 'aptitude' | 'english';
  difficulty?: 'easy' | 'medium' | 'hard';
  isPublished?: boolean;
  createdBy?: string; // User ID
  createdAt?: Date | string;
  updatedAt?: Date | string;
  // Scheduling
  scheduledStartTime?: Date | string;
  scheduledEndTime?: Date | string;
  // For candidate-facing tests
  status?: 'available' | 'completed' | 'in-progress';
  score?: number;
  startedAt?: string;
  // For employer dashboard
  totalCandidates?: number;
  totalSlots?: number;
}

export interface Question {
  _id?: string;
  testId?: string;
  text?: string;
  questionText?: string;
  type: 'multiple-choice' | 'true-false' | 'short-answer';
  options: Array<{
    text: string;
    isCorrect: boolean;
  }>;
  correctAnswer?: string;
  explanation?: string;
  marks: number;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

export interface TestsResponse {
  tests: OnlineTest[];
  total: number;
  page: number;
  pageSize: number;
}
