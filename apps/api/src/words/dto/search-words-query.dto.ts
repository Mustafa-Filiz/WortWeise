import { Transform } from 'class-transformer';
import { IsOptional, IsString, Length } from 'class-validator';

export class SearchWordsQueryDto {
  @Transform(({ value }) => (typeof value === 'string' ? value.trim() : value))
  @IsString()
  @Length(1, 100)
  q!: string;

  @IsOptional()
  @IsString()
  @Length(2, 10)
  language = 'de';

  @IsOptional()
  @IsString()
  @Length(2, 10)
  translationLanguage = 'tr';
}
