import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'
import { Project } from './entities/project.entity'
import { CreateProjectDto } from './dto/create-project.dto'
import { UpdateProjectDto } from './dto/update-project.dto'

@Injectable()
export class ProjectsService {
  constructor(
    @InjectRepository(Project)
    private readonly projectRepository: Repository<Project>,
  ) {}

  async create(
    createProjectDto: CreateProjectDto,
    tenantId: string,
    ownerId: string,
  ): Promise<Project> {
    const project = this.projectRepository.create({
      ...createProjectDto,
      tenantId,
      ownerId,
    })

    return this.projectRepository.save(project)
  }

  async findAll(tenantId: string): Promise<Project[]> {
    return this.projectRepository.find({
      where: { tenantId },
      order: { createdAt: 'DESC' },
      relations: ['owner'],
    })
  }

  async findOne(id: string, tenantId: string): Promise<Project> {
    const project = await this.projectRepository.findOne({
      where: { id, tenantId },
      relations: ['owner'],
    })
    if (!project) {
      throw new NotFoundException('Project not found')
    }
    return project
  }
  async update(
    id: string,
    tenantId: string,
    userId: string,
    updateProjectDto: UpdateProjectDto,
  ): Promise<Project> {
    const project = await this.findOne(id, tenantId)
    Object.assign(project, updateProjectDto)
    return this.projectRepository.save(project)
  }

  async remove(
    id: string,
    tenantId: string,
    userId: string,
    userRole: string,
  ): Promise<void> {
    const project = await this.findOne(id, tenantId)
    if (project.ownerId !== userId && userRole === 'member') {
      throw new ForbiddenException(
        'Only project owner or admin can delete',
      )
    }

    await this.projectRepository.softRemove(project)
  }
}