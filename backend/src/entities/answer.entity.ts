import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('answers')
export class Answer {
  @PrimaryGeneratedColumn()
  id: number;

  @Column('text')
  transcript: string;

  @Column({ type: 'int', default: 0 })
  duration: number; // in seconds

  @Column({ type: 'float', default: 0 })
  confidence: number; // 0-1

  @Column({ type: 'json', nullable: true })
  evaluation: {
    score: number; // 0-100
    feedback: string;
    strengths: string[];
    improvements: string[];
    technicalAccuracy: number;
    communication: number;
    problemSolving: number;
  };

  @Column({ type: 'json', nullable: true })
  metadata: Record<string, any>;

  @Column()
  questionId: number;

  // Temporarily comment out the relationship to avoid TypeORM issues
  // @ManyToOne(() => Question, (question) => question.answers, {
  //   onDelete: 'CASCADE',
  // })
  // @JoinColumn({ name: 'questionId' })
  // question: Question;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
