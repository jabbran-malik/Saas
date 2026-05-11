import { IsEmail, IsString, MinLength } from 'class-validator'
export class CreateUserDto {
  @IsEmail({}, { message: 'Valid email required' })
 
  email!: string

  @IsString()
  @MinLength(8, { message: 'Password minimum 8 characters' })
  password!: string
}