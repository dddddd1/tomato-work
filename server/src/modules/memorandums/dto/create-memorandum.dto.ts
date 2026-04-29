import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  IsBoolean,
  IsArray,
} from 'class-validator'

export class CreateMemorandumDto {
  @IsNotEmpty()
  @IsString()
  title: string

  @IsOptional()
  @IsString()
  markdown?: string

  @IsOptional()
  @IsNumber()
  sortIndex?: number

  @IsOptional()
  @IsBoolean()
  isPrivate?: boolean

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  tagIds?: string[]
}
