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
  duration: number;

  @Column({ type: 'float', default: 0 })
  confidence: number;

  @Column({ type: 'json', nullable: true })
  evaluation: {
    score: number;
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

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
