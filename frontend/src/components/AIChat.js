import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PaperAirplaneIcon, ArrowPathIcon } from '@heroicons/react/24/outline';
import { aiService } from '../services/aiService';

const Message = ({ role, content, isTyping = false }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className={`flex mb-4 ${role === 'user' ? 'justify-end' : 'justify-start'}`}
  >
    <div
      className={`max-w-3/4 rounded-2xl px-4 py-3 ${
        role === 'user'
          ? 'bg-blue-600 text-white rounded-br-none'
          : 'bg-gray-700 text-gray-100 rounded-bl-none'
      }`}
    >
      {isTyping ? (
        <div className="flex space-x-2">
          <div className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '0ms' }} />
          <div className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '150ms' }} />
          <div className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '300ms' }} />
        </div>
      ) : (
        <p className="whitespace-pre-line">{content}</p>
      )}
    </div>
  </motion.div>
);

export const AIChat = ({ onClose }) => {
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'مرحباً! أنا مساعدك السينمائي الشخصي. كيف يمكنني مساعدتك اليوم؟\n\nيمكنك أن تسألني مثل:\n- "عايز فيلم رومانسي حزين"\n- "أفلام تشبه Inception"\n- "أفضل أفلام الأكشن"',
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = { role: 'user', content: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      // Add a temporary typing indicator
      setMessages((prev) => [...prev, { role: 'assistant', content: '', isTyping: true }]);

      let fullResponse = '';
      
      await aiService.chatWithAI(
        [
          ...messages.map(m => ({
            role: m.role,
            content: m.content
          })),
          { role: 'user', content: input }
        ],
        (chunk) => {
          if (chunk.done) {
            setIsLoading(false);
            // Remove typing indicator and add final message
            setMessages((prev) => [
              ...prev.filter(m => !m.isTyping),
              { role: 'assistant', content: fullResponse }
            ]);
          } else if (chunk.choices?.[0]?.delta?.content) {
            fullResponse += chunk.choices[0].delta.content;
            // Update the last message with streaming content
            setMessages((prev) => {
              const newMessages = [...prev];
              const lastMessage = newMessages[newMessages.length - 1];
              if (lastMessage?.isTyping) {
                lastMessage.content = fullResponse;
                lastMessage.isTyping = false;
              } else {
                newMessages.push({ role: 'assistant', content: fullResponse });
              }
              return newMessages;
            });
          }
        }
      );
    } catch (error) {
      console.error('Chat error:', error);
      setMessages((prev) => [
        ...prev.filter(m => !m.isTyping),
        {
          role: 'assistant',
          content: 'عذراً، حدث خطأ في الاتصال بالخادم. يرجى المحاولة مرة أخرى لاحقاً.',
        },
      ]);
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-6 right-6 w-96 bg-gray-800 rounded-2xl shadow-2xl overflow-hidden flex flex-col" style={{ height: '600px' }}>
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-4 text-white flex justify-between items-center">
        <h3 className="font-bold text-lg">المساعد السينمائي</h3>
        <button 
          onClick={onClose}
          className="text-white hover:text-gray-200"
          aria-label="إغلاق المحادثة"
        >
          <XMarkIcon className="w-6 h-6" />
        </button>
      </div>

      {/* Messages */}
      <div className="flex-1 p-4 overflow-y-auto">
        <div className="space-y-4">
          <AnimatePresence>
            {messages.map((message, index) => (
              <Message
                key={index}
                role={message.role}
                content={message.content}
                isTyping={message.isTyping}
              />
            ))}
            <div ref={messagesEndRef} />
          </AnimatePresence>
        </div>
      </div>

      {/* Input */}
      <form onSubmit={handleSubmit} className="p-4 border-t border-gray-700">
        <div className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="اكتب رسالتك هنا..."
            className="w-full pr-12 pl-4 py-3 bg-gray-700 text-white rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500"
            dir="rtl"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={isLoading || !input.trim()}
            className="absolute left-3 top-1/2 transform -translate-y-1/2 text-blue-400 hover:text-blue-300 disabled:opacity-50"
          >
            {isLoading ? (
              <ArrowPathIcon className="w-5 h-5 animate-spin" />
            ) : (
              <PaperAirplaneIcon className="w-5 h-5 transform rotate-90" />
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

// Add XMarkIcon if not already imported
const XMarkIcon = ({ className }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    className={className}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={2}
      d="M6 18L18 6M6 6l12 12"
    />
  </svg>
);
