import {
    Injectable,
    NotFoundException,
    ConflictException,
} from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'
import * as bcrypt from 'bcrypt'
import { User } from './entities/user.entity'
import { CreateUserDto } from './dto/create-user.dto'
import { UpdateUserDto } from './dto/update-user.dto'
import * as crypto from 'crypto'
@Injectable()
export class UsersService {
    constructor(
        @InjectRepository(User)
        private readonly userRepository: Repository<User>,
    ) { }

    async create(createUserDto: CreateUserDto): Promise<User> {

        const existingUser = await this.userRepository.findOne({
            where: { email: createUserDto.email },
        })
        if (existingUser) {
            throw new ConflictException('Email already registered')
        }
        const hashedPassword = await bcrypt.hash(createUserDto.password, 10)
        const user = this.userRepository.create({
            ...createUserDto,
            password: hashedPassword,
        })


        return this.userRepository.save(user)
    }



    async setPasswordResetToken(
        userId: string,
    ): Promise<string> {

        const token = crypto.randomBytes(32).toString('hex')

        const expiry = new Date()
        expiry.setMinutes(expiry.getMinutes() + 15)


        await this.userRepository.update(userId, {
            passwordResetToken: token,
            passwordResetExpiry: expiry,
        })

        return token
    }

    async findByResetToken(token: string): Promise<User | null> {
        return this.userRepository.findOne({
            where: { passwordResetToken: token },
        })
    }

    async resetPassword(
        userId: string,
        newPassword: string,
    ): Promise<void> {
        const hashedPassword = await bcrypt.hash(newPassword, 10)

        await this.userRepository.update(userId, {
            password: hashedPassword,
            passwordResetToken: null,
            passwordResetExpiry: null,
        })
    }
    async findByEmail(email: string): Promise<User | null> {
        return this.userRepository.findOne({
            where: { email },
        })
    }

    async findById(id: string): Promise<User | null> {
        return this.userRepository.findOne({
            where: { id },
        })
    }

    async findByIdOrFail(id: string): Promise<User> {
        const user = await this.findById(id)

        if (!user) {
            throw new NotFoundException('User not found')
        }

        return user
    }

    async findAll(): Promise<Omit<User, 'password'>[]> {
        const users = await this.userRepository.find({
            order: { createdAt: 'DESC' },
        })
        return users.map((user) => this.sanitizeUser(user))
    }

    async update(
        id: string,
        updateUserDto: UpdateUserDto,
    ): Promise<User> {
        const user = await this.findByIdOrFail(id)
        Object.assign(user, updateUserDto)
        return this.userRepository.save(user)
    }

    async remove(id: string): Promise<void> {
        const user = await this.findByIdOrFail(id)
        await this.userRepository.softRemove(user)
    }


    sanitizeUser(user: User): Omit<User, 'password'> {
        const { password, ...sanitizedUser } = user
        return sanitizedUser
    }

}