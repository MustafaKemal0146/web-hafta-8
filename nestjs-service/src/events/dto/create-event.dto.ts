import { Type } from 'class-transformer';
import { IsDateString, IsInt, IsString, Min } from 'class-validator';

export class CreateEventDto {
  @IsString()
  title!: string;

  @IsString()
  description!: string;

  @IsString()
  category!: string;

  @IsString()
  city!: string;

  @IsDateString()
  date!: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  maxParticipants!: number;
}
