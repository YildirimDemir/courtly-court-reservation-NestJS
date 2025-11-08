import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, tap } from 'rxjs';

@Injectable()
export class TimerInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const now = Date.now();

    const ctx = context.getClass().name;
    const handler = context.getHandler().name;

    return next.handle().pipe(
      tap(() =>
        console.log(`⏱ ${ctx}.${handler} took ${Date.now() - now}ms`),
      ),
    );
  }
}
