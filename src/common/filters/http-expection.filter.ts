import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
} from '@nestjs/common';
import { GqlArgumentsHost } from '@nestjs/graphql';
import { Request, Response } from 'express';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    try {
      const gqlHost = GqlArgumentsHost.create(host);
      if (gqlHost) {
        return {
          statusCode: exception.getStatus(),
          message: exception.message,
          timestamp: new Date().toISOString(),
        };
      }
    } catch {
      const ctx = host.switchToHttp();
      const res = ctx.getResponse<Response>();
      const req = ctx.getRequest<Request>();
      const status = exception.getStatus();

      res.status(status).json({
        statusCode: status,
        message: exception.message,
        timestamp: new Date().toISOString(),
        path: req.url,
      });
    }
  }
}
