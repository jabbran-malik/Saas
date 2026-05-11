import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { UsersService } from '@modules/users/users.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { JwtPayload } from './strategies/jwt-access.strategy';
import { User } from '@modules/users/entities/user.entity';
import { Response } from 'express';
import { StringValue } from 'ms';

type AuthUser = Omit<User, 'password'>;

@Injectable()
export class AuthService {
    constructor(
        private readonly usersService: UsersService,
        private readonly jwtService: JwtService,
        private readonly configService: ConfigService,
    ) { }
    async register(registerDto: RegisterDto): Promise<AuthUser> {
        const user = await this.usersService.create(registerDto);
        return this.usersService.sanitizeUser(user);
    }
    async login(
        loginDto: LoginDto,
        response: Response,
    ): Promise<{ user: AuthUser; accessToken: string }> {
        const user = await this.usersService.findByEmail(loginDto.email);
        if (!user) {
            throw new UnauthorizedException('Invalid credentials');
        }
        const isPasswordValid = await bcrypt.compare(
            loginDto.password,
            user.password,
        );
        if (!isPasswordValid) {
            throw new UnauthorizedException('Invalid credentials');
        }
        const tokens = await this.generateTokens(user);
        this.setRefreshTokenCookie(response, tokens.refreshToken);
        return {
            user: this.usersService.sanitizeUser(user),
            accessToken: tokens.accessToken,
        };
    }
    async refresh(
        userId: string,
        response: Response,
    ): Promise<{ accessToken: string }> {
        const user = await this.usersService.findByIdOrFail(userId);

        const tokens = await this.generateTokens(user);
        this.setRefreshTokenCookie(response, tokens.refreshToken);
        return { accessToken: tokens.accessToken };
    }
    logout(response: Response): { message: string } {
        response.clearCookie('refresh_token', {
            httpOnly: true,
            secure: this.configService.get('app.nodeEnv') === 'production',
            sameSite: 'strict',
        });
        return { message: 'Logged out successfully' };
    }

    async forgotPassword(email: string): Promise<void> {
        const user = await this.usersService.findByEmail(email);

        if (!user) {
            return;
        }
        const token = await this.usersService.setPasswordResetToken(user.id);
        console.log(`
    ===== PASSWORD RESET TOKEN =====
    Email: ${user.email}
    Token: ${token}
    Link: http://localhost:3001/reset-password?token=${token}
    Expiry: 15 minutes
    ================================
  `);
    }
    async resetPassword(token: string, newPassword: string): Promise<void> {
        const user = await this.usersService.findByResetToken(token);
        if (!user) {
            throw new UnauthorizedException('Invalid reset token');
        }
        const now = new Date();
        if (!user.passwordResetExpiry || user.passwordResetExpiry < now) {
            throw new UnauthorizedException(
                'Reset token expired. Please request again.',
            );
        }
        await this.usersService.resetPassword(user.id, newPassword);
    }

    private async generateTokens(user: User) {
        const payload: JwtPayload = {
            sub: user.id,
            email: user.email,
            role: user.role,
        };
        const [accessToken, refreshToken] = await Promise.all([
            this.jwtService.signAsync(payload, {
                secret: this.configService.getOrThrow<string>('jwt.accessSecret'),
                expiresIn: this.configService.getOrThrow<string>(
                    'jwt.accessExpiresIn',
                ) as StringValue,
            }),
            this.jwtService.signAsync(payload, {
                secret: this.configService.getOrThrow<string>('jwt.refreshSecret'),
                expiresIn: this.configService.getOrThrow<string>(
                    'jwt.refreshExpiresIn',
                ) as StringValue,
            }),
        ]);
        return { accessToken, refreshToken };
    }
    private setRefreshTokenCookie(response: Response, token: string): void {
        response.cookie('refresh_token', token, {
            httpOnly: true,
            secure: this.configService.get('app.nodeEnv') === 'production',
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000,
            path: '/api/auth',
        });
    }
}
