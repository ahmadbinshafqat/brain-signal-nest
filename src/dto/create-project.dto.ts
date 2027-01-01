import { IsIn, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { SourceType } from '../entities/project.entity';

export class CreateProjectDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsIn(['webhook', 'poll'])
  sourceType: SourceType;

  @IsOptional()
  @IsString()
  endpoint?: string;

  @IsString()
  @IsNotEmpty()
  ruleExpr: string;
}
