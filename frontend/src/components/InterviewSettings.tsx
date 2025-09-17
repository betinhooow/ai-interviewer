import React, { useState } from 'react';
import styled from 'styled-components';
import type { InterviewSettingsType } from '../types/interview';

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
  max-width: 800px;
  margin: 0 auto;
`;

const Form = styled.form`
  background: white;
  border-radius: ${props => props.theme.borderRadius.lg};
  padding: 2rem;
  box-shadow: ${props => props.theme.shadows.sm};
`;

const FormGroup = styled.div`
  margin-bottom: 1.5rem;
`;

const Label = styled.label`
  display: block;
  margin-bottom: 0.5rem;
  color: ${props => props.theme.colors.dark};
  font-weight: 500;
`;

const Input = styled.input`
  width: 100%;
  padding: 0.75rem;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  font-size: 1rem;
  transition: border-color 0.3s ease;

  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.primary};
    box-shadow: 0 0 0 3px ${props => props.theme.colors.primary}20;
  }
`;

const Textarea = styled.textarea`
  width: 100%;
  padding: 0.75rem;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  font-size: 1rem;
  min-height: 100px;
  resize: vertical;
  transition: border-color 0.3s ease;

  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.primary};
    box-shadow: 0 0 0 3px ${props => props.theme.colors.primary}20;
  }
`;

const Select = styled.select`
  width: 100%;
  padding: 0.75rem;
  border: 1px solid ${props => props.theme.colors.border};
  border-radius: ${props => props.theme.borderRadius.md};
  font-size: 1rem;
  background: white;
  transition: border-color 0.3s ease;

  &:focus {
    outline: none;
    border-color: ${props => props.theme.colors.primary};
    box-shadow: 0 0 0 3px ${props => props.theme.colors.primary}20;
  }
`;


const ButtonGroup = styled.div`
  display: flex;
  gap: 1rem;
  justify-content: flex-end;
  margin-top: 2rem;
`;

const Button = styled.button<{ variant?: 'primary' | 'secondary' }>`
  padding: 1rem 2rem;
  border: none;
  border-radius: ${props => props.theme.borderRadius.md};
  font-size: 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;

  ${props => {
    switch (props.variant) {
      case 'primary':
        return `
          background: ${props.theme.colors.primary};
          color: white;
          &:hover { background: #0056b3; }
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

const defaultSettings: InterviewSettingsType = {
  title: 'Technical Interview',
  type: 'technical',
  description: '',
  totalQuestions: 5,
  timeLimitMinutes: 30,
  difficulty: 'medium',
  topics: [],
};

interface InterviewSettingsProps {
  onStart: (settings: InterviewSettingsType) => void;
  onBack: () => void;
}

const InterviewSettings: React.FC<InterviewSettingsProps> = ({
  onStart,
  onBack,
}) => {
  const [settings, setSettings] = useState<InterviewSettingsType>(defaultSettings);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onStart(settings);
  };

  const handleInputChange = (field: keyof InterviewSettingsType, value: unknown) => {
    setSettings(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  return (
    <Container>
      <Header>
        <BackButton onClick={onBack}>← Back to Dashboard</BackButton>
        <Title>Interview Settings</Title>
      </Header>

      <Main>
        <Form onSubmit={handleSubmit}>
          <FormGroup>
            <Label htmlFor="title">Interview Title</Label>
            <Input
              id="title"
              type="text"
              value={settings.title}
              onChange={(e) => handleInputChange('title', e.target.value)}
              required
            />
          </FormGroup>

          <FormGroup>
            <Label htmlFor="type">Interview Type</Label>
            <Select
              id="type"
              value={settings.type}
              onChange={(e) => handleInputChange('type', e.target.value)}
            >
              <option value="technical">Technical</option>
              <option value="behavioral">Behavioral</option>
              <option value="mixed">Mixed</option>
            </Select>
          </FormGroup>

          <FormGroup>
            <Label htmlFor="description">Description (Optional)</Label>
            <Textarea
              id="description"
              value={settings.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              placeholder="Describe what this interview will cover..."
            />
          </FormGroup>

          <FormGroup>
            <Label htmlFor="totalQuestions">Number of Questions</Label>
            <Input
              id="totalQuestions"
              type="number"
              min="1"
              max="20"
              value={settings.totalQuestions}
              onChange={(e) => handleInputChange('totalQuestions', parseInt(e.target.value))}
              required
            />
          </FormGroup>

          <FormGroup>
            <Label htmlFor="timeLimit">Time Limit (minutes)</Label>
            <Input
              id="timeLimit"
              type="number"
              min="5"
              max="120"
              value={settings.timeLimitMinutes}
              onChange={(e) => handleInputChange('timeLimitMinutes', parseInt(e.target.value))}
              required
            />
          </FormGroup>

          <FormGroup>
            <Label htmlFor="difficulty">Difficulty Level</Label>
            <Select
              id="difficulty"
              value={settings.difficulty}
              onChange={(e) => handleInputChange('difficulty', e.target.value)}
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </Select>
          </FormGroup>

          <ButtonGroup>
            <Button type="button" onClick={onBack}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Start Interview
            </Button>
          </ButtonGroup>
        </Form>
      </Main>
    </Container>
  );
};

export default InterviewSettings;