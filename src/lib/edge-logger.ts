const isEdge = typeof (globalThis as any).EdgeRuntime !== 'undefined';

const sendToLoki = async (data: any, level: string) => {
  if (!process.env.GRAFANA_LOKI_URL || !process.env.GRAFANA_USER_ID || !process.env.GRAFANA_TOKEN) {
    return;
  }

  try {
    const timestamp = Date.now() * 1000000; // nanoseconds
    const logEntry = {
      streams: [{
        stream: {
          application: 'void-drop',
          level,
          env: process.env.NODE_ENV || 'production'
        },
        values: [[timestamp.toString(), JSON.stringify({ ...data, level })]]
      }]
    };

    await fetch(`${process.env.GRAFANA_LOKI_URL}/loki/api/v1/push`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Basic ${btoa(`${process.env.GRAFANA_USER_ID}:${process.env.GRAFANA_TOKEN}`)}`
      },
      body: JSON.stringify(logEntry)
    });
  } catch (error) {
    // Silent fail - don't break middleware
    console.error('Loki push failed:', error);
  }
};

export const edgeLogger = {
  info: (data: any, msg?: string) => {
    const logData = { ...data, msg };
    if (isEdge) {
      console.log(JSON.stringify({ ...logData, level: 'info' }));
      sendToLoki(logData, 'info').catch(() => {});
    }
  },
  warn: (data: any, msg?: string) => {
    const logData = { ...data, msg };
    if (isEdge) {
      console.warn(JSON.stringify({ ...logData, level: 'warn' }));
      sendToLoki(logData, 'warn').catch(() => {});
    }
  },
  error: (data: any, msg?: string) => {
    const logData = { ...data, msg };
    if (isEdge) {
      console.error(JSON.stringify({ ...logData, level: 'error' }));
      sendToLoki(logData, 'error').catch(() => {});
    }
  }
};
