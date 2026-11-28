import { IsInt, IsNotEmpty, IsString } from 'class-validator';

export class CriarHorarioDto {
  @IsInt()
  profissionalId: number;

  @IsString()
  @IsNotEmpty()
  dataHora: string;
}
