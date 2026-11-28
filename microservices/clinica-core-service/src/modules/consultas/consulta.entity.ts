import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('consultas')
export class Consulta {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  pacienteId: number;

  @Column()
  profissionalId: number;

  @Column()
  horarioId: number;

  @Column()
  dataHora: string;

  @Column({ default: 'AGENDADA' })
  status: string; // AGENDADA | CANCELADA_POR_COMPENSACAO

  /**
   * Estado intermediário necessário porque não existe transação global ACID
   * entre `clinica-core-service` e `notificacoes-service` (Aula 12).
   */
  @Column({ default: 'PENDENTE' })
  statusNotificacao: string; // PENDENTE | ENVIADA | PENDENTE_REENVIO

  @CreateDateColumn()
  criadaEm: Date;
}
