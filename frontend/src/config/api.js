// API Configuration

export const API_CONFIG = {
  BASE_URL: process.env.NEXT_PUBLIC_API_BASE_URL,


  AUTH: {
    SIGNUP: '/auth/signup',
    SIGNIN: '/auth/signin',
    VALIDATE: '/auth/validate-token',
    HEALTH: '/auth/health',
  },

  TASKS: {
    LIST: (userId) => `/api/${userId}/tasks?user_id=${userId}`,
    CREATE: (userId) => `/api/${userId}/tasks`,
    UPDATE: (userId, taskId) => `/api/${userId}/tasks/${taskId}?user_id=${userId}`,
    DELETE: (userId, taskId) => `/api/${userId}/tasks/${taskId}?user_id=${userId}`,
    TOGGLE: (userId, taskId) => `/api/${userId}/tasks/${taskId}/complete?user_id=${userId}`,
  },

  CHAT: {
    SEND: (userId) => `/api/${userId}/chat`,
    CONVERSATIONS: (userId) => `/api/${userId}/conversations`,
    MESSAGES: (userId, convId) => `/api/${userId}/conversations/${convId}/messages`,
  }
};

export const getApiUrl = (endpoint) => {
  return `${API_CONFIG.BASE_URL}${endpoint}`;
};
