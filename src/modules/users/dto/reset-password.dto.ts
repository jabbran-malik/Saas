import { IsString, IsNotEmpty, MinLength } from 'class-validator'

export class ResetPasswordDto {
  @IsString()
  @IsNotEmpty()
  token!: string

  @IsString()
  @MinLength(8, { message: 'Password minimum 8 characters' })
  newPassword!: string
}