import { Column, CreateDateColumn, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('notificacoes')
export class Notificacao {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  consultaId: number;

  @Column()
  destinatario: string;

  @Column()
  canal: string; // Ex: "EMAIL", "WHATSAPP"

  @Column()
  mensagem: string;

  @Column({ default: 'ENVIADA' })
  status: string;

  @CreateDateColumn()
  criadaEm: Date;
}
