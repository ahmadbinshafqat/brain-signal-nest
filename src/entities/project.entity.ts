import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Event } from './event.entity';

export type SourceType = 'webhook' | 'poll';

@Entity()
export class Project {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column()
  sourceType: SourceType;

  @Column({ nullable: true })
  endpoint: string;

  @Column()
  ruleExpr: string;

  @CreateDateColumn()
  createdAt: Date;

  @OneToMany(() => Event, (event) => event.project)
  events: Event[];
}
