import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { buildProblem } from './problem.util';

@Catch()
export class HttpProblemFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let detail = 'Unexpected server error';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const payload = exception.getResponse();
      if (typeof payload === 'string') {
        detail = payload;
      } else if (
        payload &&
        typeof payload === 'object' &&
        'message' in payload
      ) {
        const message = (payload as { message: string | string[] }).message;
        detail = Array.isArray(message) ? message.join(', ') : message;
      }
    }

    response.status(status).json(buildProblem(status, detail, request.url));
  }
}
