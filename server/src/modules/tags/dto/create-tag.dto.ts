import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsIn,
} from 'class-validator'

export class CreateTagDto {
  @IsNotEmpty()
  @IsString()
  tagName: string

  @IsOptional()
  @IsString()
  tagColor?: string

  @IsNotEmpty()
  @IsString()
  @IsIn(['todo', 'task', 'log', 'memorandum'])
  moduleType: string
}
