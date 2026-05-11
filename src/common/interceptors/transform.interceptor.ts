import {
    Injectable,
    NestInterceptor,
    ExecutionContext,
    CallHandler,
} from '@nestjs/common'
import { Observable } from 'rxjs'
import { map } from 'rxjs/operators'
import { Request } from 'express'


@Injectable()
export class TransformInterceptor implements NestInterceptor {
    intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
        const request = context.switchToHttp().getRequest<Request>()
        return next
            .handle()
            .pipe(
                map((data: unknown) => {
                    const responseData =
                        data && typeof data === 'object' && 'data' in data
                            ? (data as Record<string, unknown>)
                            : { data }
                    return {
                        success: true,
                        data: responseData.data ?? data,
                        message:
                            (responseData.message as string) ?? 'Success',
                        timestamp: new Date().toISOString(),
                        path: request.url,
                    }
                }),
            )
    }
}