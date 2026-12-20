import { literal, Op } from 'sequelize';
import {
  BelongsTo,
  Column,
  DataType,
  ForeignKey,
  Model,
  Table,
  Unique,
} from 'sequelize-typescript';
import type {
  CreationOptional,
  InferAttributes,
  InferCreationAttributes,
  NonAttribute,
} from 'sequelize';
import { UsuarioModel } from '../usuarios/usuario.model';

@Table({
  tableName: 'sessao',
  underscored: true,
  timestamps: false,
  defaultScope: {
    where: {
      revogado_em: null,
    },
  },
  scopes: {
    ativos: {
      where: {
        revogado_em: null,
      },
    },
    revogadas: {
      where: {
        revogado_em: {
          [Op.ne]: null,
        },
      },
    },
  },
})
export class SessaoModel extends Model<
  InferAttributes<SessaoModel>,
  InferCreationAttributes<SessaoModel>
> {
  @Column({
    type: DataType.UUID,
    primaryKey: true,
    defaultValue: literal('gen_random_uuid()'),
  })
  declare id: CreationOptional<string>;

  @ForeignKey(() => UsuarioModel)
  @Column({ type: DataType.UUID, allowNull: false })
  declare usuario_id: string;

  @BelongsTo(() => UsuarioModel)
  declare usuario?: NonAttribute<UsuarioModel>;

  @Unique
  @Column({ type: DataType.STRING(255), allowNull: false })
  declare refresh_token_hash: string;

  @Column({ type: DataType.DATE, allowNull: false })
  declare expira_em: Date;

  @Column({ type: DataType.DATE, allowNull: true })
  declare revogado_em?: Date | null;
}
