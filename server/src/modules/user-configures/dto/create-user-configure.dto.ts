import { IsBoolean, IsOptional, IsString } from 'class-validator'

export class CreateUserConfigureDto {
  @IsOptional()
  @IsBoolean()
  isTaskNotify?: boolean

  @IsOptional()
  @IsBoolean()
  isMatterNotify?: boolean

  @IsOptional()
  @IsString()
  serverChanSckey?: string

  @IsOptional()
  @IsString()
  privatePasswordHash?: string

  @IsOptional()
  @IsString()
  privatePasswordQuestion?: string

  @IsOptional()
  @IsString()
  privatePasswordAnswer?: string
}
