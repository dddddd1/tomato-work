import { IsNotEmpty, IsNumber, IsOptional, IsString, IsBoolean } from 'class-validator'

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
}
