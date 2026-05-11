import { Tenant } from "@modules/tenants/entities/tenant.entity"
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  ManyToMany,
  ManyToOne,
  JoinColumn,
} from 'typeorm'
export enum UserRole {
  SUPER_ADMIN = 'super_admin',
  ADMIN = 'admin',
  MEMBER = 'member',
  OWNER = 'owner',
}

@Entity('users')

export class User {
  @PrimaryGeneratedColumn('uuid')

  id!: string

  @Column({ unique: true })

  email!: string

  @Column()
  password!: string

  @Column({
    type: 'enum',
    enum: UserRole,
    default: UserRole.MEMBER,
  })
  role!: UserRole

  @Column({ nullable: true })
  tenantId!: string
  @ManyToOne(() => Tenant, { nullable: true })
  @JoinColumn({ name: 'tenantId' })
  tenant!: Tenant

  @Column({ default: true })
  isActive!: boolean

  @CreateDateColumn()

  createdAt!: Date

  @UpdateDateColumn()
  updatedAt!: Date

  @DeleteDateColumn()

  deletedAt!: Date

  @Column({ nullable: true, type: 'varchar' })
  passwordResetToken!: string | null

  @Column({ nullable: true, type: 'timestamp' })
  passwordResetExpiry!: Date | null

}