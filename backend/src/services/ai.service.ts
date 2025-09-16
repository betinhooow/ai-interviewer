import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import OpenAI from 'openai';

export interface EvaluationResult {
  score: number; // 0-100
  feedback: string;
  strengths: string[];
  improvements: string[];
  technicalAccuracy: number;
  communication: number;
  problemSolving: number;
}

type QuestionType = 'technical' | 'behavioral' | 'coding' | 'system_design';
type Difficulty = 'easy' | 'medium' | 'hard';

export interface FollowUpQuestion {
  title: string;
  content: string;
  type: QuestionType;
  difficulty: Difficulty;
}

const model = 'gpt-5-nano';

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private openai: OpenAI;

  constructor(private configService: ConfigService) {
    this.openai = new OpenAI({
      apiKey: this.configService.get('OPENAI_API_KEY'),
    });
  }

  async evaluateAnswer(
    question: string,
    answer: string,
    questionType: string,
    difficulty: string,
  ): Promise<EvaluationResult> {
    try {
      const prompt = this.buildEvaluationPrompt(
        question,
        answer,
        questionType,
        difficulty,
      );

      const response = await this.openai.chat.completions.create({
        model,
        messages: [
          {
            role: 'system',
            content:
              "You are an expert technical interviewer. Evaluate the candidate's answer and provide detailed feedback.",
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 1,
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new Error('No response from OpenAI');
      }

      return this.parseEvaluationResponse(content);
    } catch (error) {
      this.logger.error('Error evaluating answer:', error);
      throw new Error('Failed to evaluate answer');
    }
  }

  async generateFollowUpQuestion(
    originalQuestion: string,
    answer: string,
    evaluation: EvaluationResult,
    questionType: string,
    difficulty: string,
  ): Promise<FollowUpQuestion> {
    try {
      const prompt = this.buildFollowUpPrompt(
        originalQuestion,
        answer,
        evaluation,
        questionType,
        difficulty,
      );

      const response = await this.openai.chat.completions.create({
        model,
        messages: [
          {
            role: 'system',
            content:
              "You are an expert technical interviewer. Generate a relevant follow-up question based on the candidate's previous answer.",
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 1,
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new Error('No response from OpenAI');
      }

      return this.parseFollowUpResponse(content);
    } catch (error) {
      this.logger.error('Error generating follow-up question:', error);
      throw new Error('Failed to generate follow-up question');
    }
  }

  async generateInitialQuestions(
    interviewType: string,
    difficulty: string,
    count: number = 5,
  ): Promise<FollowUpQuestion[]> {
    try {
      const prompt = this.buildInitialQuestionsPrompt(
        interviewType,
        difficulty,
        count,
      );

      const response = await this.openai.chat.completions.create({
        model,
        messages: [
          {
            role: 'system',
            content:
              'You are an expert technical interviewer. Generate high-quality interview questions.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 1,
      });

      const content = response.choices[0]?.message?.content;
      if (!content) {
        throw new Error('No response from OpenAI');
      }

      return this.parseInitialQuestionsResponse(content);
    } catch (error) {
      this.logger.error('Error generating initial questions:', error);
      throw new Error('Failed to generate initial questions');
    }
  }

  private buildEvaluationPrompt(
    question: string,
    answer: string,
    questionType: string,
    difficulty: string,
  ): string {
    return `
Evaluate this technical interview answer:

Question: "${question}"
Question Type: ${questionType}
Difficulty: ${difficulty}
Candidate Answer: "${answer}"

Provide a detailed evaluation in the following JSON format:
{
  "score": 85,
  "feedback": "Good understanding of the concept, but could be more specific about implementation details.",
  "strengths": ["Clear explanation", "Good problem-solving approach"],
  "improvements": ["Provide more code examples", "Explain edge cases"],
  "technicalAccuracy": 80,
  "communication": 90,
  "problemSolving": 85
}

Score should be 0-100. Technical accuracy, communication, and problem solving should also be 0-100.
Provide 2-3 specific strengths and 2-3 specific areas for improvement.
    `.trim();
  }

  private buildFollowUpPrompt(
    originalQuestion: string,
    answer: string,
    evaluation: EvaluationResult,
    questionType: string,
    difficulty: string,
  ): string {
    return `
Based on this interview interaction, generate a relevant follow-up question:

Original Question: "${originalQuestion}"
Question Type: ${questionType}
Difficulty: ${difficulty}
Candidate Answer: "${answer}"
Evaluation Score: ${evaluation.score}/100
Strengths: ${evaluation.strengths.join(', ')}
Areas for Improvement: ${evaluation.improvements.join(', ')}

Generate a follow-up question that:
1. Builds on their answer
2. Tests deeper understanding
3. Is appropriate for ${difficulty} difficulty
4. Is relevant to ${questionType} topics

Respond in JSON format:
{
  "title": "Question title",
  "content": "Detailed question content",
  "type": "${questionType}",
  "difficulty": "${difficulty}"
}
    `.trim();
  }

  private buildInitialQuestionsPrompt(
    interviewType: string,
    difficulty: string,
    count: number,
  ): string {
    return `
Generate ${count} high-quality ${interviewType} interview questions for ${difficulty} difficulty level.

Each question should be:
- Technically accurate and relevant
- Appropriate for the difficulty level
- Clear and well-structured
- Test practical knowledge and problem-solving

Respond in JSON format as an array:
[
  {
    "title": "Question title",
    "content": "Detailed question content",
    "type": "${interviewType}",
    "difficulty": "${difficulty}"
  },
  ...
]
    `.trim();
  }

  private parseEvaluationResponse(content: string): EvaluationResult {
    try {
      // Extract JSON from the response
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No JSON found in response');
      }

      const parsed = JSON.parse(jsonMatch[0]) as {
        score?: number;
        feedback?: string;
        strengths?: string[];
        improvements?: string[];
        technicalAccuracy?: number;
        communication?: number;
        problemSolving?: number;
      };

      return {
        score: Math.max(0, Math.min(100, parsed.score || 0)),
        feedback: parsed.feedback || 'No feedback provided',
        strengths: Array.isArray(parsed.strengths) ? parsed.strengths : [],
        improvements: Array.isArray(parsed.improvements)
          ? parsed.improvements
          : [],
        technicalAccuracy: Math.max(
          0,
          Math.min(100, parsed.technicalAccuracy || 0),
        ),
        communication: Math.max(0, Math.min(100, parsed.communication || 0)),
        problemSolving: Math.max(0, Math.min(100, parsed.problemSolving || 0)),
      };
    } catch (error) {
      this.logger.error('Error parsing evaluation response:', error);
      // Return default evaluation if parsing fails
      return {
        score: 50,
        feedback: 'Unable to evaluate answer automatically',
        strengths: [],
        improvements: ['Provide more detailed explanation'],
        technicalAccuracy: 50,
        communication: 50,
        problemSolving: 50,
      };
    }
  }

  private parseFollowUpResponse(content: string): FollowUpQuestion {
    try {
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No JSON found in response');
      }

      const parsed = JSON.parse(jsonMatch[0]) as {
        title?: string;
        content?: string;
        type?: QuestionType;
        difficulty?: Difficulty;
      };

      return {
        title: parsed.title || 'Follow-up Question',
        content: parsed.content || 'No content provided',
        type: parsed.type || 'technical',
        difficulty: parsed.difficulty || 'medium',
      };
    } catch (error) {
      this.logger.error('Error parsing follow-up response:', error);
      return {
        title: 'Follow-up Question',
        content: 'Could you elaborate on your previous answer?',
        type: 'technical',
        difficulty: 'medium',
      };
    }
  }

  private parseInitialQuestionsResponse(content: string): FollowUpQuestion[] {
    try {
      const jsonMatch = content.match(/\[[\s\S]*\]/);
      if (!jsonMatch) {
        throw new Error('No JSON array found in response');
      }

      const parsed = JSON.parse(jsonMatch[0]) as Array<{
        title?: string;
        content?: string;
        type?: QuestionType;
        difficulty?: Difficulty;
      }>;

      if (!Array.isArray(parsed)) {
        throw new Error('Response is not an array');
      }

      return parsed.map((item, index) => ({
        title: item.title || `Question ${index + 1}`,
        content: item.content || 'No content provided',
        type: item.type || 'technical',
        difficulty: item.difficulty || 'medium',
      }));
    } catch (error) {
      this.logger.error('Error parsing initial questions response:', error);
      return [];
    }
  }
}
