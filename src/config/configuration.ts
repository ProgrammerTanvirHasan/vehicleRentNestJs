export default () => {
  const requiredEnvVars = ['CONNECTION_STR', 'SECRET_KEY'];
  const missingVars = requiredEnvVars.filter(
    (varName) => !process.env[varName],
  );

  if (missingVars.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missingVars.join(', ')}`,
    );
  }

  return {
    port: parseInt(process.env.PORT, 10) || 5000,
    database: {
      connectionString: process.env.CONNECTION_STR,
    },
    jwt: {
      secret: process.env.SECRET_KEY,
      expiresIn: '7d',
    },
  };
};

