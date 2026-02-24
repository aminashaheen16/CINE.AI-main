import api from '../api/axios';

export const aiService = {
  // Main chat functionality with history/supabase support
  async sendMessage(message, conversationId = null) {
    try {
      const response = await api.post('/chat/', {
        message,
        conversation_id: conversationId
      });
      return response.data;
    } catch (error) {
      console.error('AI chat error:', error);
      throw error;
    }
  },

  // Fetch conversation history
  async getHistory(conversationId) {
    try {
      const response = await api.get(`/chat/history/${conversationId}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching history:', error);
      return [];
    }
  },

  // Fetch all user conversations
  async getConversations() {
    try {
      const response = await api.get('/chat/conversations');
      return response.data;
    } catch (error) {
      console.error('Error fetching conversations:', error);
      return [];
    }
  },

  // Delete a conversation
  async deleteConversation(id) {
    try {
      await api.delete(`/chat/conversation/${id}`);
      return true;
    } catch (error) {
      console.error('Error deleting conversation:', error);
      return false;
    }
  }
};
