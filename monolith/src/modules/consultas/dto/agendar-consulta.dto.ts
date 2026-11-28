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

  /**
   * Flag didática para a apresentação:
   * quando true, simula uma falha no módulo de notificações para provar
   * que a transação única do monolito desfaz (rollback) a consulta e a reserva da agenda.
   */
  @IsOptional()
  @IsBoolean()
  simularErroNotificacao?: boolean;
}
