import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'
import { Tenant } from './entities/tenant.entity'
import { CreateTenantDto } from './dto/create-tenant.dto'
import { UpdateTenantDto } from './dto/update-tenant.dto'
import { UsersService } from '../users/users.service'
import { UserRole } from '../users/entities/user.entity'

@Injectable()
export class TenantsService {
  constructor(
    @InjectRepository(Tenant)
    private readonly tenantRepository: Repository<Tenant>,
    private readonly usersService: UsersService,
  ) {}

  async create(
    createTenantDto: CreateTenantDto,
    creatorUserId: string,
  ): Promise<Tenant> {
    const existing = await this.tenantRepository.findOne({
      where: { slug: createTenantDto.slug },
    })
    if (existing) {
      throw new ConflictException('Tenant slug already taken')
    }
    const tenant = this.tenantRepository.create(createTenantDto)
    const savedTenant = await this.tenantRepository.save(tenant)
    await this.usersService.update(creatorUserId, {
      role: UserRole.OWNER,
      tenantId: savedTenant.id,
    }) 
    return savedTenant
  }

  async findById(id: string): Promise<Tenant | null> {
    return this.tenantRepository.findOne({ where: { id } })
  }

  async findByIdOrFail(id: string): Promise<Tenant> {
    const tenant = await this.findById(id)
    if (!tenant) {
      throw new NotFoundException('Tenant not found')
    }
    return tenant
  }

  async findBySlug(slug: string): Promise<Tenant | null> {
    return this.tenantRepository.findOne({ where: { slug } })
  }

  async update(
    id: string,
    updateTenantDto: UpdateTenantDto,
  ): Promise<Tenant> {
    const tenant = await this.findByIdOrFail(id)
    Object.assign(tenant, updateTenantDto)
    return this.tenantRepository.save(tenant)
  }
}