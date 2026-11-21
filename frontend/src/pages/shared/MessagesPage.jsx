import React, { useState, useEffect, useRef } from 'react';
import { api } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { MessageSquare, Send, ShieldAlert, CheckCheck, Clock, Building } from 'lucide-react';
import { io } from 'socket.io-client';

export function MessagesPage() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [activeConvId, setActiveConvId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newText, setNewText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);

  // Initialize Socket.IO connection
  useEffect(() => {
    const token = localStorage.getItem('gs_access_token');
    const socket = io(import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000', {
      auth: { token },
      transports: ['websocket', 'polling'],
    });

    socket.on('new_message', (msg) => {
      if (msg.conversationId === activeConvId) {
        setMessages((prev) => [...prev, msg]);
      }
    });

    socketRef.current = socket;

    return () => {
      socket.disconnect();
    };
  }, [activeConvId]);

  // Load user conversations
  useEffect(() => {
    async function loadConversations() {
      try {
        setLoading(true);
        const res = await api.getConversations();
        if (res.success && res.data) {
          setConversations(res.data);
          if (res.data.length > 0 && !activeConvId) {
            setActiveConvId(res.data[0].id);
          }
        }
      } catch (err) {
        console.error('Failed to load conversations:', err);
      } finally {
        setLoading(false);
      }
    }
    loadConversations();
  }, []);

  // Load messages when active conversation changes
  useEffect(() => {
    if (!activeConvId) return;

    if (socketRef.current) {
      socketRef.current.emit('join_conversation', { conversationId: activeConvId });
    }

    async function loadMessages() {
      try {
        const res = await api.getMessages(activeConvId);
        if (res.success && res.data) {
          setMessages(res.data);
        }
      } catch (err) {
        console.error('Failed to load messages:', err);
      }
    }
    loadMessages();
  }, [activeConvId]);

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newText.trim() || !activeConvId) return;

    setSending(true);
    const contentToSend = newText.trim();
    setNewText('');

    try {
      // Send via socket first if connected, with fallback to API
      if (socketRef.current && socketRef.current.connected) {
        socketRef.current.emit('send_message', {
          conversationId: activeConvId,
          content: contentToSend,
        });
      } else {
        const res = await api.sendMessage(activeConvId, contentToSend);
        if (res.success && res.data) {
          setMessages((prev) => [...prev, res.data]);
        }
      }
    } catch (err) {
      console.error('Failed to send message:', err);
    } finally {
      setSending(false);
    }
  };

  const activeConv = conversations.find((c) => c.id === activeConvId);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Fraud Awareness Banner */}
      <div className="mb-4 p-3 bg-semantic-warning-bg border border-semantic-warning/30 rounded-heritage text-xs text-semantic-warning flex items-center gap-2 shadow-subtle">
        <ShieldAlert className="w-5 h-5 shrink-0" />
        <span>
          <strong>Griha Saathi Safety Advisory:</strong> Never transfer token money, security deposit, or advance rent without an in-person physical walkthrough and official police verification submission. Report suspicious requests immediately.
        </span>
      </div>

      <div className="bg-white rounded-heritage-xl border border-softgrey-border shadow-card h-[680px] grid grid-cols-1 md:grid-cols-12 overflow-hidden">
        {/* Conversations Sidebar */}
        <div className="md:col-span-4 border-r border-softgrey-border flex flex-col h-full bg-ivory/50">
          <div className="p-4 border-b border-softgrey-border bg-white flex items-center justify-between">
            <h2 className="font-bold text-base text-forest flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-emerald" />
              <span>Conversations</span>
            </h2>
            <span className="text-xs bg-forest text-gold px-2 py-0.5 rounded-full font-bold">
              {conversations.length}
            </span>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-softgrey-border/60">
            {loading ? (
              <div className="p-4 text-xs text-charcoal-muted">Loading conversations...</div>
            ) : conversations.length > 0 ? (
              conversations.map((c) => {
                const isActive = c.id === activeConvId;
                const otherPartyName = user?.activeRole === 'LANDLORD' ? c.renterName : c.landlordName;
                return (
                  <button
                    key={c.id}
                    onClick={() => setActiveConvId(c.id)}
                    className={`w-full text-left p-4 transition-colors flex flex-col gap-1 min-h-[44px] ${
                      isActive ? 'bg-white border-l-4 border-emerald shadow-subtle' : 'hover:bg-ivory'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <span className="font-bold text-sm text-forest truncate">{otherPartyName}</span>
                      {c.unreadCount > 0 && (
                        <span className="bg-semantic-danger text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                          {c.unreadCount}
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-medium text-charcoal truncate">{c.propertyTitle}</p>
                    <p className="text-[11px] text-charcoal-muted truncate">{c.lastMessage || 'No messages yet'}</p>
                  </button>
                );
              })
            ) : (
              <div className="p-8 text-center text-xs text-charcoal-muted">
                No active conversations yet. Visit a property listing to connect.
              </div>
            )}
          </div>
        </div>

        {/* Message Thread Area */}
        <div className="md:col-span-8 flex flex-col h-full bg-white">
          {activeConv ? (
            <>
              {/* Header */}
              <div className="p-4 border-b border-softgrey-border flex items-center justify-between bg-white">
                <div>
                  <h3 className="font-bold text-base text-forest">
                    {user?.activeRole === 'LANDLORD' ? activeConv.renterName : activeConv.landlordName}
                  </h3>
                  <p className="text-xs text-charcoal-muted flex items-center gap-1.5 mt-0.5">
                    <Building className="w-3.5 h-3.5 text-emerald" />
                    <span>{activeConv.propertyTitle} ({activeConv.propertyLocation})</span>
                  </p>
                </div>
              </div>

              {/* Message History */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-ivory/30">
                {messages.map((m) => {
                  const isMine = m.senderId === user?.id;
                  return (
                    <div
                      key={m.id}
                      className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[75%] p-3 rounded-heritage text-sm leading-relaxed shadow-subtle ${
                          isMine
                            ? 'bg-forest text-ivory rounded-br-none'
                            : 'bg-white text-charcoal border border-softgrey-border rounded-bl-none'
                        }`}
                      >
                        <p>{m.content}</p>
                        <div
                          className={`text-[10px] mt-1 flex items-center justify-end gap-1 ${
                            isMine ? 'text-ivory/70' : 'text-charcoal-muted'
                          }`}
                        >
                          <span>{new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          {isMine && <CheckCheck className="w-3 h-3 text-gold" />}
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Input Form */}
              <form onSubmit={handleSendMessage} className="p-3 border-t border-softgrey-border bg-white flex gap-2">
                <input
                  type="text"
                  placeholder="Type your message securely..."
                  value={newText}
                  onChange={(e) => setNewText(e.target.value)}
                  className="input-heritage text-sm flex-1"
                />
                <button
                  type="submit"
                  disabled={sending || !newText.trim()}
                  className="btn-primary text-sm px-5"
                >
                  <Send className="w-4 h-4" />
                  <span className="hidden sm:inline">Send</span>
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-charcoal-muted">
              <MessageSquare className="w-12 h-12 text-softgrey-border mb-3" />
              <p className="text-sm font-semibold">Select a conversation to start chatting</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default MessagesPage;

