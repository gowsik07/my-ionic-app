// SQL Server Database Configuration
import sql from 'mssql';

const config = {
  server: process.env.DB_HOST || '103.207.1.91',
  database: process.env.DB_NAME || 'cse9430',
  authentication: {
    type: 'default',
    options: {
      userName: process.env.DB_USER || 'mzcet',
      password: process.env.DB_PASSWORD || 'Mzcet@1234'
    }
  },
  options: {
    encrypt: true,
    trustServerCertificate: true,
    enableKeepAlive: true,
    connectionTimeout: 30000,
    requestTimeout: 30000
  }
};

export const connectDB = async () => {
  try {
    const pool = new sql.ConnectionPool(config);
    await pool.connect();
    console.log('✓ Database connected successfully');
    return pool;
  } catch (error) {
    console.error('✗ Database connection failed:', error);
    process.exit(1);
  }
};

export default config;
