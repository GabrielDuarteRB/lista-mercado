'use strict';

module.exports = {
  async up(queryInterface) {
    await queryInterface.sequelize.query(
      'CREATE EXTENSION IF NOT EXISTS citext',
    );
  },
  async down(queryInterface) {
    await queryInterface.sequelize.query('DROP EXTENSION IF EXISTS citext');
  },
};
