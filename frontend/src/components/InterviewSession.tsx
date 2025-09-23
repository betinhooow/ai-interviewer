import React, { useState, useEffect, useRef, useCallback } from 'react';
import styled from 'styled-components';
import { useInterview } from '../contexts/InterviewContext';
import { useNativeSpeechRecognition } from '../hooks/useNativeSpeechRecognition';
import QuestionDisplay from './QuestionDisplay';
import AudioControls from './AudioControls';
import InterviewProgress from './InterviewProgress';
import InterviewControls from './InterviewControls';
import type { Interview } from '../api/interviews';

const Container = styled.div`
  min-height: 100vh;
  background: ${props => props.theme.colors.light};
`;

const Header = styled.header`
  background: white;
  padding: 1rem 2rem;
  box-shadow: ${props => props.theme.shadows.sm};
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const BackButton = styled.button`
  background: ${props => props.theme.colors.light};
  color: ${props => props.theme.colors.dark};
  padding: 0.5rem 1rem;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    background: #f8f9fa;
  }
`;

const Title = styled.h1`
  color: ${props => props.theme.colors.primary};
  font-size: 1.5rem;
`;

const Main = styled.main`
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
`;

const SessionContainer = styled.div`
  display: grid;
  grid-template-columns: 1fr 400px;
  gap: 2rem;
  margin-bottom: 2rem;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const QuestionSection = styled.div`
  background: white;
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: 2rem;
  box-shadow: ${props => props.theme.shadows.sm};
`;

const AnswerSection = styled.div`
  background: white;
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: 2rem;
  box-shadow: ${props => props.theme.shadows.sm};
`;

const AnswerTextarea = styled.textarea`
  width: 100%;
  min-height: 200px;
  padding: 1rem;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  font-size: 1rem;
  line-height: 1.5;
  resize: vertical;
  font-family: inherit;

  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.primary};
    box-shadow: 0 0 0 3px ${props => props.theme.colors.primary}20;
  }
`;


const LoadingMessage = styled.div`
  text-align: center;
  padding: 2rem;
  color: ${props => props.theme.colors.textSecondary};
`;

const ErrorMessage = styled.div`
  background: #f8d7da;
  color: #721c24;
  padding: 1rem;
  border-radius: ${props => props.theme.borderRadius.md};
  margin-bottom: 1rem;
`;

const SuccessMessage = styled.div`
  background: #d4edda;
  color: #155724;
  padding: 1rem;
  border-radius: ${props => props.theme.borderRadius.md};
  margin-bottom: 1rem;
`;

const PendingMessage = styled.div`
  background: #fff3cd;
  color: #856404;
  padding: 1rem;
  border-radius: ${props => props.theme.borderRadius.md};
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const Spinner = styled.div`
  width: 16px;
  height: 16px;
  border: 2px solid #856404;
  border-top: 2px solid transparent;
  border-radius: 50%;
  animation: spin 1s linear infinite;

  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;

const CountdownContainer = styled.div`
  background: #e3f2fd;
  color: #1565c0;
  padding: 1rem;
  border-radius: ${props => props.theme.borderRadius.md};
  margin-bottom: 1rem;
  text-align: center;
  border: 2px solid #2196f3;
  animation: pulse 0.5s ease-in-out;
  
  @keyframes pulse {
    0% { transform: scale(1); }
    50% { transform: scale(1.02); }
    100% { transform: scale(1); }
  }
`;

const CountdownText = styled.div`
  font-size: 1.1rem;
  font-weight: 600;
  margin-bottom: 0.5rem;
`;

const CountdownNumber = styled.span`
  font-size: 2rem;
  font-weight: bold;
  color: #1976d2;
  margin: 0 0.5rem;
`;

const CancelButton = styled.button`
  background: #ff5722;
  color: white;
  padding: 0.5rem 1rem;
  border: none;
  border-radius: ${props => props.theme.borderRadius.sm};
  font-size: 0.9rem;
  cursor: pointer;
  transition: background 0.3s ease;
  margin-top: 0.5rem;

  &:hover {
    background: #d32f2f;
  }
`;

interface InterviewSessionProps {
  interview: Interview;
  onBack: () => void;
  onComplete: () => void;
}

const InterviewSession: React.FC<InterviewSessionProps> = ({
  interview,
  onBack,
  onComplete,
}) => {
  const { submitAnswerAsync, goToNextQuestion, error, pendingSubmissions } = useInterview();
  const {
    transcript,
    isListening,
    isSupported,
    startListening,
    stopListening,
    resetTranscript,
    error: speechError,
  } = useNativeSpeechRecognition();

  const [currentAnswer, setCurrentAnswer] = useState('');
  
  // Auto-advance state
  const [isAutoAdvancing, setIsAutoAdvancing] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [enableAutoAdvance, setEnableAutoAdvance] = useState(true);
  
  // Auto-recording state
  const [autoRecordingEnabled, setAutoRecordingEnabled] = useState(true);
  const [hasUserSpoken, setHasUserSpoken] = useState(false);
  
  const [submittedAnswers, setSubmittedAnswers] = useState<Set<number>>(new Set());
  const [lastSubmission, setLastSubmission] = useState<{
    questionId: number;
    answer: string;
    timestamp: Date;
  } | null>(null);
  
  // Refs for timers
  const silenceTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const countdownIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const lastTranscriptRef = useRef<string>('');
  const silenceDelayRef = useRef<number>(3000); // 3 seconds of silence before auto-advance
  const isStartingSpeechRef = useRef<boolean>(false); // Prevent multiple simultaneous starts
  const lastQuestionIdRef = useRef<number | undefined>(undefined); // Track question changes
  const isCountdownRunningRef = useRef<boolean>(false); // Prevent multiple countdowns
  const isStartingCountdownRef = useRef<boolean>(false); // Prevent multiple countdown starts
  const isSilenceTimeoutRunningRef = useRef<boolean>(false); // Prevent multiple silence timeouts

  const currentQuestion = interview.questions?.[interview.currentQuestionIndex];
  const isAnswerSubmitted = currentQuestion ? submittedAnswers.has(currentQuestion.id) : false;

  // Function for submitting answer in background (auto-submit only)
  const submitAnswerInBackground = useCallback((answerToSubmit: string) => {
    if (!currentQuestion) return;
    
    const submissionId = `auto-${Date.now()}-${Math.random()}`;
    console.log(`[${submissionId}] Auto-submitting answer for question:`, currentQuestion.id, 'Answer:', answerToSubmit);

    // Submit the answer in background (don't await)
    submitAnswerAsync(interview.id, currentQuestion.id, {
      transcript: answerToSubmit,
      duration: 0,
      confidence: 0.9,
    }).then(() => {
      console.log(`[${submissionId}] Answer submitted successfully in background`);
    }).catch((error) => {
      console.error(`[${submissionId}] Failed to submit answer in background:`, error);
    });
  }, [currentQuestion, submitAnswerAsync, interview.id]);

  // Auto-advance functions
  const handleAutoSubmitAndAdvance = useCallback(async () => {
    if (!currentQuestion || !currentAnswer.trim() || isAnswerSubmitted) {
      console.log('Auto-submit blocked:', { 
        currentQuestion: !!currentQuestion, 
        hasAnswer: !!currentAnswer.trim(), 
        isAnswerSubmitted 
      });
      return;
    }

    const answerToSubmit = currentAnswer.trim();

    // Mark as submitted immediately for UI feedback
    setSubmittedAnswers(prev => new Set([...prev, currentQuestion.id]));
    setLastSubmission({
      questionId: currentQuestion.id,
      answer: answerToSubmit,
      timestamp: new Date(),
    });

    // Clear the current answer and transcript immediately
    setCurrentAnswer('');
    resetTranscript();

    // Advance to next question immediately (don't wait for submission)
    try {
      console.log('Advancing to next question immediately...');
      await goToNextQuestion(interview.id);
      
      if (interview.currentQuestionIndex + 1 >= interview.totalQuestions) {
        setTimeout(() => {
          onComplete();
        }, 1000);
      }
    } catch (error) {
      console.error('Failed to go to next question:', error);
    }

    // Submit the answer in background
    submitAnswerInBackground(answerToSubmit);
  }, [currentQuestion, currentAnswer, isAnswerSubmitted, interview.id, interview.currentQuestionIndex, interview.totalQuestions, goToNextQuestion, onComplete, resetTranscript, submitAnswerInBackground]);

  const startCountdown = useCallback(() => {
    // Atomic check and set - prevent race conditions
    if (isCountdownRunningRef.current || isAutoAdvancing || isStartingCountdownRef.current) {
      console.log('Countdown already running or starting, skipping');
      return false;
    }
    
    isStartingCountdownRef.current = true;
    isCountdownRunningRef.current = true;
    setIsAutoAdvancing(true);
    setCountdown(3);
    
    console.log('Starting auto-advance countdown for question:', currentQuestion?.id);
    
    // Stop listening gracefully
    console.log('Stopping speech recognition for auto-advance');
    stopListening();
    
    // Start countdown
    countdownIntervalRef.current = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          if (countdownIntervalRef.current) {
            clearInterval(countdownIntervalRef.current);
          }
          setIsAutoAdvancing(false);
          isCountdownRunningRef.current = false;
          isStartingCountdownRef.current = false;
          console.log('Countdown finished, submitting and advancing');
          
          // Use setTimeout to avoid React state update during render
          setTimeout(() => {
            handleAutoSubmitAndAdvance();
          }, 0);
          
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    
    return true;
  }, [currentQuestion?.id, isAutoAdvancing, stopListening, handleAutoSubmitAndAdvance]);

  useEffect(() => {
    if (transcript) {
      const cleanTranscript = transcript.replace(/\s*\[interim\]\s*/g, '').trim();
      setCurrentAnswer(cleanTranscript);
      
      // Update last transcript for silence detection
      lastTranscriptRef.current = cleanTranscript;
      
      // Clear existing silence timeout
      if (silenceTimeoutRef.current) {
        clearTimeout(silenceTimeoutRef.current);
        silenceTimeoutRef.current = null;
      }
      isSilenceTimeoutRunningRef.current = false;
      
      // Only start auto-advance if:
      // 1. User has provided an answer (cleanTranscript.length > 0)
      // 2. Auto-advance is enabled
      // 3. Answer hasn't been submitted yet
      // 4. Not currently submitting
      // 5. We have a current question (to prevent stale submissions)
      // 6. The transcript belongs to the current question
      // 7. No silence timeout is already running
      if (cleanTranscript.length > 0 && 
          enableAutoAdvance && 
          !isAnswerSubmitted && 
          currentQuestion &&
          hasUserSpoken &&
          !isSilenceTimeoutRunningRef.current) {
        
        isSilenceTimeoutRunningRef.current = true;
        
        // Start silence detection timeout
        silenceTimeoutRef.current = setTimeout(() => {
          isSilenceTimeoutRunningRef.current = false;
          
          // Double-check conditions before auto-advancing
          if (cleanTranscript.length > 0 && 
              !isAnswerSubmitted && 
              currentQuestion &&
              hasUserSpoken) {
              
              // Use atomic countdown creation
              startCountdown();
            }
        }, silenceDelayRef.current);
      }
    }
  }, [transcript, enableAutoAdvance, isAnswerSubmitted, currentQuestion, hasUserSpoken, startCountdown]);

  const cancelAutoAdvance = useCallback(() => {
    setIsAutoAdvancing(false);
    setCountdown(0);
    isCountdownRunningRef.current = false;
    isStartingCountdownRef.current = false;
    isSilenceTimeoutRunningRef.current = false;
    
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
    
    if (silenceTimeoutRef.current) {
      clearTimeout(silenceTimeoutRef.current);
      silenceTimeoutRef.current = null;
    }
  }, []);

  const handleReset = useCallback(() => {
    console.log('Resetting answer and speech recognition');
    
    // Clear any pending auto-advance
    if (silenceTimeoutRef.current) {
      clearTimeout(silenceTimeoutRef.current);
      silenceTimeoutRef.current = null;
    }
    cancelAutoAdvance();
    
    // Stop listening gracefully if active
    if (isListening) {
      stopListening();
    }
    
    // Clear states
    setCurrentAnswer('');
    setHasUserSpoken(false);
    
    // Clear transcript
    resetTranscript();
    
    // Don't auto-restart here to prevent loops
    // The auto-start useEffect will handle restarting when appropriate
  }, [cancelAutoAdvance, isListening, stopListening, resetTranscript]);


  const isLastQuestion = interview.currentQuestionIndex >= (interview.totalQuestions - 1);
  const isInterviewComplete = interview.status === 'completed';

  useEffect(() => {
    if (transcript) {
      const cleanTranscript = transcript.replace(/\s*\[interim\]\s*$/, '');
      setCurrentAnswer(cleanTranscript);
    }
  }, [transcript]);

  // Cleanup effects
  useEffect(() => {
    return () => {
      if (silenceTimeoutRef.current) {
        clearTimeout(silenceTimeoutRef.current);
      }
      if (countdownIntervalRef.current) {
        clearInterval(countdownIntervalRef.current);
      }
    };
  }, []);

  // Reset auto-advance state when question changes
  useEffect(() => {
    const currentQuestionId = currentQuestion?.id;
    
    // Only reset if the question ID actually changed
    if (currentQuestionId !== undefined && currentQuestionId !== lastQuestionIdRef.current) {
      console.log('Question actually changed, resetting state', {
        from: lastQuestionIdRef.current,
        to: currentQuestionId
      });
      
      lastQuestionIdRef.current = currentQuestionId;
      
      cancelAutoAdvance();
      setEnableAutoAdvance(true);
      setHasUserSpoken(false);
      setCurrentAnswer('');
      isCountdownRunningRef.current = false; // Reset countdown ref
      
      // Clear any pending silence timeouts
      if (silenceTimeoutRef.current) {
        clearTimeout(silenceTimeoutRef.current);
        silenceTimeoutRef.current = null;
      }
      
      // Stop current listening if active
      if (isListening) {
        console.log('Stopping speech recognition for question change');
        stopListening();
      }
      
      // Clear transcript
      resetTranscript();
    }
  }, [currentQuestion?.id, cancelAutoAdvance, resetTranscript, isListening, stopListening]);

  // Auto-start speech recognition when question loads (simplified)
  useEffect(() => {
    const currentQuestionId = currentQuestion?.id;
    
    // Only auto-start for new questions
    if (autoRecordingEnabled && 
        !isAnswerSubmitted && 
        isSupported && 
        !isListening && 
        currentQuestion && 
        !isStartingSpeechRef.current &&
        currentQuestionId === lastQuestionIdRef.current) { // Only for the current question
      
      isStartingSpeechRef.current = true;
      
      // Start listening automatically when a new question loads
      const timer = setTimeout(() => {
        // Double-check conditions before starting
        if (!isListening && !isAnswerSubmitted && autoRecordingEnabled && currentQuestion) {
          console.log('Auto-starting speech recognition for question:', currentQuestion.id);
          startListening();
        }
        isStartingSpeechRef.current = false;
      }, 2000); // Increased delay to ensure clean state

      return () => {
        clearTimeout(timer);
        isStartingSpeechRef.current = false;
      };
    }
  }, [currentQuestion?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Track when user starts speaking
  useEffect(() => {
    if (transcript && transcript.trim().length > 0 && !hasUserSpoken) {
      setHasUserSpoken(true);
    }
  }, [transcript, hasUserSpoken]);


  const handleNextQuestion = async () => {
    console.log('Manual next question clicked');
    
    // Cancel any pending auto-advance
    cancelAutoAdvance();
    
    try {
      console.log('Going to next question...');
      await goToNextQuestion(interview.id);
      
      if (interview.currentQuestionIndex + 1 >= interview.totalQuestions) {
        setTimeout(() => {
          onComplete();
        }, 1000);
      }
    } catch (error) {
      console.error('Failed to go to next question:', error);
    }
  };


  if (isInterviewComplete) {
    return (
      <Container>
        <Header>
          <BackButton onClick={onBack}>← Back to Dashboard</BackButton>
          <Title>Interview Complete</Title>
        </Header>
        <Main>
          <SuccessMessage>
            🎉 Congratulations! You have completed the interview. 
            Your responses have been evaluated and saved.
          </SuccessMessage>
        </Main>
      </Container>
    );
  }

  return (
    <Container>
      <Header>
        <BackButton onClick={onBack}>← Back to Dashboard</BackButton>
        <Title>{interview.title}</Title>
      </Header>

      <Main>
        {error && <ErrorMessage>{error}</ErrorMessage>}
        
        {lastSubmission && (
          <SuccessMessage>
            ✅ Answer submitted successfully! 
            {lastSubmission.timestamp.toLocaleTimeString()}
          </SuccessMessage>
        )}

        {pendingSubmissions.size > 0 && (
          <PendingMessage>
            <Spinner />
            Submitting {pendingSubmissions.size} answer{pendingSubmissions.size > 1 ? 's' : ''} in background...
          </PendingMessage>
        )}

        {isAutoAdvancing && (
          <CountdownContainer>
            <CountdownText>
              💾 Saving answer and advancing to next question in...
            </CountdownText>
            <div>
              <CountdownNumber>{countdown}</CountdownNumber>
            </div>
            <CancelButton onClick={cancelAutoAdvance}>
              Cancel Auto-Advance
            </CancelButton>
          </CountdownContainer>
        )}

        <InterviewProgress
          currentQuestion={interview.currentQuestionIndex + 1}
          totalQuestions={interview.totalQuestions}
          timeLimit={interview.timeLimitMinutes}
          isActive={interview.status === 'in_progress'}
        />

        <SessionContainer>
          <QuestionSection>
            {currentQuestion ? (
              <QuestionDisplay
                question={currentQuestion}
                questionNumber={interview.currentQuestionIndex + 1}
                isAnswered={isAnswerSubmitted}
              />
            ) : (
              <LoadingMessage>Loading question...</LoadingMessage>
            )}
          </QuestionSection>

          <AnswerSection>
            <AudioControls
              isListening={isListening}
              isSupported={isSupported}
              onReset={handleReset}
              onStartListening={startListening}
              error={speechError}
              autoRecordingEnabled={autoRecordingEnabled}
            />

            <div style={{ marginTop: '2rem' }}>
              <h3 style={{ marginBottom: '1rem', color: '#333' }}>Your Answer:</h3>
              <AnswerTextarea
                value={currentAnswer}
                onChange={(e) => setCurrentAnswer(e.target.value)}
                placeholder="Your answer will appear here as you speak, or you can type directly..."
                disabled={isAnswerSubmitted}
              />
              
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', marginTop: '1rem' }}>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
                    <input
                      type="checkbox"
                      checked={autoRecordingEnabled}
                      onChange={(e) => setAutoRecordingEnabled(e.target.checked)}
                      style={{ margin: 0 }}
                    />
                    Auto-record speech
                  </label>
                  
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
                    <input
                      type="checkbox"
                      checked={enableAutoAdvance}
                      onChange={(e) => setEnableAutoAdvance(e.target.checked)}
                      style={{ margin: 0 }}
                    />
                    Auto-advance after 3s silence
                  </label>
                </div>
              </div>

              {isAnswerSubmitted && (
                <div style={{ 
                  marginTop: '1rem', 
                  padding: '1rem', 
                  background: '#d4edda', 
                  color: '#155724',
                  borderRadius: '8px',
                  textAlign: 'center'
                }}>
                  ✅ Answer submitted successfully!
                </div>
              )}
            </div>
          </AnswerSection>
        </SessionContainer>

        <InterviewControls
          onNext={handleNextQuestion}
          onEnd={() => onComplete()}
          canGoNext={!isLastQuestion}
          isLastQuestion={isLastQuestion}
          enableAutoAdvance={enableAutoAdvance}
        />
      </Main>
    </Container>
  );
};

export default InterviewSession;