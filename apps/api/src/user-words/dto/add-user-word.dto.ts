import { IsUUID } from 'class-validator';

export class AddUserWordDto {
  @IsUUID()
  wordId!: string;
}
