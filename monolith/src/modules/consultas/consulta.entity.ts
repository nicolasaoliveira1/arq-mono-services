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
  status: string;

  @CreateDateColumn()
  criadaEm: Date;
}
