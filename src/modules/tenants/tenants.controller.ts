import {
  Controller,
  Post,
  Get,
  Patch,
  Body,
  Param,
  UseGuards,
  ParseUUIDPipe,
} from '@nestjs/common'
import { TenantsService } from './tenants.service'
import { CreateTenantDto } from './dto/create-tenant.dto'
import { UpdateTenantDto } from './dto/update-tenant.dto'
import { JwtAccessGuard } from '../../common/guards/jwt-access.guard'
import { RolesGuard } from '../../common/guards/roles.guard'
import { Roles } from '../../common/decorators/roles.decorator'
import { CurrentUser } from '../../common/decorators/current-user.decorator'
import { UserRole } from '../users/entities/user.entity'

@Controller('tenants')
@UseGuards(JwtAccessGuard, RolesGuard)
export class TenantsController {
  constructor(private readonly tenantsService: TenantsService) {}

  @Post()
  // POST /api/tenants
  // Koi bhi logged in user tenant bana sakta hai
  // Banana ke baad woh OWNER ban jaata hai automatically
  async create(
    @Body() createTenantDto: CreateTenantDto,
    @CurrentUser() user: { id: string },
  ) {
    const tenant = await this.tenantsService.create(
      createTenantDto,
      user.id,
    )
    return {
      data: tenant,
      message: 'Tenant created successfully',
    }
  }

  @Get(':id')
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    const tenant = await this.tenantsService.findByIdOrFail(id)
    return {
      data: tenant,
      message: 'Tenant fetched successfully',
    }
  }

  @Patch(':id')
  @Roles(UserRole.OWNER, UserRole.SUPER_ADMIN)
  // Sirf OWNER ya SUPER_ADMIN tenant update kar sakta hai
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateTenantDto: UpdateTenantDto,
  ) {
    const tenant = await this.tenantsService.update(id, updateTenantDto)
    return {
      data: tenant,
      message: 'Tenant updated successfully',
    }
  }
}