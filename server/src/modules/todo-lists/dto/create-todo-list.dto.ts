import {
  IsNumber,
  IsOptional,
  IsString,
  IsIn,
  IsArray,
} from 'class-validator'

export class CreateTodoListDto {
  @IsOptional()
  @IsString()
  content?: string

  @IsOptional()
  @IsNumber()
  @IsIn([1, 2])
  status?: number

  @IsOptional()
  @IsNumber()
  @IsIn([1, 2, 3])
  priority?: number

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tagIds?: string[]
}
