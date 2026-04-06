import { HttpStatus } from '@nestjs/common';

export type ProblemDetails = {
  type: string;
  title: string;
  status: number;
  detail: string;
  instance: string;
};

export function buildProblem(
  status: number,
  detail: string,
  instance: string,
): ProblemDetails {
  return {
    type: `https://httpstatuses.com/${status}`,
    title: HttpStatus[status] ?? 'Error',
    status,
    detail,
    instance,
  };
}
