'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('sessao', {
      id: {
        type: Sequelize.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: Sequelize.literal('gen_random_uuid()'),
      },
      usuario_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: {
          model: 'usuario',
          key: 'id',
        },
      },
      refresh_token_hash: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },
      expira_em: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      revogado_em: {
        type: Sequelize.DATE,
        allowNull: true,
      },
    });
    await queryInterface.addIndex('sessao', {
      fields: ['usuario_id'],
      name: 'sessao_usuario_id_idx',
    });
    await queryInterface.addIndex('sessao', {
      fields: ['refresh_token_hash'],
      unique: true,
      name: 'sessao_refresh_token_hash_unico',
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('sessao');
  },
};
