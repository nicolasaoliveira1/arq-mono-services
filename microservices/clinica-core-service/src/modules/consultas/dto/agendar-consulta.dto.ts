import { IsBoolean, IsInt, IsOptional, IsString } from 'class-validator';

export class AgendarConsultaDto {
  @IsInt()
  pacienteId: number;

  @IsInt()
  profissionalId: number;

  @IsInt()
  horarioId: number;

  @IsOptional()
  @IsString()
  canalNotificacao?: string;

  /** Simula erro HTTP 500 no microsserviço remoto de notificações */
  @IsOptional()
  @IsBoolean()
  simularErroNotificacao?: boolean;

  /** Simula atraso no microsserviço remoto (ex: 3000ms > timeout de 2000ms) */
  @IsOptional()
  @IsInt()
  simularAtrasoMs?: number;

  /**
   * Se true, demonstra COMPENSAÇÃO explícita (cancela a consulta e libera o horário).
   * Se false (padrão), demonstra convivência com ESTADO INTERMEDIÁRIO (`PENDENTE_REENVIO`).
   */
  @IsOptional()
  @IsBoolean()
  compensarEmCasoDeFalha?: boolean;
}
