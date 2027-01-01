import { Body, Controller, Get, Header, MessageEvent, Param, ParseIntPipe, Patch, Post, Res, Sse } from '@nestjs/common';
import { Response } from 'express';
import { map, Observable } from 'rxjs';
import { CreateProjectDto } from './dto/create-project.dto';
import { SignalService } from './signal.service';
import { indexHtml } from './ui';

@Controller()
export class SignalController {
  constructor(private signal: SignalService) {}

  @Get()
  @Header('content-type', 'text/html')
  home() {
    return indexHtml;
  }

  @Get('api/projects')
  projects() {
    return this.signal.listProjects();
  }

  @Post('api/projects')
  createProject(@Body() dto: CreateProjectDto) {
    return this.signal.createProject(dto);
  }

  @Get('api/alerts')
  alerts() {
    return this.signal.listAlerts();
  }

  @Patch('api/alerts/:id/read')
  read(@Param('id', ParseIntPipe) id: number) {
    return this.signal.markRead(id);
  }

  @Post('webhooks/:projectId')
  webhook(@Param('projectId', ParseIntPipe) projectId: number, @Body() payload: Record<string, unknown>) {
    return this.signal.ingest(projectId, payload);
  }

  @Sse('api/alerts/stream')
  stream(): Observable<MessageEvent> {
    return this.signal.alerts$.pipe(map((alert) => ({ data: alert })));
  }
}
