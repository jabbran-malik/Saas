import {
    Controller,
    Get,
    Patch,
    Delete,
    Param,
    Body,
    UseGuards,
    HttpCode,
    HttpStatus,
    ParseUUIDPipe,
} from '@nestjs/common'
import { UsersService } from './users.service'
import { UpdateUserDto } from './dto/update-user.dto'
import { JwtAccessGuard } from '../../common/guards/jwt-access.guard'
import { RolesGuard } from '../../common/guards/roles.guard'
import { Roles } from '../../common/decorators/roles.decorator'
import { CurrentUser } from '../../common/decorators/current-user.decorator'
import { UserRole } from './entities/user.entity'

@Controller('users')
@UseGuards(JwtAccessGuard, RolesGuard)
export class UsersController {
    constructor(private readonly usersService: UsersService) { }
    @Get('profile')
    async getMyProfile(
        @CurrentUser() currentUser: { id: string },
    ) {
        const user = await this.usersService.findByIdOrFail(currentUser.id)
        return {
            data: this.usersService.sanitizeUser(user),
            message: 'Profile fetched successfully',
        }
    }

    @Get()
    @Roles(UserRole.ADMIN, UserRole.OWNER)
    async findAll() {
        const users = await this.usersService.findAll()
        return {
            data: users,
            message: 'Users fetched successfully',
        }
    }
    
    @Get(':id')
    @Roles(UserRole.ADMIN, UserRole.OWNER)
    async findOne(
        @Param('id', ParseUUIDPipe) id: string,
    ) {
        const user = await this.usersService.findByIdOrFail(id)
        return {
            data: this.usersService.sanitizeUser(user),
            message: 'User fetched successfully',
        }
    }
    @Patch(':id')
    @Roles(UserRole.ADMIN, UserRole.OWNER)
    async update(
        @Param('id', ParseUUIDPipe) id: string,
        @Body() updateUserDto: UpdateUserDto,
    ) {
        const user = await this.usersService.update(id, updateUserDto)
        return {
            data: this.usersService.sanitizeUser(user),
            message: 'User updated successfully',
        }
    }

    @Delete(':id')
    @HttpCode(HttpStatus.OK)
    @Roles(UserRole.ADMIN, UserRole.OWNER)
    async remove(
        @Param('id', ParseUUIDPipe) id: string,
        @CurrentUser() currentUser: { id: string },
    ) {
        if (id === currentUser.id) {
            throw new Error('Cannot delete your own account')
        }
        await this.usersService.remove(id)
        return {
            data: null,
            message: 'User deleted successfully',
        }
    }
}