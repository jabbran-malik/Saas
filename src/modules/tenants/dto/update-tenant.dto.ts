import { IsString, IsEnum, IsOptional, MaxLength } from 'class-validator'
import { TenantPlan, TenantStatus } from '../entities/tenant.entity'

export class UpdateTenantDto {
  @IsOptional()
  @IsString()
  @MaxLength(50)
  name?: string

  @IsOptional()
  @IsEnum(TenantPlan)
  plan?: TenantPlan

  @IsOptional()
  @IsEnum(TenantStatus)
  status?: TenantStatus
}