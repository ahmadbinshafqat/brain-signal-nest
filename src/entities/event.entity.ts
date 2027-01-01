import { Column, CreateDateColumn, Entity, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Project } from './project.entity';
import { Alert } from './alert.entity';

@Entity()
export class Event {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  projectId: number;

  @ManyToOne(() => Project, (project) => project.events, { onDelete: 'CASCADE' })
  project: Project;

  @Column('text')
  payloadJson: string;

  @Column()
  matched: boolean;

  @Column('text')
  matchedFields: string;

  @CreateDateColumn()
  createdAt: Date;

  @OneToMany(() => Alert, (alert) => alert.event)
  alerts: Alert[];
}
