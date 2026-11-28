import { IsNotEmpty, IsString } from 'class-validator';

export class CriarProfissionalDto {
  @IsString()
  @IsNotEmpty()
  nome: string;

  @IsString()
  @IsNotEmpty()
  especialidade: string;

  @IsString()
  @IsNotEmpty()
  crm: string;
}
