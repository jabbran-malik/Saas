import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
  ParseUUIDPipe,
} from '@nestjs/common'
import { TasksService } from './tasks.service'
import { CreateTaskDto } from './dto/create-task.dto'
import { UpdateTaskDto } from './dto/update-task.dto'
import { JwtAccessGuard } from '../../common/guards/jwt-access.guard'
import { TenantGuard } from '@common/guards/tenant.gaurd'
import { CurrentUser } from '../../common/decorators/current-user.decorator'
import { CurrentTenant } from '../../common/decorators/current-tenant.decorator'

@Controller('tasks')
@UseGuards(JwtAccessGuard, TenantGuard)
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  async create(
    @Body() createTaskDto: CreateTaskDto,
    @CurrentUser() user: { id: string; role: string },
    @CurrentTenant() tenantId: string,
  ) {
    const task = await this.tasksService.create(
      createTaskDto,
      tenantId,
      user.id,
    )
    return {
      data: task,
      message: 'Task created successfully',
    }
  }

  @Get()
  async findAll(
    @CurrentTenant() tenantId: string,
    @Query('projectId') projectId?: string,
    // Query param — optional
    // GET /tasks?projectId=xxx
  ) {
    const tasks = await this.tasksService.findAll(tenantId, projectId)
    return {
      data: tasks,
      message: 'Tasks fetched successfully',
    }
  }

  @Get(':id')
  async findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentTenant() tenantId: string,
  ) {
    const task = await this.tasksService.findOne(id, tenantId)
    return {
      data: task,
      message: 'Task fetched successfully',
    }
  }

  @Patch(':id')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateTaskDto: UpdateTaskDto,
    @CurrentTenant() tenantId: string,
  ) {
    const task = await this.tasksService.update(
      id,
      tenantId,
      updateTaskDto,
    )
    return {
      data: task,
      message: 'Task updated successfully',
    }
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async remove(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: { id: string; role: string },
    @CurrentTenant() tenantId: string,
  ) {
    await this.tasksService.remove(id, tenantId, user.id, user.role)
    return {
      data: null,
      message: 'Task deleted successfully',
    }
  }
}