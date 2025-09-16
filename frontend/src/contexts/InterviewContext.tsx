import React, { createContext, useContext, useState, useCallback } from 'react';
import type { ReactNode } from 'react';
import type { 
  InterviewSession, 
  Question, 
  Answer, 
  InterviewProgress, 
  InterviewSettings 
} from '../types/interview';

interface InterviewContextType {
  // Session state
  currentSession: InterviewSession | null;
  isInterviewActive: boolean;
  
  // Interview flow
  startInterview: (settings: InterviewSettings) => Promise<void>;
  pauseInterview: () => void;
  resumeInterview: () => void;
  endInterview: () => void;
  nextQuestion: () => void;
  previousQuestion: () => void;
  
  // Answer management
  submitAnswer: (answer: Omit<Answer, 'id' | 'timestamp'>) => void;
  updateAnswer: (answerId: string, updates: Partial<Answer>) => void;
  
  // Progress tracking
  progress: InterviewProgress | null;
  
  // Settings
  settings: InterviewSettings | null;
  updateSettings: (updates: Partial<InterviewSettings>) => void;
  
  // Loading states
  loading: boolean;
  error: string | null;
}

const InterviewContext = createContext<InterviewContextType | undefined>(undefined);

export const useInterview = () => {
  const context = useContext(InterviewContext);
  if (context === undefined) {
    throw new Error('useInterview must be used within an InterviewProvider');
  }
  return context;
};

interface InterviewProviderProps {
  children: ReactNode;
}

const defaultSettings: InterviewSettings = {
  enableVoiceRecognition: true,
  enableRealTimeTranscription: true,
  questionTimeLimit: 300, // 5 minutes
  allowRetry: true,
  allowPause: true,
  categories: ['technical', 'behavioral'],
  difficulty: ['easy', 'medium', 'hard'],
};

export const InterviewProvider: React.FC<InterviewProviderProps> = ({ children }) => {
  const [currentSession, setCurrentSession] = useState<InterviewSession | null>(null);
  const [settings, setSettings] = useState<InterviewSettings>(defaultSettings);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isInterviewActive = currentSession?.status === 'in_progress';

  const calculateProgress = useCallback((session: InterviewSession): InterviewProgress => {
    const now = new Date();
    const startTime = session.startTime ? new Date(session.startTime) : now;
    const timeElapsed = Math.floor((now.getTime() - startTime.getTime()) / 1000);
    
    return {
      currentQuestion: session.currentQuestionIndex + 1,
      totalQuestions: session.totalQuestions,
      completedQuestions: session.answers.length,
      timeElapsed,
      estimatedTimeRemaining: session.questions.length > 0 
        ? (session.questions.length - session.currentQuestionIndex) * (settings.questionTimeLimit || 300)
        : undefined,
    };
  }, [settings.questionTimeLimit]);

  const progress = currentSession ? calculateProgress(currentSession) : null;

  const startInterview = useCallback(async (interviewSettings: InterviewSettings) => {
    setLoading(true);
    setError(null);
    
    try {
      // Mock questions for now - in real app, fetch from API
      const mockQuestions: Question[] = [
        {
          id: '1',
          text: 'Tell me about yourself and your experience with React.',
          category: 'technical',
          difficulty: 'easy',
          expectedKeywords: ['react', 'javascript', 'frontend', 'experience'],
          timeLimit: 300,
        },
        {
          id: '2',
          text: 'How would you handle state management in a large React application?',
          category: 'technical',
          difficulty: 'medium',
          expectedKeywords: ['state', 'management', 'redux', 'context', 'hooks'],
          timeLimit: 300,
        },
        {
          id: '3',
          text: 'Describe a challenging project you worked on and how you overcame obstacles.',
          category: 'behavioral',
          difficulty: 'medium',
          expectedKeywords: ['challenge', 'project', 'problem', 'solution'],
          timeLimit: 300,
        },
      ];

      const newSession: InterviewSession = {
        id: `session_${Date.now()}`,
        userId: 1, // This would come from auth context
        status: 'in_progress',
        currentQuestionIndex: 0,
        totalQuestions: mockQuestions.length,
        startTime: new Date(),
        questions: mockQuestions,
        answers: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      setCurrentSession(newSession);
      setSettings(interviewSettings);
    } catch (err) {
      setError('Failed to start interview');
      console.error('Interview start error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const pauseInterview = useCallback(() => {
    if (currentSession) {
      setCurrentSession(prev => prev ? { ...prev, status: 'paused' } : null);
    }
  }, [currentSession]);

  const resumeInterview = useCallback(() => {
    if (currentSession) {
      setCurrentSession(prev => prev ? { ...prev, status: 'in_progress' } : null);
    }
  }, [currentSession]);

  const endInterview = useCallback(() => {
    if (currentSession) {
      setCurrentSession(prev => prev ? { 
        ...prev, 
        status: 'completed',
        endTime: new Date()
      } : null);
    }
  }, [currentSession]);

  const nextQuestion = useCallback(() => {
    if (currentSession && currentSession.currentQuestionIndex < currentSession.totalQuestions - 1) {
      setCurrentSession(prev => prev ? {
        ...prev,
        currentQuestionIndex: prev.currentQuestionIndex + 1,
        updatedAt: new Date(),
      } : null);
    }
  }, [currentSession]);

  const previousQuestion = useCallback(() => {
    if (currentSession && currentSession.currentQuestionIndex > 0) {
      setCurrentSession(prev => prev ? {
        ...prev,
        currentQuestionIndex: prev.currentQuestionIndex - 1,
        updatedAt: new Date(),
      } : null);
    }
  }, [currentSession]);

  const submitAnswer = useCallback((answerData: Omit<Answer, 'id' | 'timestamp'>) => {
    if (currentSession) {
      const newAnswer: Answer = {
        ...answerData,
        id: `answer_${Date.now()}`,
        timestamp: new Date(),
      };

      setCurrentSession(prev => prev ? {
        ...prev,
        answers: [...prev.answers, newAnswer],
        updatedAt: new Date(),
      } : null);
    }
  }, [currentSession]);

  const updateAnswer = useCallback((answerId: string, updates: Partial<Answer>) => {
    if (currentSession) {
      setCurrentSession(prev => prev ? {
        ...prev,
        answers: prev.answers.map(answer => 
          answer.id === answerId ? { ...answer, ...updates } : answer
        ),
        updatedAt: new Date(),
      } : null);
    }
  }, [currentSession]);

  const updateSettings = useCallback((updates: Partial<InterviewSettings>) => {
    setSettings(prev => ({ ...prev, ...updates }));
  }, []);

  const value: InterviewContextType = {
    currentSession,
    isInterviewActive,
    startInterview,
    pauseInterview,
    resumeInterview,
    endInterview,
    nextQuestion,
    previousQuestion,
    submitAnswer,
    updateAnswer,
    progress,
    settings,
    updateSettings,
    loading,
    error,
  };

  return (
    <InterviewContext.Provider value={value}>
      {children}
    </InterviewContext.Provider>
  );
};
