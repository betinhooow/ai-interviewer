export interface Question {
  id: string;
  text: string;
  category: 'technical' | 'behavioral' | 'system_design' | 'coding';
  difficulty: 'easy' | 'medium' | 'hard';
  expectedKeywords?: string[];
  timeLimit?: number; // in seconds
}

export interface Answer {
  id: string;
  questionId: string;
  transcript: string;
  audioUrl?: string;
  timestamp: Date;
  duration: number; // in seconds
  confidence?: number; // speech recognition confidence
}

export interface InterviewSession {
  id: string;
  userId: number;
  status: 'not_started' | 'in_progress' | 'paused' | 'completed' | 'cancelled';
  currentQuestionIndex: number;
  totalQuestions: number;
  startTime?: Date;
  endTime?: Date;
  questions: Question[];
  answers: Answer[];
  createdAt: Date;
  updatedAt: Date;
}

export interface InterviewProgress {
  currentQuestion: number;
  totalQuestions: number;
  completedQuestions: number;
  timeElapsed: number; // in seconds
  estimatedTimeRemaining?: number; // in seconds
}

export interface SpeechRecognitionResult {
  transcript: string;
  confidence: number;
  isFinal: boolean;
}

export interface InterviewSettings {
  enableVoiceRecognition: boolean;
  enableRealTimeTranscription: boolean;
  questionTimeLimit: number; // in seconds
  allowRetry: boolean;
  allowPause: boolean;
  categories: Question['category'][];
  difficulty: Question['difficulty'][];
}

