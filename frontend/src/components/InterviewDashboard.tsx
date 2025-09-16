import React, { useState } from 'react';
import styled from 'styled-components';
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

const WelcomeCard = styled.div`
  background: white;
  padding: 2rem;
  border-radius: ${props => props.theme.borderRadius.lg};
  box-shadow: ${props => props.theme.shadows.md};
  margin-bottom: 2rem;
`;

const WelcomeTitle = styled.h2`
  color: ${props => props.theme.colors.dark};
  margin-bottom: 1rem;
`;

const WelcomeText = styled.p`
  color: ${props => props.theme.colors.gray};
  font-size: 1.1rem;
  line-height: 1.6;
`;

const FeaturesGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 2rem;
  margin-top: 2rem;
`;

const FeatureCard = styled.div`
  background: white;
  padding: 2rem;
  border-radius: ${props => props.theme.borderRadius.lg};
  box-shadow: ${props => props.theme.shadows.md};
  text-align: center;
  transition: transform 0.3s ease;

  &:hover {
    transform: translateY(-5px);
  }
`;

const FeatureIcon = styled.div`
  width: 60px;
  height: 60px;
  background: ${props => props.theme.colors.primary};
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 1rem;
  font-size: 1.5rem;
  color: white;
`;

const FeatureTitle = styled.h3`
  color: ${props => props.theme.colors.dark};
  margin-bottom: 1rem;
`;

const FeatureDescription = styled.p`
  color: ${props => props.theme.colors.gray};
  line-height: 1.6;
`;

const InterviewDashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const { isInterviewActive, startInterview } = useInterview();
  const [showSettings, setShowSettings] = useState(false);

  const handleStartInterview = (settings: any) => {
    startInterview(settings);
    setShowSettings(false);
  };

  if (isInterviewActive) {
    return <InterviewSession />;
  }

  if (showSettings) {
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
          <InterviewSettings
            onStart={handleStartInterview}
            onCancel={() => setShowSettings(false)}
          />
        </Main>
      </Container>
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
        <WelcomeCard>
          <WelcomeTitle>Welcome to AI Interviewer</WelcomeTitle>
          <WelcomeText>
            Get ready for your technical interview! Our AI-powered system will conduct
            a comprehensive interview to evaluate your skills and provide detailed feedback.
            Click on any feature below to get started.
          </WelcomeText>
        </WelcomeCard>

        <FeaturesGrid>
          <FeatureCard onClick={() => setShowSettings(true)}>
            <FeatureIcon>🎤</FeatureIcon>
            <FeatureTitle>Start Interview</FeatureTitle>
            <FeatureDescription>
              Begin a comprehensive interview with voice recognition, real-time transcription,
              and AI-powered evaluation. Configure your preferences and start when ready.
            </FeatureDescription>
          </FeatureCard>

          <FeatureCard>
            <FeatureIcon>💻</FeatureIcon>
            <FeatureTitle>Code Challenge</FeatureTitle>
            <FeatureDescription>
              Solve coding problems with our integrated code editor. Get instant feedback
              on your solutions and learn best practices.
            </FeatureDescription>
          </FeatureCard>

          <FeatureCard>
            <FeatureIcon>📊</FeatureIcon>
            <FeatureTitle>Performance Analytics</FeatureTitle>
            <FeatureDescription>
              View detailed analytics of your interview performance, including strengths,
              areas for improvement, and personalized recommendations.
            </FeatureDescription>
          </FeatureCard>

          <FeatureCard>
            <FeatureIcon>📝</FeatureIcon>
            <FeatureTitle>Practice Mode</FeatureTitle>
            <FeatureDescription>
              Practice with mock interviews tailored to your skill level and the position
              you're applying for. Build confidence before the real interview.
            </FeatureDescription>
          </FeatureCard>
        </FeaturesGrid>
      </Main>
    </Container>
  );
};

export default InterviewDashboard;
