import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('horarios_agenda')
export class HorarioAgenda {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  profissionalId: number;

  @Column()
  dataHora: string; // Ex: "2026-11-20T14:00:00"

  @Column({ default: true })
  disponivel: boolean;
}
