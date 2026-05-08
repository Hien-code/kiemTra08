import api from './api';

const sendMessage = (message) => {
  return api.post('/chat', { message });
};

const chatService = {
  sendMessage,
};

export default chatService;
