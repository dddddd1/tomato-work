import {
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  IsArray,
} from 'class-validator'
import { dateValidator } from '@/utils/validatorUtils'
import { PaginationDto } from '@/dtos/pagination.dto'

export class GetTodoListDto extends PaginationDto {
  @IsString()
  @Matches(dateValidator.REGEXP, { message: dateValidator.MESSAGE })
  @IsOptional()
  startDate?: string

  @IsString()
  @Matches(dateValidator.REGEXP, { message: dateValidator.MESSAGE })
  @IsOptional()
  endDate?: string

  @IsNumber()
  @IsOptional()
  status?: number

  @IsNumber()
  @IsOptional()
  priority?: number

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  tagIds?: string[]

  @IsString()
  @IsOptional()
  sortField?: string

  @IsString()
  @IsOptional()
  sortOrder?: string
}
