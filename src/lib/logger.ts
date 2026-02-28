import pino from 'pino';

const transport = pino.transport({
  target: 'pino-loki',
  options: {
    batching: true,
    interval: 5,
    host: process.env.GRAFANA_LOKI_URL,
    basicAuth: {
      username: process.env.GRAFANA_USER_ID,
      password: process.env.GRAFANA_TOKEN
    },
    labels: { application: 'void-drop', env: process.env.NODE_ENV }
  }
});

const logger = pino(transport);
export default logger;