import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class CriarPacienteDto {
  @IsString()
  @IsNotEmpty()
  nome: string;

  @IsEmail()
  email: string;

  @IsString()
  @IsNotEmpty()
  telefone: string;
}
