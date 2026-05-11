import { Injectable, UnauthorizedException } from '@nestjs/common'
import { PassportStrategy } from '@nestjs/passport'
import { ExtractJwt, Strategy } from 'passport-jwt'
import { ConfigService } from '@nestjs/config'
import { Request } from 'express'
import { UsersService } from '../../users/users.service'
import { JwtPayload } from './jwt-access.strategy'

@Injectable()
export class JwtRefreshStrategy extends PassportStrategy(
  Strategy,
  'jwt-refresh',
) {
  constructor(
    private readonly configService: ConfigService,
    private readonly usersService: UsersService,
  ) {
    super({ 
      jwtFromRequest: ExtractJwt.fromExtractors([
        (request: Request) => {    
          const token = request?.cookies?.['refresh_token']
          if (!token) {
            return null     
          }
          return token
        },
      ]),
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('jwt.refreshSecret')!,
      passReqToCallback: true,
    })
  }
  async validate(request: Request, payload: JwtPayload) {
    const user = await this.usersService.findById(payload.sub)
    if (!user || !user.isActive) {
      throw new UnauthorizedException('User not found or inactive')
    }
    return {
      id: user.id,
      email: user.email,
      role: user.role,
    }
  }
}