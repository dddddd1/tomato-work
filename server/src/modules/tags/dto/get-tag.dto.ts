import { PaginationDto } from '@/dtos/pagination.dto'
import { IsOptional, IsString, IsIn } from 'class-validator'

export class GetTagDto extends PaginationDto {
  @IsOptional()
  @IsString()
  @IsIn(['todo', 'task', 'log', 'memorandum'])
  moduleType?: string
}
