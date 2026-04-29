import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsBoolean,
  Min,
  Max,
} from 'class-validator'

export class CreateTaskDto {
  @IsNotEmpty()
  @IsString()
  content: string

  @IsNotEmpty()
  @IsNumber()
  date: number

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(4)
  type?: number

  @IsOptional()
  @IsNumber()
  @Min(0)
  count?: number

  @IsOptional()
  @IsNumber()
  @Min(1)
  @Max(3)
  priority?: number

  @IsOptional()
  @IsBoolean()
  isPinned?: boolean
}
