import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
  ParseUUIDPipe,
} from '@nestjs/common'
import { ProjectsService } from './projects.service'
import { CreateProjectDto } from './dto/create-project.dto'
import { UpdateProjectDto } from './dto/update-project.dto'
import { JwtAccessGuard } from '../../common/guards/jwt-access.guard'
import { TenantGuard } from '@common/guards/tenant.gaurd' 
import { CurrentUser } from '../../common/decorators/current-user.decorator'
import { CurrentTenant } from '../../common/decorators/current-tenant.decorator'

@Controller('projects')
@UseGuards(JwtAccessGuard, TenantGuard)
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Post()
  async create(
    @Body() createProjectDto: CreateProjectDto,
    @CurrentUser() user: { id: string; role: string },
    @CurrentTenant() tenantId: string,
  ) {
    const project = await this.projectsService.create(
      createProjectDto,
      tenantId,
      user.id,
    )
    return {
      data: project,
      message: 'Project created successfully',
    }
  }

  @Get()
  async findAll(@CurrentTenant() tenantId: string) {
    const projects = await this.projectsService.findAll(tenantId)
    return {
      data: projects,
      message: 'Projects fetched successfully',
    }
  }

  @Get(':id')
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentTenant() tenantId: string,
  ) {
    const project = await this.projectsService.findOne(id, tenantId)
    return {
      data: project,
      message: 'Project fetched successfully',
    }
  }

  @Patch(':id')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateProjectDto: UpdateProjectDto,
    @CurrentUser() user: { id: string; role: string },
    @CurrentTenant() tenantId: string,
  ) {
    const project = await this.projectsService.update(
      id,
      tenantId,
      user.id,
      updateProjectDto,
    )
    return {
      data: project,
      message: 'Project updated successfully',
    }
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: { id: string; role: string },
    @CurrentTenant() tenantId: string,
  ) {
    await this.projectsService.remove(id, tenantId, user.id, user.role)
    return {
      data: null,
      message: 'Project deleted successfully',
    }
  }
}