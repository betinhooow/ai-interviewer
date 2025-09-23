import React, { useState, useEffect, useRef, useCallback } from 'react';
import styled from 'styled-components';
import { useInterview } from '../contexts/InterviewContext';
import { useNativeSpeechRecognition } from '../hooks/useNativeSpeechRecognition';
import { useTextToSpeech } from '../hooks/useTextToSpeech';
import QuestionDisplay from './QuestionDisplay';
import AudioControls from './AudioControls';
import InterviewProgress from './InterviewProgress';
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
    background: ${props => props.theme.colors.lightGray};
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
  background: ${props => props.theme.colors.hardBg};
  color: ${props => props.theme.colors.hard};
  padding: 1rem;
  border-radius: ${props => props.theme.borderRadius.md};
  margin-bottom: 1rem;
`;

const SuccessMessage = styled.div`
  background: ${props => props.theme.colors.easyBg};
  color: ${props => props.theme.colors.easy};
  padding: 1rem;
  border-radius: ${props => props.theme.borderRadius.md};
  margin-bottom: 1rem;
`;

const PendingMessage = styled.div`
  background: ${props => props.theme.colors.mediumBg};
  color: ${props => props.theme.colors.medium};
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
  border: 2px solid ${props => props.theme.colors.medium};
  border-top: 2px solid transparent;
  border-radius: 50%;
  animation: spin 1s linear infinite;

  @keyframes spin {
    0% { transform: rotate(0deg); }
    100% { transform: rotate(360deg); }
  }
`;

const CountdownContainer = styled.div`
  background: ${props => props.theme.colors.technicalBg};
  color: ${props => props.theme.colors.technical};
  padding: 1rem;
  border-radius: ${props => props.theme.borderRadius.md};
  margin-bottom: 1rem;
  text-align: center;
  border: 2px solid ${props => props.theme.colors.technical};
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
  color: ${props => props.theme.colors.technical};
  margin: 0 0.5rem;
`;

const CancelButton = styled.button`
  background: ${props => props.theme.colors.danger};
  color: white;
  padding: 0.5rem 1rem;
  border: none;
  border-radius: ${props => props.theme.borderRadius.sm};
  font-size: 0.9rem;
  cursor: pointer;
  transition: background 0.3s ease;
  margin-top: 0.5rem;

  &:hover {
    background: ${props => props.theme.colors.primaryDark};
  }
`;


const ReadingStatus = styled.div`
  position: fixed;
  top: 20px;
  right: 20px;
  background: rgba(0, 123, 255, 0.9);
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 0.5rem;
  font-size: 0.9rem;
  z-index: 1000;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.2);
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
  const { submitAnswerInBackground, goToNextQuestion, error, pendingSubmissions } = useInterview();
  const {
    transcript,
    isListening,
    isSupported,
    startListening,
    stopListening,
    resetTranscript,
    error: speechError,
  } = useNativeSpeechRecognition();

  const {
    speak,
    isSupported: ttsSupported,
  } = useTextToSpeech();

  const [currentAnswer, setCurrentAnswer] = useState('');
  
  const [isAutoAdvancing, setIsAutoAdvancing] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [enableAutoAdvance, setEnableAutoAdvance] = useState(true);

  const [isReadingQuestion, setIsReadingQuestion] = useState(false);
  const [enableQuestionReading] = useState(true);
  
  const [autoRecordingEnabled] = useState(true);
  const [hasUserSpoken, setHasUserSpoken] = useState(false);
  
  const [isVerifyingAnswers, setIsVerifyingAnswers] = useState(false);
  
  const [submittedAnswers, setSubmittedAnswers] = useState<Set<number>>(new Set());
  const [lastSubmission, setLastSubmission] = useState<{
    questionId: number;
    answer: string;
    timestamp: Date;
  } | null>(null);
  
  const silenceTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const countdownIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const lastTranscriptRef = useRef<string>('');
  const silenceDelayRef = useRef<number>(3000);
  const lastQuestionIdRef = useRef<number | undefined>(undefined);
  const isCountdownRunningRef = useRef<boolean>(false);
  const isStartingCountdownRef = useRef<boolean>(false);
  const isSilenceTimeoutRunningRef = useRef<boolean>(false);
  const lastReadQuestionIdRef = useRef<number | undefined>(undefined);
  const startCountdownRef = useRef<(() => boolean) | null>(null);
  const transcriptDebounceRef = useRef<NodeJS.Timeout | null>(null);
  const isSubmittingRef = useRef<boolean>(false);
  

  const currentQuestion = interview.questions?.[interview.currentQuestionIndex];
  const isAnswerSubmitted = currentQuestion ? submittedAnswers.has(currentQuestion.id) : false;

  const submitAnswerInBackgroundLocal = useCallback((answerToSubmit: string) => {
    if (!currentQuestion) return;
    
    console.log('📡 Submitting answer in background for question:', currentQuestion.id);

    submitAnswerInBackground(interview.id, currentQuestion.id, {
      transcript: answerToSubmit,
      duration: 0,
      confidence: 0.9,
    }).then(() => {
      console.log('✅ Background submission successful for question:', currentQuestion.id);
    }).catch((error) => {
      console.error('❌ Background submission failed for question:', currentQuestion.id, error);
    });
  }, [currentQuestion, submitAnswerInBackground, interview.id]);

  const submitAnswerAndAwait = useCallback(async (answerToSubmit: string) => {
    if (!currentQuestion) return;
    
    console.log('📡 Submitting answer and awaiting completion for question:', currentQuestion.id);

    try {
      await submitAnswerInBackground(interview.id, currentQuestion.id, {
        transcript: answerToSubmit,
        duration: 0,
        confidence: 0.9,
      });
      console.log('✅ Awaited submission successful for question:', currentQuestion.id);
    } catch (error) {
      console.error('❌ Awaited submission failed for question:', currentQuestion.id, error);
      throw error;
    }
  }, [currentQuestion, submitAnswerInBackground, interview.id]);


  const readQuestionAndStartListening = useCallback(async () => {
    if (!currentQuestion || !enableQuestionReading || !ttsSupported) {
      console.log('🔇 Question reading skipped - TTS disabled or not supported');
      return;
    }

    if (lastReadQuestionIdRef.current === currentQuestion.id) {
      console.log('🔇 Question already read, skipping:', currentQuestion.id);
      return;
    }

    lastReadQuestionIdRef.current = currentQuestion.id;
    setIsReadingQuestion(true);
    console.log('🔊 Reading question:', currentQuestion.id, '-', currentQuestion.content.substring(0, 50) + '...');

    try {
      await speak(currentQuestion.content);
      await speak("Now, answer the question in 3... 2... 1...");
      
      setIsReadingQuestion(false);
      console.log('✅ Question reading finished, starting to listen');
      
      if (autoRecordingEnabled && isSupported && !isListening) {
        console.log('🎤 Starting speech recognition after question reading');
        startListening();
      } else {
        console.log('⚠️ Speech recognition not started:', { 
          autoRecordingEnabled, 
          isSupported, 
          isListening 
        });
      }

    } catch (error) {
      console.error('Failed to read question:', error);
      setIsReadingQuestion(false);
    }
  }, [currentQuestion, enableQuestionReading, ttsSupported, speak, autoRecordingEnabled, isSupported, isListening, startListening]);

  const handleAutoSubmitAndAdvance = useCallback(async () => {
    if (!currentQuestion || !currentAnswer.trim() || isAnswerSubmitted) {
      console.log('Auto-submit blocked:', { 
        currentQuestion: !!currentQuestion, 
        hasAnswer: !!currentAnswer.trim(), 
        isAnswerSubmitted 
      });
      return;
    }

    if (isSubmittingRef.current) {
      console.log('🚫 Submission already in progress, skipping duplicate');
      return;
    }

    isSubmittingRef.current = true;
    const answerToSubmit = currentAnswer.trim();
    console.log('📤 Starting auto-submit for question:', currentQuestion.id, 'Answer length:', answerToSubmit.length);

    setSubmittedAnswers(prev => new Set([...prev, currentQuestion.id]));
    setLastSubmission({
      questionId: currentQuestion.id,
      answer: answerToSubmit,
      timestamp: new Date(),
    });

    setCurrentAnswer('');
    resetTranscript();

    const isLastQuestion = interview.currentQuestionIndex + 1 >= interview.totalQuestions;
    
    if (isLastQuestion) {
      console.log('🏁 Last question answered, submitting and awaiting completion...');
      setIsVerifyingAnswers(true);
      
      try {
        await submitAnswerAndAwait(answerToSubmit);
        console.log('✅ Last question submitted successfully, completing interview');
        setIsVerifyingAnswers(false);
        onComplete();
      } catch (error) {
        console.error('❌ Failed to submit last question:', error);
        setIsVerifyingAnswers(false);
        onComplete();
      }
    } else {
      try {
        console.log('➡️ Advancing to next question immediately...');
        await goToNextQuestion(interview.id);
        submitAnswerInBackgroundLocal(answerToSubmit);
      } catch (error) {
        console.error('Failed to go to next question:', error);
      }
    }
    
    setTimeout(() => {
      isSubmittingRef.current = false;
      console.log('✅ Auto-submit completed for question:', currentQuestion.id);
    }, 100);
  }, [currentQuestion, currentAnswer, isAnswerSubmitted, interview.id, interview.currentQuestionIndex, interview.totalQuestions, goToNextQuestion, onComplete, resetTranscript, submitAnswerInBackgroundLocal, submitAnswerAndAwait]);

  const startCountdown = useCallback(() => {
    if (isCountdownRunningRef.current || isAutoAdvancing || isStartingCountdownRef.current) {
      console.log('⏸️ Countdown already running or starting, skipping question:', currentQuestion?.id);
      return false;
    }
    
    isStartingCountdownRef.current = true;
    isCountdownRunningRef.current = true;
    setIsAutoAdvancing(true);
    setCountdown(3);
    
    console.log('⏰ Starting auto-advance countdown (3s) for question:', currentQuestion?.id);
    
    console.log('🛑 Stopping speech recognition for auto-advance');
    stopListening();
    
    countdownIntervalRef.current = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          if (countdownIntervalRef.current) {
            clearInterval(countdownIntervalRef.current);
          }
          setIsAutoAdvancing(false);
          isCountdownRunningRef.current = false;
          isStartingCountdownRef.current = false;
          console.log('⏰ Countdown finished! Submitting and advancing question:', currentQuestion?.id);
          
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

  startCountdownRef.current = startCountdown;

  useEffect(() => {
    if (transcript) {
      const cleanTranscript = transcript.replace(/\s*\[interim\]\s*/g, '').trim();
      setCurrentAnswer(cleanTranscript);
      
      lastTranscriptRef.current = cleanTranscript;
      
      if (transcriptDebounceRef.current) {
        clearTimeout(transcriptDebounceRef.current);
      }
      
      transcriptDebounceRef.current = setTimeout(() => {
        if (silenceTimeoutRef.current) {
          clearTimeout(silenceTimeoutRef.current);
          silenceTimeoutRef.current = null;
        }
        isSilenceTimeoutRunningRef.current = false;
        
        if (cleanTranscript.length > 0 && 
            enableAutoAdvance && 
            !isAnswerSubmitted && 
            currentQuestion &&
            hasUserSpoken &&
            !isSilenceTimeoutRunningRef.current) {
          
          isSilenceTimeoutRunningRef.current = true;
          
          silenceTimeoutRef.current = setTimeout(() => {
            isSilenceTimeoutRunningRef.current = false;
            
            if (cleanTranscript.length > 0 && 
                !isAnswerSubmitted && 
                currentQuestion &&
                hasUserSpoken) {
                
                if (startCountdownRef.current) {
                  startCountdownRef.current();
                }
              }
          }, silenceDelayRef.current);
        }
      }, 100);
    }
  }, [transcript, enableAutoAdvance, isAnswerSubmitted, currentQuestion, hasUserSpoken]);

  const cancelAutoAdvance = useCallback(() => {
    setIsAutoAdvancing(false);
    setCountdown(0);
    isCountdownRunningRef.current = false;
    isStartingCountdownRef.current = false;
    isSilenceTimeoutRunningRef.current = false;
    isSubmittingRef.current = false;
    
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
    
    if (silenceTimeoutRef.current) {
      clearTimeout(silenceTimeoutRef.current);
      silenceTimeoutRef.current = null;
    }
    
    if (transcriptDebounceRef.current) {
      clearTimeout(transcriptDebounceRef.current);
      transcriptDebounceRef.current = null;
    }
  }, []);

  const handleReset = useCallback(() => {
    console.log('Resetting answer and speech recognition');
    
    if (silenceTimeoutRef.current) {
      clearTimeout(silenceTimeoutRef.current);
      silenceTimeoutRef.current = null;
    }
    cancelAutoAdvance();
    
    if (isListening) {
      stopListening();
    }
    
    setCurrentAnswer('');
    setHasUserSpoken(false);
    resetTranscript();
  }, [cancelAutoAdvance, isListening, stopListening, resetTranscript]);


  const isInterviewComplete = interview.status === 'completed';

  useEffect(() => {
    if (transcript) {
      const cleanTranscript = transcript.replace(/\s*\[interim\]\s*$/, '');
      setCurrentAnswer(cleanTranscript);
    }
  }, [transcript]);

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

  useEffect(() => {
    const currentQuestionId = currentQuestion?.id;
    
    if (currentQuestionId !== undefined && currentQuestionId !== lastQuestionIdRef.current) {
      console.log('🔄 Question changed:', lastQuestionIdRef.current, '→', currentQuestionId, '- Resetting state');
      console.log('📋 === NEW QUESTION FLOW STARTED ===');
      
      lastQuestionIdRef.current = currentQuestionId;
      
      cancelAutoAdvance();
      setEnableAutoAdvance(true);
      setHasUserSpoken(false);
      setCurrentAnswer('');
      isCountdownRunningRef.current = false;
      
      lastReadQuestionIdRef.current = undefined;
      isSubmittingRef.current = false;
      
      if (silenceTimeoutRef.current) {
        clearTimeout(silenceTimeoutRef.current);
        silenceTimeoutRef.current = null;
      }
      
      if (isListening) {
        console.log('🛑 Stopping speech recognition for question change');
        stopListening();
      }
      
      resetTranscript();
      
      setTimeout(() => {
        readQuestionAndStartListening();
      }, 500);
    }
  }, [currentQuestion?.id, cancelAutoAdvance, resetTranscript, isListening, stopListening, readQuestionAndStartListening]);


  useEffect(() => {
    if (transcript && transcript.trim().length > 0 && !hasUserSpoken) {
      setHasUserSpoken(true);
    }
  }, [transcript, hasUserSpoken]);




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

        {isVerifyingAnswers && (
          <PendingMessage>
            <Spinner />
            🔍 Verifying all answers are saved before completing interview...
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

        {/* Question reading status */}
        {isReadingQuestion && (
          <ReadingStatus>
            🔊 Reading question...
          </ReadingStatus>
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
              <h3 style={{ marginBottom: '1rem', color: 'var(--theme-colors-dark)' }}>Your Answer:</h3>
              <AnswerTextarea
                value={currentAnswer}
                onChange={(e) => setCurrentAnswer(e.target.value)}
                placeholder="Your answer will appear here as you speak, or you can type directly..."
                disabled={isAnswerSubmitted}
              />
              
            
              {isAnswerSubmitted && (
                <div style={{ 
                  marginTop: '1rem', 
                  padding: '1rem', 
                  background: 'var(--theme-colors-easyBg)', 
                  color: 'var(--theme-colors-easy)',
                  borderRadius: '8px',
                  textAlign: 'center'
                }}>
                  ✅ Answer submitted successfully!
                </div>
              )}
            </div>
          </AnswerSection>
        </SessionContainer>

      </Main>
    </Container>
  );
};

export default InterviewSession;