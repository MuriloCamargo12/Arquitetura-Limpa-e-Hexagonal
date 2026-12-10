const path = require('path');
const dotenv = require('dotenv');
dotenv.config({ path: path.join(__dirname, '../../../../.env') });

module.exports = {
    client: 'mysql2',
    connection: process.env.DB_URL,
    migrations: {
        directory: './migrations',
        tableName: 'knex_migrations',
    },
    pool: {
        min: 2,
        max: 10,
    },

}