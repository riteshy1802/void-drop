import pino from "pino"

const isServerless = process.env.VERCEL === '1';

const logger = isServerless 
  ? pino({
      level: 'info',
      browser: {
        asObject: true
      }
    })
  : pino({
      level: 'info',
      transport: {
        target: "pino-loki",
        options: {
          batching: true,
          interval: 5,
          host: process.env.GRAFANA_LOKI_URL,
          basicAuth: {
            username: process.env.GRAFANA_USER_ID,
            password: process.env.GRAFANA_TOKEN
          },
          labels: { application: 'void-drop' }
        }
      }
    });

// If serverless, send to Loki via HTTP
if (isServerless) {
  const originalInfo = logger.info.bind(logger);
  const originalError = logger.error.bind(logger);
  const originalWarn = logger.warn.bind(logger);

  logger.info = (obj: any, msg?: string) => {
    originalInfo(obj, msg);
    sendToLoki(obj, 'info', msg).catch(() => {});
  };

  logger.error = (obj: any, msg?: string) => {
    originalError(obj, msg);
    sendToLoki(obj, 'error', msg).catch(() => {});
  };

  logger.warn = (obj: any, msg?: string) => {
    originalWarn(obj, msg);
    sendToLoki(obj, 'warn', msg).catch(() => {});
  };
}

async function sendToLoki(data: any, level: string, msg?: string) {
  if (!process.env.GRAFANA_LOKI_URL) return;

  try {
    const timestamp = Date.now() * 1000000;
    await fetch(`${process.env.GRAFANA_LOKI_URL}/loki/api/v1/push`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Basic ${Buffer.from(`${process.env.GRAFANA_USER_ID}:${process.env.GRAFANA_TOKEN}`).toString('base64')}`
      },
      body: JSON.stringify({
        streams: [{
          stream: { application: 'void-drop', level },
          values: [[timestamp.toString(), JSON.stringify({ ...data, msg, level })]]
        }]
      })
    });
  } catch (e) {
    // Silent fail
  }
}

export default logger;
