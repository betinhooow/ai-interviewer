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
        return `background: #e3f2fd; color: #1565c0;`;
      case 'behavioral':
        return `background: #f3e5f5; color: #7b1fa2;`;
      case 'coding':
        return `background: #e8f5e8; color: #2e7d32;`;
      case 'system_design':
        return `background: #fff3e0; color: #ef6c00;`;
      default:
        return `background: #f5f5f5; color: #666;`;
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
        return `background: #d4edda; color: #155724;`;
      case 'medium':
        return `background: #fff3cd; color: #856404;`;
      case 'hard':
        return `background: #f8d7da; color: #721c24;`;
      default:
        return `background: #f5f5f5; color: #666;`;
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
  background: #d4edda;
  color: #155724;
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