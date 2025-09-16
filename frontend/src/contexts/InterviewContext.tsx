import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { ReactNode } from 'react';
import { interviewsApi, type Interview, type Question, type Answer, type CreateInterviewRequest, type SubmitAnswerRequest } from '../api/interviews';

interface InterviewContextType {
  // Interview data
  interviews: Interview[];
  currentInterview: Interview | null;
  
  // Interview management
  createInterview: (data: CreateInterviewRequest) => Promise<Interview>;
  startInterview: (id: number) => Promise<void>;
  pauseInterview: (id: number) => Promise<void>;
  resumeInterview: (id: number) => Promise<void>;
  completeInterview: (id: number) => Promise<void>;
  deleteInterview: (id: number) => Promise<void>;
  
  // Answer management
  submitAnswer: (interviewId: number, questionId: number, answer: SubmitAnswerRequest) => Promise<{
    answer: Answer;
    nextQuestion?: Question;
    isComplete: boolean;
  }>;
  
  // Data fetching
  loadInterviews: () => Promise<void>;
  loadInterview: (id: number) => Promise<void>;
  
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

export const InterviewProvider: React.FC<InterviewProviderProps> = ({ children }) => {
  const [interviews, setInterviews] = useState<Interview[]>([]);
  const [currentInterview, setCurrentInterview] = useState<Interview | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadInterviews = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await interviewsApi.getAll();
      setInterviews(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load interviews');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadInterview = useCallback(async (id: number) => {
    try {
      setLoading(true);
      setError(null);
      const data = await interviewsApi.getById(id);
      setCurrentInterview(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load interview');
    } finally {
      setLoading(false);
    }
  }, []);

  const createInterview = useCallback(async (data: CreateInterviewRequest): Promise<Interview> => {
    try {
      setLoading(true);
      setError(null);
      const interview = await interviewsApi.create(data);
      setInterviews(prev => [interview, ...prev]);
      return interview;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create interview';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  const startInterview = useCallback(async (id: number) => {
    try {
      setLoading(true);
      setError(null);
      const interview = await interviewsApi.start(id);
      setCurrentInterview(interview);
      setInterviews(prev => prev.map(i => i.id === id ? interview : i));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start interview');
    } finally {
      setLoading(false);
    }
  }, []);

  const pauseInterview = useCallback(async (id: number) => {
    try {
      setLoading(true);
      setError(null);
      const interview = await interviewsApi.pause(id);
      setCurrentInterview(interview);
      setInterviews(prev => prev.map(i => i.id === id ? interview : i));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to pause interview');
    } finally {
      setLoading(false);
    }
  }, []);

  const resumeInterview = useCallback(async (id: number) => {
    try {
      setLoading(true);
      setError(null);
      const interview = await interviewsApi.resume(id);
      setCurrentInterview(interview);
      setInterviews(prev => prev.map(i => i.id === id ? interview : i));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to resume interview');
    } finally {
      setLoading(false);
    }
  }, []);

  const completeInterview = useCallback(async (id: number) => {
    try {
      setLoading(true);
      setError(null);
      const interview = await interviewsApi.complete(id);
      setCurrentInterview(interview);
      setInterviews(prev => prev.map(i => i.id === id ? interview : i));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to complete interview');
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteInterview = useCallback(async (id: number) => {
    try {
      setLoading(true);
      setError(null);
      await interviewsApi.delete(id);
      setInterviews(prev => prev.filter(i => i.id !== id));
      if (currentInterview?.id === id) {
        setCurrentInterview(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete interview');
    } finally {
      setLoading(false);
    }
  }, [currentInterview]);

  const submitAnswer = useCallback(async (
    interviewId: number,
    questionId: number,
    answer: SubmitAnswerRequest,
  ) => {
    try {
      setLoading(true);
      setError(null);
      const result = await interviewsApi.submitAnswer(interviewId, questionId, answer);
      
      // Update current interview with new question if provided
      if (result.nextQuestion) {
        setCurrentInterview(prev => {
          if (!prev) return prev;
          return {
            ...prev,
            questions: [...(prev.questions || []), result.nextQuestion!],
            currentQuestionIndex: prev.currentQuestionIndex + 1,
          };
        });
      } else if (result.isComplete) {
        // Interview is complete, update status
        setCurrentInterview(prev => {
          if (!prev) return prev;
          return {
            ...prev,
            status: 'completed',
            completedAt: new Date().toISOString(),
          };
        });
      }
      
      return result;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to submit answer';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, []);

  // Load interviews on mount
  useEffect(() => {
    loadInterviews();
  }, [loadInterviews]);

  const value: InterviewContextType = {
    interviews,
    currentInterview,
    createInterview,
    startInterview,
    pauseInterview,
    resumeInterview,
    completeInterview,
    deleteInterview,
    submitAnswer,
    loadInterviews,
    loadInterview,
    loading,
    error,
  };

  return (
    <InterviewContext.Provider value={value}>
      {children}
    </InterviewContext.Provider>
  );
};