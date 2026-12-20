import { literal } from 'sequelize';
import { Column, DataType, Model, Table, Unique } from 'sequelize-typescript';
import type {
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
} from 'sequelize';

@Table({
  tableName: 'usuario',
  underscored: true,
  timestamps: true,
  createdAt: 'criado_em',
  updatedAt: false,
})
export class UsuarioModel extends Model<
  InferAttributes<UsuarioModel>,
  InferCreationAttributes<UsuarioModel>
> {
  @Column({
    type: DataType.UUID,
    primaryKey: true,
    defaultValue: literal('gen_random_uuid()'),
  })
  declare id: CreationOptional<string>;

  @Column({ type: DataType.STRING(120), allowNull: false })
  declare nome: string;

  @Unique
  @Column({ type: DataType.CITEXT, allowNull: false })
  declare email: string;

  @Column({ type: DataType.STRING(255), allowNull: false })
  declare senha_hash: string;

  @Column({ type: DataType.DATE, allowNull: false })
  declare criado_em: CreationOptional<Date>;
}
