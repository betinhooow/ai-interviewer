import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { useParams, useNavigate } from 'react-router-dom';
import { getResults } from '../api/interviews';
import type { InterviewResults } from '../api/interviews';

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

const LoadingMessage = styled.div`
  text-align: center;
  padding: 2rem;
  color: ${props => props.theme.colors.gray};
`;

const ErrorMessage = styled.div`
  background: ${props => props.theme.colors.danger}20;
  color: ${props => props.theme.colors.danger};
  padding: 1rem;
  border-radius: ${props => props.theme.borderRadius.md};
  margin-bottom: 2rem;
`;

const ResultsContainer = styled.div`
  display: grid;
  gap: 2rem;
`;

const SummaryCard = styled.div`
  background: white;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: 2rem;
  box-shadow: ${props => props.theme.shadows.md};
`;

const SummaryTitle = styled.h2`
  color: ${props => props.theme.colors.dark};
  margin-bottom: 1.5rem;
  font-size: 1.5rem;
`;

const SummaryGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
`;

const SummaryItem = styled.div`
  text-align: center;
  padding: 1rem;
  background: ${props => props.theme.colors.light};
  border-radius: ${props => props.theme.borderRadius.md};
`;

const SummaryValue = styled.div`
  font-size: 2rem;
  font-weight: bold;
  color: ${props => props.theme.colors.primary};
  margin-bottom: 0.5rem;
`;

const SummaryLabel = styled.div`
  color: ${props => props.theme.colors.gray};
  font-size: 0.9rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const ScoreBar = styled.div`
  background: ${props => props.theme.colors.lightGray};
  border-radius: ${props => props.theme.borderRadius.md};
  height: 12px;
  margin: 1rem 0;
  overflow: hidden;
`;

const ScoreBarFill = styled.div<{ percentage: number }>`
  height: 100%;
  width: ${props => props.percentage}%;
  background: ${props => {
    if (props.percentage >= 80) return props.theme.colors.success;
    if (props.percentage >= 60) return props.theme.colors.warning;
    return props.theme.colors.danger;
  }};
  border-radius: ${props => props.theme.borderRadius.md};
  transition: width 0.5s ease-in-out;
`;

const FeedbackSection = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.5rem;
  margin-top: 2rem;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const FeedbackCard = styled.div`
  background: white;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: 1.5rem;
  box-shadow: ${props => props.theme.shadows.sm};
`;

const FeedbackTitle = styled.h3`
  color: ${props => props.theme.colors.dark};
  margin-bottom: 1rem;
  font-size: 1.2rem;
`;

const FeedbackList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
`;

const FeedbackItem = styled.li`
  padding: 0.5rem 0;
  border-bottom: 1px solid ${props => props.theme.colors.lightGray};
  
  &:last-child {
    border-bottom: none;
  }
  
  &::before {
    content: '•';
    color: ${props => props.theme.colors.primary};
    font-weight: bold;
    margin-right: 0.5rem;
  }
`;

const QuestionsSection = styled.div`
  background: white;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: 2rem;
  box-shadow: ${props => props.theme.shadows.md};
`;

const QuestionsTitle = styled.h2`
  color: ${props => props.theme.colors.dark};
  margin-bottom: 1.5rem;
  font-size: 1.5rem;
`;

const QuestionCard = styled.div`
  border: 1px solid ${props => props.theme.colors.lightGray};
  border-radius: ${props => props.theme.borderRadius.md};
  padding: 1.5rem;
  margin-bottom: 1.5rem;
  background: ${props => props.theme.colors.light};
`;

const QuestionHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
`;

const QuestionTitle = styled.h3`
  color: ${props => props.theme.colors.dark};
  margin: 0;
  font-size: 1.1rem;
`;

const QuestionScore = styled.div<{ score: number }>`
  background: ${props => {
    if (props.score >= 80) return props.theme.colors.success;
    if (props.score >= 60) return props.theme.colors.warning;
    return props.theme.colors.danger;
  }}20;
  color: ${props => {
    if (props.score >= 80) return props.theme.colors.success;
    if (props.score >= 60) return props.theme.colors.warning;
    return props.theme.colors.danger;
  }};
  padding: 0.3rem 0.8rem;
  border-radius: ${props => props.theme.borderRadius.sm};
  font-weight: bold;
  font-size: 0.9rem;
`;

const QuestionContent = styled.p`
  color: ${props => props.theme.colors.dark};
  margin-bottom: 1rem;
  line-height: 1.6;
`;

const AnswerSection = styled.div`
  background: white;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  padding: 1rem;
  margin-bottom: 1rem;
`;

const AnswerLabel = styled.h4`
  color: ${props => props.theme.colors.gray};
  margin: 0 0 0.5rem 0;
  font-size: 0.9rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const AnswerText = styled.p`
  color: ${props => props.theme.colors.dark};
  margin: 0;
  line-height: 1.6;
  font-style: italic;
`;

const EvaluationSection = styled.div`
  background: white;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  padding: 1rem;
`;

const EvaluationFeedback = styled.p`
  color: ${props => props.theme.colors.dark};
  margin: 0 0 1rem 0;
  line-height: 1.6;
`;

const EvaluationMetrics = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 1rem;
  margin-top: 1rem;
`;

const MetricItem = styled.div`
  text-align: center;
  padding: 0.5rem;
  background: ${props => props.theme.colors.light};
  border-radius: ${props => props.theme.borderRadius.sm};
`;

const MetricValue = styled.div`
  font-weight: bold;
  color: ${props => props.theme.colors.primary};
  font-size: 1.1rem;
`;

const MetricLabel = styled.div`
  color: ${props => props.theme.colors.gray};
  font-size: 0.8rem;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const InterviewResults: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [results, setResults] = useState<InterviewResults | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchResults = async () => {
      if (!id) return;
      
      try {
        setLoading(true);
        setError(null);
        const data = await getResults(parseInt(id));
        setResults(data);
      } catch (err: unknown) {
        const errorMessage = err instanceof Error && 'response' in err && 
          typeof err.response === 'object' && err.response !== null &&
          'data' in err.response && typeof err.response.data === 'object' && err.response.data !== null &&
          'message' in err.response.data && typeof err.response.data.message === 'string'
          ? err.response.data.message
          : 'Failed to load interview results';
        setError(errorMessage);
        console.error('Error fetching results:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [id]);

  const handleBack = () => {
    navigate('/interviews');
  };

  if (loading) {
    return (
      <Container>
        <Header>
          <BackButton onClick={handleBack}>← Back to Interviews</BackButton>
          <Title>Interview Results</Title>
          <div></div>
        </Header>
        <Main>
          <LoadingMessage>Loading interview results...</LoadingMessage>
        </Main>
      </Container>
    );
  }

  if (error) {
    return (
      <Container>
        <Header>
          <BackButton onClick={handleBack}>← Back to Interviews</BackButton>
          <Title>Interview Results</Title>
          <div></div>
        </Header>
        <Main>
          <ErrorMessage>{error}</ErrorMessage>
        </Main>
      </Container>
    );
  }

  if (!results) {
    return (
      <Container>
        <Header>
          <BackButton onClick={handleBack}>← Back to Interviews</BackButton>
          <Title>Interview Results</Title>
          <div></div>
        </Header>
        <Main>
          <ErrorMessage>No results found for this interview.</ErrorMessage>
        </Main>
      </Container>
    );
  }

  const { interview, summary } = results;

  return (
    <Container>
      <Header>
        <BackButton onClick={handleBack}>← Back to Interviews</BackButton>
        <Title>{interview.title} - Results</Title>
        <div></div>
      </Header>
      <Main>
        <ResultsContainer>
          {/* Summary Section */}
          <SummaryCard>
            <SummaryTitle>Interview Summary</SummaryTitle>
            {summary.answeredQuestions < summary.totalQuestions && (
              <div style={{ 
                background: '#fff3cd', 
                color: '#856404', 
                padding: '0.75rem 1rem', 
                borderRadius: '8px', 
                marginBottom: '1.5rem',
                border: '1px solid #ffeaa7'
              }}>
                <strong>Note:</strong> This interview was not completed. Only {summary.answeredQuestions} out of {summary.totalQuestions} questions were answered.
              </div>
            )}
            <SummaryGrid>
              <SummaryItem>
                <SummaryValue>{summary.answeredQuestions}</SummaryValue>
                <SummaryLabel>Questions Answered</SummaryLabel>
              </SummaryItem>
              <SummaryItem>
                <SummaryValue>{summary.totalQuestions}</SummaryValue>
                <SummaryLabel>Total Questions</SummaryLabel>
              </SummaryItem>
              <SummaryItem>
                <SummaryValue>{Math.round((summary.answeredQuestions / summary.totalQuestions) * 100)}%</SummaryValue>
                <SummaryLabel>Completion Rate</SummaryLabel>
              </SummaryItem>
              <SummaryItem>
                <SummaryValue>{summary.answeredQuestions > 0 ? summary.averageScore : 0}%</SummaryValue>
                <SummaryLabel>Average Score</SummaryLabel>
              </SummaryItem>
              <SummaryItem>
                <SummaryValue>{summary.totalTime}m</SummaryValue>
                <SummaryLabel>Total Time</SummaryLabel>
              </SummaryItem>
            </SummaryGrid>
            
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <span>Overall Performance</span>
                <span>{summary.answeredQuestions > 0 ? summary.averageScore : 0}%</span>
              </div>
              <ScoreBar>
                <ScoreBarFill percentage={summary.answeredQuestions > 0 ? summary.averageScore : 0} />
              </ScoreBar>
            </div>

            <FeedbackSection>
              <FeedbackCard>
                <FeedbackTitle>Strengths</FeedbackTitle>
                <FeedbackList>
                  {summary.strengths.length > 0 ? (
                    summary.strengths.map((strength, index) => (
                      <FeedbackItem key={index}>{strength}</FeedbackItem>
                    ))
                  ) : (
                    <FeedbackItem>No specific strengths identified</FeedbackItem>
                  )}
                </FeedbackList>
              </FeedbackCard>
              
              <FeedbackCard>
                <FeedbackTitle>Areas for Improvement</FeedbackTitle>
                <FeedbackList>
                  {summary.improvements.length > 0 ? (
                    summary.improvements.map((improvement, index) => (
                      <FeedbackItem key={index}>{improvement}</FeedbackItem>
                    ))
                  ) : (
                    <FeedbackItem>No specific improvements identified</FeedbackItem>
                  )}
                </FeedbackList>
              </FeedbackCard>
            </FeedbackSection>
          </SummaryCard>

          {/* Questions Section */}
          <QuestionsSection>
            <QuestionsTitle>Question-by-Question Analysis</QuestionsTitle>
            {(() => {
              const answeredQuestions = interview.questions
                ?.filter(question => question.answers && question.answers.length > 0) // Only show questions with answers
                ?.slice(0, summary.totalQuestions) || []; // Respect the totalQuestions limit
              
              if (answeredQuestions.length === 0) {
                return (
                  <div style={{ textAlign: 'center', padding: '2rem', color: '#6c757d' }}>
                    <p>No answered questions found for this interview.</p>
                  </div>
                );
              }
              
              return answeredQuestions.map((question, index) => {
                const answer = question.answers?.[0]; // Assuming one answer per question
                const evaluation = answer?.evaluation;
                
                return (
                  <QuestionCard key={question.id}>
                    <QuestionHeader>
                      <QuestionTitle>Question {index + 1}: {question.title}</QuestionTitle>
                      {evaluation && (
                        <QuestionScore score={evaluation.score}>
                          {evaluation.score}%
                        </QuestionScore>
                      )}
                    </QuestionHeader>
                    
                    <QuestionContent>{question.content}</QuestionContent>
                    
                    {answer && (
                      <AnswerSection>
                        <AnswerLabel>Your Answer</AnswerLabel>
                        <AnswerText>{answer.transcript}</AnswerText>
                      </AnswerSection>
                    )}
                    
                    {evaluation && (
                      <EvaluationSection>
                        <AnswerLabel>AI Evaluation</AnswerLabel>
                        <EvaluationFeedback>{evaluation.feedback}</EvaluationFeedback>
                        
                        <EvaluationMetrics>
                          <MetricItem>
                            <MetricValue>{evaluation.technicalAccuracy}%</MetricValue>
                            <MetricLabel>Technical</MetricLabel>
                          </MetricItem>
                          <MetricItem>
                            <MetricValue>{evaluation.communication}%</MetricValue>
                            <MetricLabel>Communication</MetricLabel>
                          </MetricItem>
                          <MetricItem>
                            <MetricValue>{evaluation.problemSolving}%</MetricValue>
                            <MetricLabel>Problem Solving</MetricLabel>
                          </MetricItem>
                        </EvaluationMetrics>
                      </EvaluationSection>
                    )}
                  </QuestionCard>
                );
              });
            })()}
          </QuestionsSection>
        </ResultsContainer>
      </Main>
    </Container>
  );
};

export default InterviewResults;
