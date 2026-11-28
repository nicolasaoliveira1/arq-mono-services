import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('horarios_agenda')
export class HorarioAgenda {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  profissionalId: number;

  @Column()
  dataHora: string;

  @Column({ default: true })
  disponivel: boolean;
}
