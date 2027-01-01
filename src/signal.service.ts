import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Subject } from 'rxjs';
import { Repository } from 'typeorm';
import { Alert } from './entities/alert.entity';
import { Event } from './entities/event.entity';
import { Project } from './entities/project.entity';
import { CreateProjectDto } from './dto/create-project.dto';
import { evaluateRule } from './rule-evaluator';

export interface AlertView {
  id: number;
  eventId: number;
  projectId: number;
  projectName: string;
  severity: string;
  message: string;
  readAt: Date | null;
  createdAt: Date;
  payload: unknown;
}

@Injectable()
export class SignalService {
  private alertSubject = new Subject<AlertView>();
  alerts$ = this.alertSubject.asObservable();

  constructor(
    @InjectRepository(Project) private projects: Repository<Project>,
    @InjectRepository(Event) private events: Repository<Event>,
    @InjectRepository(Alert) private alerts: Repository<Alert>,
  ) {}

  createProject(dto: CreateProjectDto) {
    return this.projects.save(this.projects.create({ ...dto, endpoint: dto.endpoint || '' }));
  }

  listProjects() {
    return this.projects.find({ order: { createdAt: 'DESC' } });
  }

  async getProject(id: number) {
    const project = await this.projects.findOneBy({ id });
    if (!project) throw new NotFoundException('Project not found');
    return project;
  }

  async ingest(projectId: number, payload: Record<string, unknown>) {
    const project = await this.getProject(projectId);
    const result = evaluateRule(project.ruleExpr, payload);
    const event = await this.events.save(this.events.create({
      projectId: project.id,
      payloadJson: JSON.stringify(payload),
      matched: result.matched,
      matchedFields: JSON.stringify(result.matchedFields),
    }));

    if (!result.matched) return { event, alert: null };

    const alert = await this.alerts.save(this.alerts.create({
      eventId: event.id,
      severity: 'medium',
      message: `${project.name}: ${project.ruleExpr} matched (${result.matchedFields.join(', ')})`,
      readAt: null,
    }));
    const view = this.toAlertView(alert, event, project);
    this.alertSubject.next(view);
    return { event, alert: view };
  }

  async listAlerts(): Promise<AlertView[]> {
    const alerts = await this.alerts.find({ relations: { event: { project: true } }, order: { createdAt: 'DESC' }, take: 100 });
    return alerts.map((a) => this.toAlertView(a, a.event, a.event.project));
  }

  async markRead(id: number) {
    const alert = await this.alerts.findOneBy({ id });
    if (!alert) throw new NotFoundException('Alert not found');
    alert.readAt = new Date();
    return this.alerts.save(alert);
  }

  private toAlertView(alert: Alert, event: Event, project: Project): AlertView {
    return { id: alert.id, eventId: event.id, projectId: project.id, projectName: project.name, severity: alert.severity, message: alert.message, readAt: alert.readAt, createdAt: alert.createdAt, payload: JSON.parse(event.payloadJson) };
  }
}
