import { Injectable, OnModuleInit } from '@nestjs/common';
import { SignalService } from './signal.service';

@Injectable()
export class SeedService implements OnModuleInit {
  constructor(private signal: SignalService) {}

  async onModuleInit() {
    const existing = await this.signal.listProjects();
    if (existing.length === 0) {
      await this.signal.createProject({ name: 'Example Webhook', sourceType: 'webhook', endpoint: '', ruleExpr: 'status == "down"' });
    }
  }
}
