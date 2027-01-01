import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Interval } from '@nestjs/schedule';
import { SignalService } from './signal.service';

@Injectable()
export class PollerService {
  private readonly logger = new Logger(PollerService.name);
  private running = false;

  constructor(private signal: SignalService, private config: ConfigService) {}

  @Interval(5000)
  async tick() {
    const seconds = Number(this.config.get('POLL_INTERVAL_SECONDS') || 30);
    const now = Date.now();
    if (now % (seconds * 1000) > 5000 || this.running) return;
    this.running = true;
    try {
      const projects = (await this.signal.listProjects()).filter((p) => p.sourceType === 'poll' && p.endpoint);
      for (const project of projects) {
        try {
          const res = await fetch(project.endpoint, { headers: { 'user-agent': 'signal-nest-mvp' } });
          const payload = await res.json();
          await this.signal.ingest(project.id, payload);
        } catch (err) {
          this.logger.warn(`Poll failed for project ${project.id}: ${(err as Error).message}`);
        }
      }
    } finally {
      this.running = false;
    }
  }
}
