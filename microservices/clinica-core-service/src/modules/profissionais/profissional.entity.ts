import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('profissionais')
export class Profissional {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  nome: string;

  @Column()
  especialidade: string;

  @Column({ unique: true })
  crm: string;
}
