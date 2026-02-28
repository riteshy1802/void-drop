const sendToLoki = (data: any, level: string) => {
    if (!process.env.GRAFANA_LOKI_URL || !process.env.GRAFANA_USER_ID || !process.env.GRAFANA_TOKEN) {
      return;
    }
  
    const timestamp = Date.now() * 1000000;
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
  
    // Fire and forget - don't await
    fetch(`${process.env.GRAFANA_LOKI_URL}/loki/api/v1/push`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Basic ${Buffer.from(`${process.env.GRAFANA_USER_ID}:${process.env.GRAFANA_TOKEN}`).toString('base64')}`
      },
      body: JSON.stringify(logEntry)
    }).catch((e) => console.error('Loki failed:', e));
  };
  
  export const edgeLogger = {
    info: (data: any, msg?: string) => {
      const logData = { ...data, msg };
      console.log(JSON.stringify({ ...logData, level: 'info' }));
      sendToLoki(logData, 'info');
    },
    warn: (data: any, msg?: string) => {
      const logData = { ...data, msg };
      console.warn(JSON.stringify({ ...logData, level: 'warn' }));
      sendToLoki(logData, 'warn');
    },
    error: (data: any, msg?: string) => {
      const logData = { ...data, msg };
      console.error(JSON.stringify({ ...logData, level: 'error' }));
      sendToLoki(logData, 'error');
    }
};  