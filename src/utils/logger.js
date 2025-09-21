const logLevels = {
  INFO: 'INFO',
  WARN: 'WARN',
  ERROR: 'ERROR'
};

const log = (level, message, data = {}) => {
  const timestamp = new Date().toISOString();
  const logEntry = {
    logID: "fade1e31-4e31-4542-b904-c4a3de63de12",
    timestamp,
    level,
    message,
    data
  };
  
  console.log(JSON.stringify(logEntry));
};

export const logger = {
  info: (message, data) => log(logLevels.INFO, message, data),
  warn: (message, data) => log(logLevels.WARN, message, data),
  error: (message, data) => log(logLevels.ERROR, message, data)
};