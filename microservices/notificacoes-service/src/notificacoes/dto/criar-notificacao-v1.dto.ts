import { IsBoolean, IsInt, IsNotEmpty, IsOptional, IsString } from 'class-validator';

/**
 * Contrato versionado (v1) da API de Notificações.
 * Alterações incompatíveis exigiriam criar v2 para não quebrar consumidores.
 */
export class CriarNotificacaoV1Dto {
  @IsInt()
  consultaId: number;

  @IsString()
  @IsNotEmpty()
  destinatario: string;

  @IsString()
  @IsNotEmpty()
  mensagem: string;

  @IsOptional()
  @IsString()
  canal?: string;

  @IsOptional()
  @IsBoolean()
  simularErro?: boolean;

  @IsOptional()
  @IsInt()
  simularAtrasoMs?: number;
}
