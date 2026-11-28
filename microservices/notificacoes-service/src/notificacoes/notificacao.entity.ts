import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

/**
 * Banco próprio do microsserviço de notificações (notificacoes.sqlite).
 * Regra dura da Aula 12: banco por serviço — ninguém lê a tabela do vizinho.
 */
@Entity('notificacoes')
export class Notificacao {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  idempotencyKey: string;

  @Column()
  consultaId: number;

  @Column()
  destinatario: string;

  @Column()
  canal: string;

  @Column()
  mensagem: string;

  @Column({ default: 'ENVIADA' })
  status: string;

  @Column()
  correlationId: string;

  @CreateDateColumn()
  criadaEm: Date;
}
