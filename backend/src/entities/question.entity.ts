import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Interview } from './interview.entity';

export enum QuestionType {
  TECHNICAL = 'technical',
  BEHAVIORAL = 'behavioral',
  CODING = 'coding',
  SYSTEM_DESIGN = 'system_design',
}

export enum DifficultyLevel {
  EASY = 'easy',
  MEDIUM = 'medium',
  HARD = 'hard',
}

@Entity('questions')
export class Question {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  title: string;

  @Column('text')
  content: string;

  @Column({
    type: 'enum',
    enum: QuestionType,
    default: QuestionType.TECHNICAL,
  })
  type: QuestionType;

  @Column({
    type: 'enum',
    enum: DifficultyLevel,
    default: DifficultyLevel.MEDIUM,
  })
  difficulty: DifficultyLevel;

  @Column({ type: 'json', nullable: true })
  metadata: Record<string, any>;

  @Column({ type: 'int', default: 0 })
  order: number;

  @Column()
  interviewId: number;

  @ManyToOne(() => Interview, (interview) => interview.questions, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'interviewId' })
  interview: Interview;

  // Temporarily comment out the relationship to avoid TypeORM issues
  // @OneToMany(() => Answer, (answer) => answer.question, { cascade: true })
  // answers: Answer[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
