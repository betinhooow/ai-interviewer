import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InterviewsController } from './interviews.controller';
import { InterviewsService } from './interviews.service';
import { Interview } from '../entities/interview.entity';
import { Question } from '../entities/question.entity';
import { Answer } from '../entities/answer.entity';
import { AiService } from '../services/ai.service';

@Module({
  imports: [TypeOrmModule.forFeature([Interview, Question, Answer])],
  controllers: [InterviewsController],
  providers: [InterviewsService, AiService],
  exports: [InterviewsService],
})
export class InterviewsModule {}
