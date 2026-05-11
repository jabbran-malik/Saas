import { Injectable, UnauthorizedException } from '@nestjs/common'
import { PassportStrategy } from '@nestjs/passport'
import { ExtractJwt, Strategy } from 'passport-jwt'
import { ConfigService } from '@nestjs/config'
import { UsersService } from '@modules/users/users.service'


export interface JwtPayload {
    sub: string
    email: string
    role: string
}
@Injectable()
export class JwtAccessStrategy extends PassportStrategy(
    Strategy,
    'jwt-access',
) {
        constructor(
            private readonly configService: ConfigService,
            private readonly userService: UsersService,
        ) {
            super({
                jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
                ignoreExpiration: false,
                secretOrKey: configService.get<string>('jwt.accessSecret')!,
            })
        }
    async validate(paylaod: JwtPayload) {
        const user = await this.userService.findById(paylaod.sub)
        if (!user || !user.isActive) {
            throw new UnauthorizedException('user not found or inactive')
        }
        return {
            id: user.id,
            email: user.email,
            role: user.role
        }
    }
}