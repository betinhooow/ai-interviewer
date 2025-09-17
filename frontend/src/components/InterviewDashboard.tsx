import React, { useState, useEffect } from 'react';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useInterview } from '../contexts/InterviewContext';
import InterviewSettings from './InterviewSettings';
import InterviewSession from './InterviewSession';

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

const Logo = styled.h1`
  color: ${props => props.theme.colors.primary};
  font-size: 1.5rem;
`;

const UserInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
`;

const UserName = styled.span`
  color: ${props => props.theme.colors.dark};
  font-weight: 500;
`;

const LogoutButton = styled.button`
  background: ${props => props.theme.colors.danger};
  color: white;
  padding: 0.5rem 1rem;
  border: none;
  border-radius: ${props => props.theme.borderRadius.md};
  cursor: pointer;
  transition: background-color 0.3s ease;

  &:hover {
    background: #c82333;
  }
`;

const Main = styled.main`
  padding: 2rem;
  max-width: 1200px;
  margin: 0 auto;
`;

const Section = styled.section`
  background: white;
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: 2rem;
  margin-bottom: 2rem;
  box-shadow: ${props => props.theme.shadows.sm};
`;

const SectionTitle = styled.h2`
  color: ${props => props.theme.colors.dark};
  margin-bottom: 1.5rem;
  font-size: 1.5rem;
`;

const InterviewList = styled.div`
  display: grid;
  gap: 1rem;
  margin-bottom: 2rem;
`;

const InterviewCard = styled.div`
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  padding: 1.5rem;
  transition: all 0.3s ease;
  cursor: pointer;

  &:hover {
    border-color: ${props => props.theme.colors.primary};
    box-shadow: ${props => props.theme.shadows.md};
  }
`;

const InterviewTitle = styled.h3`
  color: ${props => props.theme.colors.dark};
  margin-bottom: 0.5rem;
`;

const InterviewMeta = styled.div`
  display: flex;
  gap: 1rem;
  margin-bottom: 1rem;
  font-size: 0.9rem;
  color: ${props => props.theme.colors.textSecondary};
`;

const StatusBadge = styled.span<{ status: string }>`
  padding: 0.25rem 0.75rem;
  border-radius: ${props => props.theme.borderRadius.sm};
  font-size: 0.8rem;
  font-weight: 500;
  text-transform: uppercase;
  
  ${props => {
    switch (props.status) {
      case 'pending':
        return `background: #f8f9fa; color: #6c757d;`;
      case 'in_progress':
        return `background: #d4edda; color: #155724;`;
      case 'completed':
        return `background: #d1ecf1; color: #0c5460;`;
      case 'paused':
        return `background: #fff3cd; color: #856404;`;
      default:
        return `background: #f8f9fa; color: #6c757d;`;
    }
  }}
`;

const InterviewActions = styled.div`
  display: flex;
  gap: 0.5rem;
`;

const ActionButton = styled.button<{ variant?: 'primary' | 'secondary' | 'danger' }>`
  padding: 0.5rem 1rem;
  border: none;
  border-radius: ${props => props.theme.borderRadius.sm};
  cursor: pointer;
  font-size: 0.9rem;
  transition: all 0.3s ease;

  ${props => {
    switch (props.variant) {
      case 'primary':
        return `
          background: ${props.theme.colors.primary};
          color: white;
          &:hover { background: #0056b3; }
        `;
      case 'danger':
        return `
          background: ${props.theme.colors.danger};
          color: white;
          &:hover { background: #c82333; }
        `;
      default:
        return `
          background: ${props.theme.colors.light};
          color: ${props.theme.colors.dark};
          border: 1px solid ${props.theme.colors.border};
          &:hover { background: #f8f9fa; }
        `;
    }
  }}
`;

const CreateButton = styled.button`
  background: ${props => props.theme.colors.primary};
  color: white;
  padding: 1rem 2rem;
  border: none;
  border-radius: ${props => props.theme.borderRadius.md};
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.3s ease;
  margin-bottom: 2rem;

  &:hover {
    background: #0056b3;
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

const InterviewDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const {
    interviews,
    currentInterview,
    loading,
    error,
    createInterview,
    startInterview,
    pauseInterview,
    resumeInterview,
    deleteInterview,
    loadInterviews,
  } = useInterview();

  const [showSettings, setShowSettings] = useState(false);
  const [showSession, setShowSession] = useState(false);

  useEffect(() => {
    loadInterviews();
  }, [loadInterviews]);

  const handleCreateInterview = async (settings: any) => {
    try {
      const { difficulty, ...otherSettings } = settings;
      await createInterview({
        title: (settings.title as string) || 'Technical Interview',
        type: (settings.type as 'technical' | 'behavioral' | 'mixed') || 'technical',
        description: settings.description as string | undefined,
        totalQuestions: (settings.totalQuestions as number) || 5,
        timeLimitMinutes: (settings.timeLimitMinutes as number) || 30,
        difficulty: (difficulty as 'easy' | 'medium' | 'hard') || 'medium',
        settings: otherSettings,
      });
      setShowSettings(false);
      setShowSession(true);
    } catch (error) {
      console.error('Failed to create interview:', error);
    }
  };

  const handleStartInterview = async (id: number) => {
    try {
      await startInterview(id);
      setShowSession(true);
    } catch (error) {
      console.error('Failed to start interview:', error);
    }
  };

  const handlePauseInterview = async (id: number) => {
    try {
      await pauseInterview(id);
    } catch (error) {
      console.error('Failed to pause interview:', error);
    }
  };

  const handleResumeInterview = async (id: number) => {
    try {
      await resumeInterview(id);
    } catch (error) {
      console.error('Failed to resume interview:', error);
    }
  };


  const handleDeleteInterview = async (id: number) => {
    if (window.confirm('Are you sure you want to delete this interview?')) {
      try {
        await deleteInterview(id);
      } catch (error) {
        console.error('Failed to delete interview:', error);
      }
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'pending';
      case 'in_progress': return 'in_progress';
      case 'completed': return 'completed';
      case 'paused': return 'paused';
      default: return 'pending';
    }
  };

  if (showSession && currentInterview) {
    return (
      <InterviewSession
        interview={currentInterview}
        onBack={() => setShowSession(false)}
        onComplete={() => {
          setShowSession(false);
          loadInterviews().then(() => {
            if (currentInterview) {
              navigate(`/results/${currentInterview.id}`);
            }
          });
        }}
      />
    );
  }

  if (showSettings) {
    return (
      <InterviewSettings
        onStart={handleCreateInterview}
        onBack={() => setShowSettings(false)}
      />
    );
  }

  return (
    <Container>
      <Header>
        <Logo>AI Interviewer</Logo>
        <UserInfo>
          <UserName>Welcome, {user?.name}</UserName>
          <LogoutButton onClick={logout}>Logout</LogoutButton>
        </UserInfo>
      </Header>

      <Main>
        {error && <ErrorMessage>{error}</ErrorMessage>}

        <Section>
          <SectionTitle>Your Interviews</SectionTitle>
          <CreateButton onClick={() => setShowSettings(true)}>
            + Create New Interview
          </CreateButton>

          {loading ? (
            <LoadingMessage>Loading interviews...</LoadingMessage>
          ) : (
            <InterviewList>
              {interviews.map((interview) => (
                <InterviewCard 
                  key={interview.id}
                  onClick={() => {
                    if (interview.status === 'completed') {
                      navigate(`/results/${interview.id}`);
                    } else if (interview.status === 'in_progress' || interview.status === 'paused') {
                      setShowSession(true);
                    }
                  }}
                >
                  <InterviewTitle>{interview.title}</InterviewTitle>
                  <InterviewMeta>
                    <span>Type: {interview.type}</span>
                    <span>Questions: {interview.currentQuestionIndex}/{interview.totalQuestions}</span>
                    <span>Duration: {interview.timeLimitMinutes} min</span>
                    <StatusBadge status={getStatusColor(interview.status)}>
                      {interview.status.replace('_', ' ')}
                    </StatusBadge>
                  </InterviewMeta>
                  
                  <InterviewActions>
                    {interview.status === 'pending' && (
                      <ActionButton
                        variant="primary"
                        onClick={() => handleStartInterview(interview.id)}
                      >
                        Start
                      </ActionButton>
                    )}
                    
                    {interview.status === 'in_progress' && (
                      <>
                        <ActionButton
                          variant="secondary"
                          onClick={() => handlePauseInterview(interview.id)}
                        >
                          Pause
                        </ActionButton>
                        <ActionButton
                          variant="primary"
                          onClick={() => setShowSession(true)}
                        >
                          Continue
                        </ActionButton>
                      </>
                    )}
                    
                    {interview.status === 'paused' && (
                      <>
                        <ActionButton
                          variant="primary"
                          onClick={() => handleResumeInterview(interview.id)}
                        >
                          Resume
                        </ActionButton>
                        <ActionButton
                          variant="secondary"
                          onClick={() => setShowSession(true)}
                        >
                          View
                        </ActionButton>
                      </>
                    )}
                    
                    {interview.status === 'completed' && (
                      <ActionButton
                        variant="secondary"
                        onClick={() => navigate(`/results/${interview.id}`)}
                      >
                        View Results
                      </ActionButton>
                    )}
                    
                    <ActionButton
                      variant="danger"
                      onClick={() => handleDeleteInterview(interview.id)}
                    >
                      Delete
                    </ActionButton>
                  </InterviewActions>
                </InterviewCard>
              ))}
              
              {interviews.length === 0 && (
                <div style={{ textAlign: 'center', padding: '2rem', color: '#6c757d' }}>
                  No interviews yet. Create your first interview to get started!
                </div>
              )}
            </InterviewList>
          )}
        </Section>
      </Main>
    </Container>
  );
};

export default InterviewDashboard;