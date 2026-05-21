import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  DeleteDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm'
import { Project } from '../../projects/entities/project.entity'
import { User } from '../../users/entities/user.entity'

export enum TaskStatus {
  TODO = 'todo',
  IN_PROGRESS = 'in_progress',
  IN_REVIEW = 'in_review',
  DONE = 'done',
}

export enum TaskPriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent',
}

@Entity('tasks')
export class Task {
  @PrimaryGeneratedColumn('uuid')
  id!: string

  @Column()
  title!: string

  @Column({ nullable: true, type: 'text' })
  description!: string | null

  @Column({
    type: 'enum',
    enum: TaskStatus,
    default: TaskStatus.TODO,
  })
  status!: TaskStatus

  @Column({
    type: 'enum',
    enum: TaskPriority,
    default: TaskPriority.MEDIUM,
  })
  priority!: TaskPriority

  @Column({ nullable: true, type: 'timestamp' })
  dueDate!: Date | null

  // Tenant isolation
  @Column()
  tenantId!: string

  // Kaun se project ka task
  @Column()
  projectId!: string

  @ManyToOne(() => Project)
  @JoinColumn({ name: 'projectId' })
  project!: Project

  // Kisne banaya
  @Column()
  creatorId!: string

  @ManyToOne(() => User)
  @JoinColumn({ name: 'creatorId' })
  creator!: User

  // Kis ko assign kiya
  @Column({ nullable: true, type: 'varchar' })
  assigneeId!: string | null

  @ManyToOne(() => User, { nullable: true })
  @JoinColumn({ name: 'assigneeId' })
  assignee!: User | null

  @CreateDateColumn()
  createdAt!: Date

  @UpdateDateColumn()
  updatedAt!: Date

  @DeleteDateColumn()
  deletedAt!: Date | null
}