import { IsNotEmpty, IsString, MinLength } from 'class-validator';

export class LoginDto {
  @IsString()
  @IsNotEmpty()
  email_or_username: string;

  @IsString()
  @IsNotEmpty()
  @MinLength(8)
  password: string;
}
