import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ConfigModule, ConfigService } from '@nestjs/config';
import appConfig from '@config/app.config';
import databaseConfig from '@config/database.config';
import jwtConfig from '@config/jwt.config';
import { configValidationSchema } from '@config/config.validation';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersModule } from '@modules/users/users.module';
import { AuthModule } from '@modules/auth/auth.module';
import { User } from '@modules/users/entities/user.entity';
import { TenantsModule } from '@modules/tenants/tenants.module';
import { Tenant } from '@modules/tenants/entities/tenant.entity';
import { ProjectsModule } from '@modules/projects/projects.module'; 
import { TasksModule } from '@modules/tasks/tasks.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig, databaseConfig, jwtConfig],
      validationSchema: configValidationSchema,
      validationOptions: {
        abortEarly: false,
      },
    }),

TypeOrmModule.forRootAsync({
  inject: [ConfigService],
  useFactory: (configService: ConfigService) => ({
    type: 'postgres',
    host: configService.get<string>('database.host'),
    port: configService.get<number>('database.port'),
    username: configService.get<string>('database.username'),
    password: configService.get<string>('database.password'),
    database: configService.get<string>('database.name'),

    entities: [
      __dirname + '/modules/**/entities/*.entity{.ts,.js}',
    ],

    migrations: [
      __dirname + '/database/migrations/*{.ts,.js}',
    ],

    synchronize: configService.get('app.nodeEnv') === 'development',
    migrationsTableName: 'migrations',
  }),
}),
    UsersModule,
    AuthModule,
    TenantsModule,
    ProjectsModule,
    TasksModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
