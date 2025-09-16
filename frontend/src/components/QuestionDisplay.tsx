import React from 'react';
import styled from 'styled-components';
import type { Question } from '../types/interview';

const Container = styled.div`
  background: #f8f9fa;
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: 2rem;
  margin-bottom: 2rem;
`;

const QuestionHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
`;

const QuestionNumber = styled.div`
  background: ${props => props.theme.colors.primary};
  color: white;
  padding: 0.5rem 1rem;
  border-radius: ${props => props.theme.borderRadius.md};
  font-weight: bold;
  font-size: 0.9rem;
`;

const CategoryBadge = styled.div<{ category: Question['category'] }>`
  background: ${props => {
    switch (props.category) {
      case 'technical': return props.theme.colors.info;
      case 'behavioral': return props.theme.colors.success;
      case 'system_design': return props.theme.colors.warning;
      case 'coding': return props.theme.colors.danger;
      default: return props.theme.colors.gray;
    }
  }};
  color: white;
  padding: 0.25rem 0.75rem;
  border-radius: ${props => props.theme.borderRadius.sm};
  font-size: 0.8rem;
  text-transform: capitalize;
`;

const DifficultyBadge = styled.div<{ difficulty: Question['difficulty'] }>`
  background: ${props => {
    switch (props.difficulty) {
      case 'easy': return props.theme.colors.success;
      case 'medium': return props.theme.colors.warning;
      case 'hard': return props.theme.colors.danger;
      default: return props.theme.colors.gray;
    }
  }};
  color: white;
  padding: 0.25rem 0.75rem;
  border-radius: ${props => props.theme.borderRadius.sm};
  font-size: 0.8rem;
  text-transform: capitalize;
`;

const QuestionText = styled.h2`
  color: ${props => props.theme.colors.dark};
  margin: 0 0 1rem 0;
  font-size: 1.5rem;
  line-height: 1.4;
`;

const QuestionMeta = styled.div`
  display: flex;
  gap: 1rem;
  align-items: center;
  margin-bottom: 1rem;
`;

const TimeLimit = styled.div`
  color: ${props => props.theme.colors.gray};
  font-size: 0.9rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const ExpectedKeywords = styled.div`
  margin-top: 1rem;
`;

const KeywordsTitle = styled.h4`
  color: ${props => props.theme.colors.gray};
  margin: 0 0 0.5rem 0;
  font-size: 0.9rem;
  font-weight: 500;
`;

const KeywordsList = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
`;

const KeywordTag = styled.span`
  background: ${props => props.theme.colors.lightGray};
  color: ${props => props.theme.colors.dark};
  padding: 0.25rem 0.5rem;
  border-radius: ${props => props.theme.borderRadius.sm};
  font-size: 0.8rem;
`;

interface QuestionDisplayProps {
  question: Question;
  questionNumber: number;
  totalQuestions: number;
}

const QuestionDisplay: React.FC<QuestionDisplayProps> = ({
  question,
  questionNumber,
  totalQuestions,
}) => {
  return (
    <Container>
      <QuestionHeader>
        <QuestionNumber>
          Question {questionNumber} of {totalQuestions}
        </QuestionNumber>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <CategoryBadge category={question.category}>
            {question.category.replace('_', ' ')}
          </CategoryBadge>
          <DifficultyBadge difficulty={question.difficulty}>
            {question.difficulty}
          </DifficultyBadge>
        </div>
      </QuestionHeader>

      <QuestionText>{question.text}</QuestionText>

      <QuestionMeta>
        {question.timeLimit && (
          <TimeLimit>
            ⏱️ Time limit: {Math.floor(question.timeLimit / 60)} minutes
          </TimeLimit>
        )}
      </QuestionMeta>

      {question.expectedKeywords && question.expectedKeywords.length > 0 && (
        <ExpectedKeywords>
          <KeywordsTitle>Keywords to consider:</KeywordsTitle>
          <KeywordsList>
            {question.expectedKeywords.map((keyword, index) => (
              <KeywordTag key={index}>{keyword}</KeywordTag>
            ))}
          </KeywordsList>
        </ExpectedKeywords>
      )}
    </Container>
  );
};

export default QuestionDisplay;

