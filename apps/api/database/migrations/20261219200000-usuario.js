'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('usuario', {
      id: {
        type: Sequelize.UUID,
        primaryKey: true,
        allowNull: false,
        defaultValue: Sequelize.literal('gen_random_uuid()'),
      },
      nome: {
        type: Sequelize.STRING(120),
        allowNull: false,
      },
      email: {
        type: Sequelize.CITEXT,
        allowNull: false,
      },
      senha_hash: {
        type: Sequelize.STRING(255),
        allowNull: false,
      },
      criado_em: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
    });
    await queryInterface.addIndex('usuario', {
      fields: ['email'],
      unique: true,
      name: 'usuario_email_unico',
    });
  },
  async down(queryInterface) {
    await queryInterface.dropTable('usuario');
  },
};
