import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'
import { Task } from './entities/task.entity'
import { CreateTaskDto } from './dto/create-task.dto'
import { UpdateTaskDto } from './dto/update-task.dto'

@Injectable()
export class TasksService {
  constructor(
    @InjectRepository(Task)
    private readonly taskRepository: Repository<Task>,
  ) {}

  async create(
    createTaskDto: CreateTaskDto,
    tenantId: string,
    creatorId: string,
  ): Promise<Task> {
    const task = this.taskRepository.create({
      ...createTaskDto,
      tenantId,
      creatorId,
      dueDate: createTaskDto.dueDate
        ? new Date(createTaskDto.dueDate)
        : null,
    })

    return this.taskRepository.save(task)
  }

  async findAll(
    tenantId: string,
    projectId?: string,
  ): Promise<Task[]> {
    const where: Record<string, unknown> = { tenantId }

    // Project filter optional hai
    // /tasks?projectId=xxx = sirf us project ke tasks
    // /tasks = sab tasks
    if (projectId) {
      where.projectId = projectId
    }

    return this.taskRepository.find({
      where,
      order: { createdAt: 'DESC' },
      relations: ['creator', 'assignee', 'project'],
    })
  }

  async findOne(id: string, tenantId: string): Promise<Task> {
    const task = await this.taskRepository.findOne({
      where: { id, tenantId },
      relations: ['creator', 'assignee', 'project'],
    })

    if (!task) {
      throw new NotFoundException('Task not found')
    }

    return task
  }

  async update(
    id: string,
    tenantId: string,
    updateTaskDto: UpdateTaskDto,
  ): Promise<Task> {
    const task = await this.findOne(id, tenantId)

    Object.assign(task, {
      ...updateTaskDto,
      dueDate: updateTaskDto.dueDate
        ? new Date(updateTaskDto.dueDate)
        : task.dueDate,
    })

    return this.taskRepository.save(task)
  }

  async remove(
    id: string,
    tenantId: string,
    userId: string,
    userRole: string,
  ): Promise<void> {
    const task = await this.findOne(id, tenantId)

    if (task.creatorId !== userId && userRole === 'member') {
      throw new ForbiddenException(
        'Only task creator or admin can delete',
      )
    }

    await this.taskRepository.softRemove(task)
  }
}