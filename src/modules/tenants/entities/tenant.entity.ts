import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    DeleteDateColumn,
    OneToMany,
} from 'typeorm'

export enum TenantPlan {
    FREE = 'free',
    PRO = 'pro',
    ENTERPRISE = 'enterprise',
}

export enum TenantStatus {
    ACTIVE = 'active',
    SUSPENDED = 'suspended',
    CANCELLED = 'cancelled',
}

@Entity('tenants')
export class Tenant {
    @PrimaryGeneratedColumn('uuid')
    id!: string

    @Column({ unique: true })
    name!: string
    @Column({ unique: true })
    slug!: string

    @Column({
        type: 'enum',
        enum: TenantPlan,
        default: TenantPlan.FREE,
    })
    plan!: TenantPlan

    @Column({
        type: 'enum',
        enum: TenantStatus,
        default: TenantStatus.ACTIVE,
    })
    status!: TenantStatus

    @Column({ nullable: true })
    logoUrl!: string

    @CreateDateColumn()
    createdAt!: Date

    @UpdateDateColumn()
    updatedAt!: Date

    @DeleteDateColumn()
    deletedAt!: Date
}