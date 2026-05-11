import { registerAs } from '@nestjs/config'
import { DataSourceOptions } from 'typeorm'
import { DataSource } from 'typeorm'
// nest js config system ky liya use ho raha hy DB setting clean or useable form ma mil sky ?
export default registerAs('database', () => ({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  name: process.env.DB_NAME || 'proflow_db',
}))

export const dataSourceOptions: DataSourceOptions = {
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  username: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  database: process.env.DB_NAME || 'proflow_db',

  entities: [__dirname +"/src/modules/users/entities"],
  migrations: [__dirname + '/../src/database/migrations'],
  synchronize: false,
  migrationsTableName: "migration",

}
export const AppDataSource = new DataSource(dataSourceOptions)