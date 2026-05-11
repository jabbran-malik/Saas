import {
    ExceptionFilter,
    Catch,
    ArgumentsHost,
    HttpException,
    HttpStatus,
    Logger,
} from '@nestjs/common'
import { Request, Response } from 'express'

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
    private readonly logger = new Logger(GlobalExceptionFilter.name)
    catch(exception: unknown, host: ArgumentsHost): void {
        const ctx = host.switchToHttp()
        const response = ctx.getResponse<Response>()
        const request = ctx.getRequest<Request>()
        const status =
            exception instanceof HttpException
                ? exception.getStatus()
                : HttpStatus.INTERNAL_SERVER_ERROR
        let message = 'Internal server error'
        let error = 'INTERNAL_SERVER_ERROR'
        if (exception instanceof HttpException) {
            const exceptionResponse = exception.getResponse()
            if (typeof exceptionResponse === 'string') {
                message = exceptionResponse
            } else if (typeof exceptionResponse === 'object') {
                const res = exceptionResponse as Record<string, unknown>
                message = (res.message as string) || message
                if (Array.isArray(res.message)) {
                    message = (res.message as string[]).join(', ') 
                }

                error = (res.error as string) || error
            }
        }
        this.logger.error(
            `${request.method} ${request.url} ${status} - ${message}`,
            exception instanceof Error ? exception.stack : undefined,
        )
        response.status(status).json({
            success: false,
            data: null,
            message,
            error,
            statusCode: status,
            timestamp: new Date().toISOString(),
            path: request.url,
        })
    }
}