'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { API_CONFIG } from '@/config/api';

interface ToolCall {
  tool_name: string;
  arguments: Record<string, unknown>;
  result: Record<string, unknown>;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  tool_calls?: ToolCall[];
  created_at?: string;
}

interface ConversationSummary {
  id: string;
  title: string | null;
  created_at: string;
  updated_at: string;
}

export default function ChatInterface() {
  const { user } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [showSidebar, setShowSidebar] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Restore conversation_id from sessionStorage
    const stored = sessionStorage.getItem('chat-conversation-id');
    if (stored) {
      setConversationId(stored);
      loadMessages(stored);
    }
    loadConversations();
  }, [user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const getAuthHeaders = () => ({
    'Authorization': `Bearer ${localStorage.getItem('better-auth-session-token')}`,
    'Content-Type': 'application/json',
  });

  const loadConversations = async () => {
    if (!user) return;
    try {
      const response = await fetch(
        `${API_CONFIG.BASE_URL}${API_CONFIG.CHAT.CONVERSATIONS(user.id)}`,
        { headers: getAuthHeaders() }
      );
      if (response.ok) {
        const data = await response.json();
        setConversations(data);
      }
    } catch {
      // Silent fail — conversations list is optional
    }
  };

  const loadMessages = async (convId: string) => {
    if (!user) return;
    try {
      const response = await fetch(
        `${API_CONFIG.BASE_URL}${API_CONFIG.CHAT.MESSAGES(user.id, convId)}`,
        { headers: getAuthHeaders() }
      );
      if (response.ok) {
        const data = await response.json();
        setMessages(data.map((msg: ChatMessage) => ({
          id: msg.id,
          role: msg.role,
          content: msg.content,
          tool_calls: msg.tool_calls ? (typeof msg.tool_calls === 'string' ? JSON.parse(msg.tool_calls) : msg.tool_calls) : undefined,
          created_at: msg.created_at,
        })));
      }
    } catch {
      // Silent fail
    }
  };

  const selectConversation = (convId: string) => {
    setConversationId(convId);
    sessionStorage.setItem('chat-conversation-id', convId);
    loadMessages(convId);
    setShowSidebar(false);
  };

  const startNewConversation = () => {
    setConversationId(null);
    setMessages([]);
    sessionStorage.removeItem('chat-conversation-id');
    setShowSidebar(false);
  };

  const sendMessage = async () => {
    if (!inputValue.trim() || !user || loading) return;

    const userMessage: ChatMessage = {
      id: `temp-${Date.now()}`,
      role: 'user',
      content: inputValue.trim(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setLoading(true);
    setError('');

    try {
      const response = await fetch(
        `${API_CONFIG.BASE_URL}${API_CONFIG.CHAT.SEND(user.id)}`,
        {
          method: 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify({
            message: userMessage.content,
            conversation_id: conversationId,
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ detail: 'Unknown error' }));
        if (response.status === 401) {
          setError('Session expired. Please log in again.');
        } else if (response.status === 403) {
          setError('You do not have access to this resource.');
        } else if (response.status === 503) {
          setError('AI service is temporarily unavailable. Please try again.');
        } else {
          setError(errorData.detail || 'Failed to send message.');
        }
        // Remove the optimistic user message on error
        setMessages(prev => prev.filter(m => m.id !== userMessage.id));
        return;
      }

      const data = await response.json();

      // Set conversation_id for continuity
      if (!conversationId && data.conversation_id) {
        setConversationId(data.conversation_id);
        sessionStorage.setItem('chat-conversation-id', data.conversation_id);
      }

      const assistantMessage: ChatMessage = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: data.response,
        tool_calls: data.tool_calls,
      };

      setMessages(prev => [...prev, assistantMessage]);
      loadConversations(); // Refresh sidebar
    } catch {
      setError('Network error. Please check your connection.');
      setMessages(prev => prev.filter(m => m.id !== userMessage.id));
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="flex h-[calc(100vh-3.5rem)] bg-bg-primary dark:bg-bg-primary">
      {/* Sidebar - Conversation List */}
      <div className={`${showSidebar ? 'block' : 'hidden'} md:block w-64 border-r border-border-default dark:border-border-default bg-bg-surface dark:bg-bg-surface flex-shrink-0 overflow-y-auto`}>
        <div className="p-3">
          <button
            onClick={startNewConversation}
            className="w-full px-3 py-2 text-sm font-medium text-white bg-accent-primary rounded-lg hover:opacity-90 transition-opacity"
          >
            + New Chat
          </button>
        </div>
        <div className="px-3 pb-3">
          {conversations.map(conv => (
            <button
              key={conv.id}
              onClick={() => selectConversation(conv.id)}
              className={`w-full text-left px-3 py-2 text-sm rounded-md mb-1 transition-colors ${
                conversationId === conv.id
                  ? 'bg-accent-primary/10 text-accent-primary font-medium'
                  : 'text-text-secondary hover:bg-bg-primary dark:hover:bg-bg-primary'
              }`}
            >
              <div className="truncate">
                {conv.title || "New Conversation"}
              </div>
              <div className="text-xs text-text-muted mt-0.5">
                {new Date(conv.updated_at).toLocaleDateString()} {new Date(conv.updated_at).toLocaleTimeString()}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile sidebar toggle */}
        <div className="md:hidden p-2 border-b border-border-default">
          <button
            onClick={() => setShowSidebar(!showSidebar)}
            className="px-3 py-1 text-sm text-text-secondary hover:text-text-primary rounded"
          >
            {showSidebar ? 'Hide' : 'History'}
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
          {messages.length === 0 && (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <h3 className="text-lg font-medium text-text-primary dark:text-text-primary mb-2">
                  Todo Assistant
                </h3>
                <p className="text-sm text-text-secondary dark:text-text-secondary max-w-md">
                  Ask me to manage your tasks. Try &quot;Show my tasks&quot;, &quot;Add a task called Buy groceries&quot;, or &quot;Mark task 1 as complete&quot;.
                </p>
              </div>
            </div>
          )}

          {messages.map(msg => (
            <div
              key={msg.id}
              className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-lg px-4 py-2.5 ${
                  msg.role === 'user'
                    ? 'bg-accent-primary text-white'
                    : 'bg-bg-surface dark:bg-bg-surface text-text-primary dark:text-text-primary border border-border-default dark:border-border-default'
                }`}
              >
                <p className="text-sm whitespace-pre-wrap">{msg.content}</p>
                {msg.tool_calls && msg.tool_calls.length > 0 && (
                  <div className="mt-2 pt-2 border-t border-white/20 dark:border-border-default">
                    {msg.tool_calls.map((tc, i) => (
                      <div key={i} className="text-xs opacity-75 mt-1">
                        Used: {tc.tool_name}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="bg-bg-surface dark:bg-bg-surface rounded-lg px-4 py-2.5 border border-border-default dark:border-border-default">
                <div className="flex items-center gap-1.5">
                  <div className="w-2 h-2 bg-text-muted rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                  <div className="w-2 h-2 bg-text-muted rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                  <div className="w-2 h-2 bg-text-muted rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Error */}
        {error && (
          <div className="mx-4 mb-2 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-2 rounded-lg text-sm">
            {error}
            <button onClick={() => setError('')} className="ml-2 font-medium hover:underline">Dismiss</button>
          </div>
        )}

        {/* Input */}
        <div className="border-t border-border-default dark:border-border-default p-4">
          <div className="flex gap-2 items-end max-w-3xl mx-auto">
            <textarea
              value={inputValue}
              onChange={e => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Type a message..."
              rows={1}
              className="flex-1 resize-none px-4 py-2.5 text-sm rounded-lg border border-border-default dark:border-border-default bg-bg-surface dark:bg-bg-surface text-text-primary dark:text-text-primary placeholder-text-muted focus:outline-none focus:ring-2 focus:ring-accent-primary"
              disabled={loading}
            />
            <button
              onClick={sendMessage}
              disabled={loading || !inputValue.trim()}
              className="px-4 py-2.5 text-sm font-medium text-white bg-accent-primary rounded-lg hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity min-h-[42px]"
            >
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
