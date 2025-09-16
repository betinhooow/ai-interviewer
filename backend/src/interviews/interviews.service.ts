import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Interview, InterviewStatus } from '../entities/interview.entity';
import {
  Question,
  QuestionType,
  DifficultyLevel,
} from '../entities/question.entity';
import { Answer } from '../entities/answer.entity';
import { CreateInterviewDto } from './dto/create-interview.dto';
import { UpdateInterviewDto } from './dto/update-interview.dto';
import { SubmitAnswerDto } from './dto/submit-answer.dto';
import { AiService } from '../services/ai.service';

@Injectable()
export class InterviewsService {
  private readonly logger = new Logger(InterviewsService.name);

  constructor(
    @InjectRepository(Interview)
    private interviewsRepository: Repository<Interview>,
    @InjectRepository(Question)
    private questionsRepository: Repository<Question>,
    @InjectRepository(Answer)
    private answersRepository: Repository<Answer>,
    private aiService: AiService,
  ) {}

  async createInterview(
    userId: number,
    createInterviewDto: CreateInterviewDto,
  ): Promise<Interview> {
    const interview = this.interviewsRepository.create({
      ...createInterviewDto,
      userId,
      totalQuestions: createInterviewDto.totalQuestions || 5,
      timeLimitMinutes: createInterviewDto.timeLimitMinutes || 30,
    });

    const savedInterview = await this.interviewsRepository.save(interview);

    // Generate initial questions
    await this.generateInitialQuestions(savedInterview.id);

    return this.findOne(savedInterview.id, userId);
  }

  async findAll(userId: number): Promise<Interview[]> {
    return this.interviewsRepository.find({
      where: { userId },
      relations: ['questions'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: number, userId: number): Promise<Interview> {
    const interview = await this.interviewsRepository.findOne({
      where: { id, userId },
      relations: ['questions'],
    });

    if (interview && interview.questions) {
      interview.questions.sort((a, b) => a.order - b.order);
    }

    if (!interview) {
      throw new NotFoundException('Interview not found');
    }

    return interview;
  }

  async updateInterview(
    id: number,
    userId: number,
    updateInterviewDto: UpdateInterviewDto,
  ): Promise<Interview> {
    const interview = await this.findOne(id, userId);

    Object.assign(interview, updateInterviewDto);

    return this.interviewsRepository.save(interview);
  }

  async deleteInterview(id: number, userId: number): Promise<void> {
    const interview = await this.findOne(id, userId);
    await this.interviewsRepository.remove(interview);
  }

  async startInterview(id: number, userId: number): Promise<Interview> {
    const interview = await this.findOne(id, userId);

    if (interview.status !== InterviewStatus.PENDING) {
      throw new BadRequestException(
        'Interview can only be started from pending status',
      );
    }

    interview.status = InterviewStatus.IN_PROGRESS;
    interview.startedAt = new Date();

    return this.interviewsRepository.save(interview);
  }

  async pauseInterview(id: number, userId: number): Promise<Interview> {
    const interview = await this.findOne(id, userId);

    if (interview.status !== InterviewStatus.IN_PROGRESS) {
      throw new BadRequestException('Interview must be in progress to pause');
    }

    interview.status = InterviewStatus.PAUSED;

    return this.interviewsRepository.save(interview);
  }

  async resumeInterview(id: number, userId: number): Promise<Interview> {
    const interview = await this.findOne(id, userId);

    if (interview.status !== InterviewStatus.PAUSED) {
      throw new BadRequestException('Interview must be paused to resume');
    }

    interview.status = InterviewStatus.IN_PROGRESS;

    return this.interviewsRepository.save(interview);
  }

  async completeInterview(id: number, userId: number): Promise<Interview> {
    const interview = await this.findOne(id, userId);

    if (interview.status !== InterviewStatus.IN_PROGRESS) {
      throw new BadRequestException(
        'Interview must be in progress to complete',
      );
    }

    interview.status = InterviewStatus.COMPLETED;
    interview.completedAt = new Date();

    return this.interviewsRepository.save(interview);
  }

  async submitAnswer(
    interviewId: number,
    questionId: number,
    userId: number,
    submitAnswerDto: SubmitAnswerDto,
  ): Promise<{ answer: Answer; nextQuestion?: Question; isComplete: boolean }> {
    const interview = await this.findOne(interviewId, userId);

    if (interview.status !== InterviewStatus.IN_PROGRESS) {
      throw new BadRequestException(
        'Interview must be in progress to submit answers',
      );
    }

    if (!questionId || questionId <= 0) {
      throw new BadRequestException('Invalid question ID');
    }

    const question = await this.questionsRepository.findOne({
      where: { id: questionId, interviewId },
    });

    if (!question) {
      throw new NotFoundException('Question not found');
    }

    this.logger.debug('Found question:', {
      id: question.id,
      interviewId: question.interviewId,
    });

    // Evaluate answer using AI first
    let evaluation;
    try {
      evaluation = await this.aiService.evaluateAnswer(
        question.content,
        submitAnswerDto.transcript,
        question.type,
        question.difficulty,
      );
    } catch (error) {
      this.logger.error('AI evaluation failed:', error);
      // Create a default evaluation if AI fails
      evaluation = {
        score: 50,
        feedback:
          'Answer received, but AI evaluation is temporarily unavailable',
        strengths: [],
        improvements: ['Please provide more detail'],
        technicalAccuracy: 50,
        communication: 50,
        problemSolving: 50,
      };
    }

    // Create answer record with evaluation
    const answerData = {
      transcript: submitAnswerDto.transcript,
      duration: submitAnswerDto.duration || 0,
      confidence: submitAnswerDto.confidence || 0.9,
      metadata: submitAnswerDto.metadata || {},
      questionId: questionId,
      evaluation: evaluation as Record<string, unknown>,
    };

    this.logger.debug(
      'Creating answer with data:',
      answerData as Record<string, unknown>,
    );
    this.logger.debug('QuestionId being used:', questionId);

    // Use raw SQL to insert answer and avoid TypeORM relationship issues
    const insertQuery = `
      INSERT INTO answers (transcript, duration, confidence, evaluation, metadata, "questionId", "createdAt", "updatedAt")
      VALUES ($1, $2, $3, $4, $5, $6, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
      RETURNING id
    `;

    const queryParams = [
      answerData.transcript,
      answerData.duration,
      answerData.confidence,
      JSON.stringify(answerData.evaluation),
      JSON.stringify(answerData.metadata),
      answerData.questionId,
    ];

    const result = await this.answersRepository.query<{ id: number }>(
      insertQuery,
      queryParams,
    );

    const answerId = result[0]?.id as number;

    if (!answerId) {
      throw new Error('Failed to get answer ID from database');
    }

    // Fetch the created answer
    const savedAnswer = await this.answersRepository.findOne({
      where: { id: answerId },
    });

    if (!savedAnswer || !answerId) {
      throw new Error('Failed to create answer');
    }

    // Update interview progress
    interview.currentQuestionIndex = Math.max(
      interview.currentQuestionIndex,
      question.order + 1,
    );
    await this.interviewsRepository.save(interview);

    // Check if interview is complete
    const isComplete =
      interview.currentQuestionIndex >= interview.totalQuestions;

    if (isComplete) {
      interview.status = InterviewStatus.COMPLETED;
      interview.completedAt = new Date();
      await this.interviewsRepository.save(interview);
    }

    // Generate follow-up question if not complete
    let nextQuestion: Question | undefined;
    if (!isComplete) {
      try {
        const followUpData = await this.aiService.generateFollowUpQuestion(
          question.content,
          submitAnswerDto.transcript,
          savedAnswer.evaluation,
          question.type,
          question.difficulty,
        );

        nextQuestion = this.questionsRepository.create({
          title: followUpData.title,
          content: followUpData.content,
          type: followUpData.type as QuestionType,
          difficulty: followUpData.difficulty as DifficultyLevel,
          interviewId,
          order: interview.currentQuestionIndex,
        });

        await this.questionsRepository.save(nextQuestion);
      } catch (error) {
        this.logger.error('Follow-up question generation failed:', error);
        // Continue without follow-up question
      }
    }

    return {
      answer: savedAnswer,
      nextQuestion,
      isComplete,
    };
  }

  async getInterviewResults(
    id: number,
    userId: number,
  ): Promise<{
    interview: Interview;
    summary: {
      totalQuestions: number;
      answeredQuestions: number;
      averageScore: number;
      totalTime: number;
      strengths: string[];
      improvements: string[];
    };
  }> {
    const interview = await this.findOne(id, userId);

    // Get all question IDs for this interview
    const questionIds = interview.questions.map((q) => q.id);

    const answers = await this.answersRepository.find({
      where: { questionId: In(questionIds) },
    });

    const totalQuestions = interview.questions.length;
    const answeredQuestions = answers.length;

    const scores = answers
      .filter((a) => a.evaluation?.score)
      .map((a) => a.evaluation.score);

    const averageScore =
      scores.length > 0
        ? scores.reduce((sum, score) => sum + score, 0) / scores.length
        : 0;

    const totalTime =
      interview.startedAt && interview.completedAt
        ? Math.floor(
            (interview.completedAt.getTime() - interview.startedAt.getTime()) /
              1000 /
              60,
          )
        : 0;

    // Aggregate strengths and improvements
    const allStrengths = answers
      .filter((a) => a.evaluation?.strengths)
      .flatMap((a) => a.evaluation.strengths);

    const allImprovements = answers
      .filter((a) => a.evaluation?.improvements)
      .flatMap((a) => a.evaluation.improvements);

    // Get unique values
    const strengths = [...new Set(allStrengths)];
    const improvements = [...new Set(allImprovements)];

    return {
      interview,
      summary: {
        totalQuestions,
        answeredQuestions,
        averageScore: Math.round(averageScore),
        totalTime,
        strengths,
        improvements,
      },
    };
  }

  private async generateInitialQuestions(interviewId: number): Promise<void> {
    try {
      const interview = await this.interviewsRepository.findOne({
        where: { id: interviewId },
      });

      if (!interview) {
        throw new NotFoundException('Interview not found');
      }

      const questionsData = await this.aiService.generateInitialQuestions(
        interview.type,
        'medium', // Default difficulty for initial questions
        interview.totalQuestions,
      );

      const questions = questionsData.map((q, index) =>
        this.questionsRepository.create({
          title: q.title,
          content: q.content,
          type: q.type as QuestionType,
          difficulty: q.difficulty as DifficultyLevel,
          interviewId,
          order: index,
        }),
      );

      await this.questionsRepository.save(questions);
    } catch (error) {
      this.logger.error('Failed to generate initial questions:', error);
      // Create default questions if AI fails
      const defaultQuestions = this.createDefaultQuestions(interviewId);
      await this.questionsRepository.save(defaultQuestions);
    }
  }

  private createDefaultQuestions(interviewId: number): Question[] {
    const defaultQuestions = [
      {
        title: 'Technical Fundamentals',
        content:
          'Can you explain the difference between a class and an object in object-oriented programming?',
        type: QuestionType.TECHNICAL,
        difficulty: DifficultyLevel.EASY,
        order: 0,
      },
      {
        title: 'Problem Solving',
        content:
          'How would you approach debugging a performance issue in a web application?',
        type: QuestionType.TECHNICAL,
        difficulty: DifficultyLevel.MEDIUM,
        order: 1,
      },
      {
        title: 'System Design',
        content:
          'Design a simple URL shortener service. What components would you need?',
        type: QuestionType.SYSTEM_DESIGN,
        difficulty: DifficultyLevel.MEDIUM,
        order: 2,
      },
      {
        title: 'Coding Challenge',
        content:
          'Write a function to find the longest common subsequence between two strings.',
        type: QuestionType.CODING,
        difficulty: DifficultyLevel.HARD,
        order: 3,
      },
      {
        title: 'Behavioral Question',
        content:
          'Tell me about a time when you had to learn a new technology quickly for a project.',
        type: QuestionType.BEHAVIORAL,
        difficulty: DifficultyLevel.MEDIUM,
        order: 4,
      },
    ];

    return defaultQuestions.map((q) =>
      this.questionsRepository.create({
        ...q,
        interviewId,
      }),
    );
  }
}
