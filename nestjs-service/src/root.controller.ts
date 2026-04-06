import { Controller, Get } from '@nestjs/common';

@Controller()
export class RootController {
  @Get()
  root() {
    return {
      service: 'nestjs-service',
      status: 'ok',
      docs: '/api-docs',
      graphql: '/graphql',
      apiBase: '/api/v1',
    };
  }
}
