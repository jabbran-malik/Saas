import { NestFactory } from '@nestjs/core'
import { AppModule } from './app.module'
import { ConfigService } from '@nestjs/config'
import { GlobalExceptionFilter } from './common/filters/http-exception.filter'
import { TransformInterceptor } from './common/interceptors/transform.interceptor'
import { globalValidationPipe } from './common/pipes/validation.pipe'
import cookieParser from 'cookie-parser'

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: ['error', 'warn', 'log', 'debug'],
  })

  const configService = app.get(ConfigService)
  const port = configService.getOrThrow<number>('app.port')

  app.setGlobalPrefix('api')

  app.use(cookieParser())

  app.useGlobalPipes(globalValidationPipe)
  app.useGlobalInterceptors(new TransformInterceptor())
  app.useGlobalFilters(new GlobalExceptionFilter())
app.enableCors({
  origin: 'http://localhost:3001',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: [
    'Content-Type',
    'Authorization',
    'x-tenant-id',
    // ← yeh add karo — browser allow karega ab
  ],
})

  await app.listen(port)

  console.log(`🚀 Application running on port ${port}`)
  console.log(`📱 Environment: ${configService.get('app.nodeEnv')}`)
  console.log(`🌐 API URL: http://localhost:${port}/api`)
}
bootstrap()