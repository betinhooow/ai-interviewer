import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
  ParseIntPipe,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { InterviewsService } from './interviews.service';
import { CreateInterviewDto } from './dto/create-interview.dto';
import { UpdateInterviewDto } from './dto/update-interview.dto';
import { SubmitAnswerDto } from './dto/submit-answer.dto';

@Controller('interviews')
@UseGuards(JwtAuthGuard)
export class InterviewsController {
  constructor(private readonly interviewsService: InterviewsService) {}

  @Post()
  async createInterview(
    @Request() req: { user: { userId: number; email: string } },
    @Body() createInterviewDto: CreateInterviewDto,
  ) {
    return this.interviewsService.createInterview(
      req.user.userId,
      createInterviewDto,
    );
  }

  @Get()
  async findAll(@Request() req: { user: { userId: number; email: string } }) {
    return this.interviewsService.findAll(req.user.userId);
  }

  @Get(':id')
  async findOne(
    @Request() req: { user: { userId: number; email: string } },
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.interviewsService.findOne(id, req.user.userId);
  }

  @Put(':id')
  async updateInterview(
    @Request() req: { user: { userId: number; email: string } },
    @Param('id', ParseIntPipe) id: number,
    @Body() updateInterviewDto: UpdateInterviewDto,
  ) {
    return this.interviewsService.updateInterview(
      id,
      req.user.userId,
      updateInterviewDto,
    );
  }

  @Delete(':id')
  async deleteInterview(
    @Request() req: { user: { userId: number; email: string } },
    @Param('id', ParseIntPipe) id: number,
  ) {
    await this.interviewsService.deleteInterview(id, req.user.userId);
    return { message: 'Interview deleted successfully' };
  }

  @Post(':id/start')
  async startInterview(
    @Request() req: { user: { userId: number; email: string } },
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.interviewsService.startInterview(id, req.user.userId);
  }

  @Post(':id/pause')
  async pauseInterview(
    @Request() req: { user: { userId: number; email: string } },
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.interviewsService.pauseInterview(id, req.user.userId);
  }

  @Post(':id/resume')
  async resumeInterview(
    @Request() req: { user: { userId: number; email: string } },
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.interviewsService.resumeInterview(id, req.user.userId);
  }

  @Post(':id/complete')
  async completeInterview(
    @Request() req: { user: { userId: number; email: string } },
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.interviewsService.completeInterview(id, req.user.userId);
  }

  @Post(':id/questions/:questionId/answer')
  async submitAnswer(
    @Request() req: { user: { userId: number; email: string } },
    @Param('id', ParseIntPipe) interviewId: number,
    @Param('questionId', ParseIntPipe) questionId: number,
    @Body() submitAnswerDto: SubmitAnswerDto,
  ) {
    console.log({
      interviewId,
      questionId,
      userId: req.user.userId,
      submitAnswerDto,
    });
    return this.interviewsService.submitAnswer(
      interviewId,
      questionId,
      req.user.userId,
      submitAnswerDto,
    );
  }

  @Get(':id/results')
  async getInterviewResults(
    @Request() req: { user: { userId: number; email: string } },
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.interviewsService.getInterviewResults(id, req.user.userId);
  }
}
