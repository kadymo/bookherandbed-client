export const getApiUrl = (): string => {
  if (typeof window !== 'undefined') {
    if (
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1'
    ) {
      return 'http://localhost:3000';
    }
    return 'https://bookherandbed-api.opala.fun';
  }
  const proc = (globalThis as Record<string, any>)['process'];
  return proc?.env?.['API_URL'] || 'https://bookherandbed-api.opala.fun';
};

export const API_URL = getApiUrl();

