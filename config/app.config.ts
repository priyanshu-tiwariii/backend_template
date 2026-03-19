import { registerAs } from '@nestjs/config';

export default registerAs('app', () => ({
  nodeEnv: process.env['NODE_ENV'] || 'development',
  port: parseInt(process.env['APP_PORT'] || '3000', 10),
  name: process.env['APP_NAME'] || 'yukto-bot-backend',
  apiPrefix: process.env['API_PREFIX'] || 'api/v1',
  throttleTtl: parseInt(process.env['THROTTLE_TTL'] || '60000', 10),
  throttleLimit: parseInt(process.env['THROTTLE_LIMIT'] || '60', 10),
}));
