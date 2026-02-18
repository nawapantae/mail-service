import { IsEmail, IsString, MaxLength, IsOptional } from 'class-validator';

export class SendMailDto {
  @IsEmail()
  to!: string;

  @IsString()
  @MaxLength(200)
  subject!: string;

  @IsString()
  html!: string;

  @IsOptional()
  @IsString()
  traceId?: string;
}
