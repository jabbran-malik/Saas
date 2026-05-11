import {
  Controller,
  Post,
  Body,
  Res,
  UseGuards,
  HttpCode,
  HttpStatus,
  Get,
} from '@nestjs/common'
import { Response } from 'express'
import { AuthService } from './auth.service'
import { RegisterDto } from './dto/register.dto'
import { LoginDto } from './dto/login.dto'
import { JwtAccessGuard } from '../../common/guards/jwt-access.guard'
import { JwtRefreshGuard } from '../../common/guards/jwt-refresh.guard'
import { CurrentUser } from '../../common/decorators/current-user.decorator'
import { ForgotPasswordDto } from '@modules/users/dto/forgot-password.dto'
import { ResetPasswordDto } from '@modules/users/dto/reset-password.dto'
import { Public } from '../../common/decorators/public.decorator'
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) { }

  @Post('register')

  async register(@Body() registerDto: RegisterDto) {

    const user = await this.authService.register(registerDto)
    return { data: user, message: 'Registration successful' }
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() loginDto: LoginDto,
    @Res({ passthrough: true }) response: Response,

  ) {
    const result = await this.authService.login(loginDto, response)
    return {
      data: result,
      message: 'Login successful',
    }
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtRefreshGuard)
  async refresh(
    @CurrentUser() user: { id: string },
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.authService.refresh(user.id, response)
    return {
      data: result,
      message: 'Token refreshed',
    }
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtAccessGuard)
  logout(@Res({ passthrough: true }) response: Response) {
    return this.authService.logout(response)
  }

  @Get('me')
  @UseGuards(JwtAccessGuard)

  getMe(@CurrentUser() user: { id: string; email: string; role: string }) {
    return {
      data: user,
      message: 'User fetched successfully',
    }
  }

  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  @Public()
  // Public — token nahi chahiye
  async forgotPassword(
    @Body() forgotPasswordDto: ForgotPasswordDto,
  ) {
    await this.authService.forgotPassword(forgotPasswordDto.email)

    // Hamesha same response — email mila ya nahi
    return {
      data: null,
      message: 'If email exists, reset link has been sent',
    }
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  @Public()
  async resetPassword(
    @Body() resetPasswordDto: ResetPasswordDto,
  ) {
    await this.authService.resetPassword(
      resetPasswordDto.token,
      resetPasswordDto.newPassword,
    )

    return {
      data: null,
      message: 'Password reset successful',
    }
  }





}