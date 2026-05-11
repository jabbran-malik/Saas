import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common'
import { Request } from 'express'
import { UserRole} from '../../modules/users/entities/user.entity'

@Injectable()
export class TenantGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>()
    const user = request.user as {
      id: string
      role: UserRole
      tenantId: string
    }

    if (!user) {
      throw new ForbiddenException('User not authenticated')
    }

    if (user.role === UserRole.SUPER_ADMIN) {
      return true
    }

    const requestTenantId = request.headers['x-tenant-id'] as string

    if (!requestTenantId) {
      throw new ForbiddenException('Tenant ID required')
    }
    if (user.tenantId !== requestTenantId) {
      throw new ForbiddenException(
        'Access denied to this tenant',
      )
    }

    request['tenantId'] = requestTenantId

    return true
  }
}