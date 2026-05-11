import { IsEmail, IsString, IsNotEmpty } from 'class-validator'

export class LoginDto {
  @IsEmail({}, { message: 'Valid email address required' })
  email!: string

  @IsString()
  @IsNotEmpty({ message: 'Password required' })
  password!: string
}