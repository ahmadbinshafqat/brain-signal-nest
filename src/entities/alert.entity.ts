import { Column, CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Event } from './event.entity';

@Entity()
export class Alert {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  eventId: number;

  @ManyToOne(() => Event, (event) => event.alerts, { onDelete: 'CASCADE' })
  event: Event;

  @Column({ default: 'medium' })
  severity: string;

  @Column()
  message: string;

  @Column({ nullable: true, type: 'datetime' })
  readAt: Date | null;

  @CreateDateColumn()
  createdAt: Date;
}
