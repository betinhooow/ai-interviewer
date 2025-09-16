import { IsEnum, IsOptional, IsString, IsInt, Min, Max } from 'class-validator';
import { InterviewType } from '../../entities/interview.entity';

export class CreateInterviewDto {
  @IsString()
  title: string;

  @IsEnum(InterviewType)
  type: InterviewType;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(20)
  totalQuestions?: number;

  @IsOptional()
  @IsInt()
  @Min(5)
  @Max(120)
  timeLimitMinutes?: number;

  @IsOptional()
  settings?: Record<string, any>;
}
