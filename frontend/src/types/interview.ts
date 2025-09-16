// Re-export types from the API for convenience
export type {
  Interview,
  Question,
  Answer,
  CreateInterviewRequest,
  SubmitAnswerRequest,
  InterviewResults,
  SubmitAnswerResponse,
} from '../api/interviews';

// Additional types for UI components
export interface InterviewSettingsType {
  title: string;
  type: 'technical' | 'behavioral' | 'mixed';
  description?: string;
  totalQuestions: number;
  timeLimitMinutes: number;
  difficulty: 'easy' | 'medium' | 'hard';
  topics?: string[];
}

export interface InterviewProgress {
  currentQuestion: number;
  totalQuestions: number;
  timeLimit: number;
  isActive: boolean;
  timeRemaining?: number;
}

export interface InterviewSession {
  id: string;
  interviewId: number;
  status: 'pending' | 'in_progress' | 'completed' | 'paused';
  currentQuestionIndex: number;
  questions: import('../api/interviews').Question[];
  answers: import('../api/interviews').Answer[];
  startedAt?: Date;
  completedAt?: Date;
}