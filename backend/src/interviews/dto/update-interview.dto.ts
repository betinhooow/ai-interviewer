import { IsEnum, IsOptional, IsString, IsInt, Min, Max } from 'class-validator';
import { InterviewStatus } from '../../entities/interview.entity';

export class UpdateInterviewDto {
  @IsOptional()
  @IsEnum(InterviewStatus)
  status?: InterviewStatus;

  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  currentQuestionIndex?: number;

  @IsOptional()
  @IsInt()
  @Min(5)
  @Max(120)
  timeLimitMinutes?: number;

  @IsOptional()
  settings?: Record<string, any>;
}
