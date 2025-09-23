import React from 'react';
import styled from 'styled-components';
import type { Question } from '../api/interviews';

const Container = styled.div`
  background: white;
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: 2rem;
  box-shadow: ${props => props.theme.shadows.sm};
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1.5rem;
  flex-wrap: wrap;
  gap: 1rem;
`;

const QuestionNumber = styled.div`
  background: ${props => props.theme.colors.primary};
  color: white;
  padding: 0.5rem 1rem;
  border-radius: ${props => props.theme.borderRadius.md};
  font-weight: 600;
  font-size: 0.9rem;
`;

const TypeBadge = styled.div<{ type: Question['type'] }>`
  padding: 0.5rem 1rem;
  border-radius: ${props => props.theme.borderRadius.md};
  font-size: 0.8rem;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  
  ${props => {
    switch (props.type) {
      case 'technical':
        return `background: ${props.theme.colors.technicalBg}; color: ${props.theme.colors.technical};`;
      case 'behavioral':
        return `background: ${props.theme.colors.behavioralBg}; color: ${props.theme.colors.behavioral};`;
      case 'coding':
        return `background: ${props.theme.colors.codingBg}; color: ${props.theme.colors.coding};`;
      case 'system_design':
        return `background: ${props.theme.colors.systemDesignBg}; color: ${props.theme.colors.systemDesign};`;
      default:
        return `background: ${props.theme.colors.lightGray}; color: ${props.theme.colors.gray};`;
    }
  }}
`;

const DifficultyBadge = styled.div<{ difficulty: Question['difficulty'] }>`
  padding: 0.5rem 1rem;
  border-radius: ${props => props.theme.borderRadius.md};
  font-size: 0.8rem;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  
  ${props => {
    switch (props.difficulty) {
      case 'easy':
        return `background: ${props.theme.colors.easyBg}; color: ${props.theme.colors.easy};`;
      case 'medium':
        return `background: ${props.theme.colors.mediumBg}; color: ${props.theme.colors.medium};`;
      case 'hard':
        return `background: ${props.theme.colors.hardBg}; color: ${props.theme.colors.hard};`;
      default:
        return `background: ${props.theme.colors.lightGray}; color: ${props.theme.colors.gray};`;
    }
  }}
`;

const QuestionTitle = styled.h2`
  color: ${props => props.theme.colors.dark};
  margin: 0 0 1rem 0;
  font-size: 1.5rem;
  line-height: 1.3;
`;

const QuestionText = styled.div`
  color: ${props => props.theme.colors.dark};
  font-size: 1.1rem;
  line-height: 1.6;
  margin-bottom: 1.5rem;
  white-space: pre-wrap;
`;

const MetaInfo = styled.div`
  display: flex;
  gap: 1rem;
  margin-bottom: 1rem;
  flex-wrap: wrap;
`;

const MetaItem = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: ${props => props.theme.colors.gray};
  font-size: 0.9rem;
`;


const AnsweredIndicator = styled.div`
  background: ${props => props.theme.colors.easyBg};
  color: ${props => props.theme.colors.easy};
  padding: 0.75rem 1rem;
  border-radius: ${props => props.theme.borderRadius.md};
  text-align: center;
  font-weight: 500;
  margin-top: 1rem;
`;

interface QuestionDisplayProps {
  question: Question;
  questionNumber: number;
  isAnswered?: boolean;
}

const QuestionDisplay: React.FC<QuestionDisplayProps> = ({
  question,
  questionNumber,
  isAnswered = false,
}) => {
  return (
    <Container>
      <Header>
        <QuestionNumber>Question {questionNumber}</QuestionNumber>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <TypeBadge type={question.type}>
            {question.type.replace('_', ' ')}
          </TypeBadge>
          <DifficultyBadge difficulty={question.difficulty}>
            {question.difficulty}
          </DifficultyBadge>
        </div>
      </Header>

      <QuestionTitle>{question.title}</QuestionTitle>
      
      <QuestionText>{question.content}</QuestionText>

      <MetaInfo>
        <MetaItem>
          <span>📝</span>
          <span>Type: {question.type.replace('_', ' ')}</span>
        </MetaItem>
        <MetaItem>
          <span>⚡</span>
          <span>Difficulty: {question.difficulty}</span>
        </MetaItem>
        <MetaItem>
          <span>🔢</span>
          <span>Order: {question.order + 1}</span>
        </MetaItem>
      </MetaInfo>

      {isAnswered && (
        <AnsweredIndicator>
          ✅ This question has been answered
        </AnsweredIndicator>
      )}
    </Container>
  );
};

export default QuestionDisplay;