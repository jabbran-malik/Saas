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
    async validate(payload: JwtPayload) {
        const user = await this.userService.findById(payload.sub)

        if (!user || !user.isActive) {
            throw new UnauthorizedException('User not found or inactive')
        }

        return {
            id: user.id,
            email: user.email,
            role: user.role,
            tenantId: user.tenantId,
            // tenantId add kiya — TenantGuard use karega
        }
    }
}