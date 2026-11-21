import React, { useState, useEffect, useRef } from 'react';
import { api } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { MessageSquare, Send, ShieldAlert, CheckCheck, Clock, Building, ArrowLeft, Lock } from 'lucide-react';
import { io } from 'socket.io-client';
import { Link } from 'react-router-dom';

export function MessagesPage() {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [activeConvId, setActiveConvId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newText, setNewText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [mobileThreadOpen, setMobileThreadOpen] = useState(false);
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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-4">
      {/* Title */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="badge-burgundy text-[11px]">Direct Communication</span>
            <span className="text-xs text-brass-text font-semibold">End-to-End Logged</span>
          </div>
          <h1 className="font-serif text-2xl font-bold text-walnut">
            Messages & Communication
          </h1>
        </div>
      </div>

      {/* Safety & Fraud Advisory Banner */}
      <div className="p-3.5 bg-semantic-warning-bg border border-semantic-warning-border rounded-heritage text-xs text-semantic-warning flex items-start sm:items-center gap-3 shadow-subtle">
        <ShieldAlert className="w-5 h-5 shrink-0 text-semantic-warning mt-0.5 sm:mt-0" />
        <span>
          <strong>Griha Saathi Safety Advisory:</strong> Never transfer advance rent, token money, or security deposits outside official records without an in-person physical walkthrough and assisted police verification submission.
        </span>
      </div>

      {/* Two-Pane Messaging Container */}
      <div className="bg-white rounded-heritage-xl border border-softstone shadow-card h-[680px] grid grid-cols-1 md:grid-cols-12 overflow-hidden">
        {/* Left Conversations Sidebar */}
        <div className={`md:col-span-4 border-r border-softstone flex flex-col h-full bg-ivory/40 ${mobileThreadOpen ? 'hidden md:flex' : 'flex'}`}>
          <div className="p-4 border-b border-softstone bg-white flex items-center justify-between">
            <h2 className="font-serif font-bold text-base text-walnut flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-burgundy" />
              <span>Inbox</span>
            </h2>
            <span className="text-xs bg-burgundy/10 text-burgundy border border-burgundy/20 px-2.5 py-0.5 rounded-full font-bold">
              {conversations.length}
            </span>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-softstone">
            {loading ? (
              <div className="p-4 text-xs text-charcoal-muted">Loading conversations...</div>
            ) : conversations.length > 0 ? (
              conversations.map((c) => {
                const isActive = c.id === activeConvId;
                const otherPartyName = user?.activeRole === 'LANDLORD' ? c.renterName : c.landlordName;
                return (
                  <button
                    key={c.id}
                    onClick={() => {
                      setActiveConvId(c.id);
                      setMobileThreadOpen(true);
                    }}
                    className={`w-full text-left p-4 transition-colors flex flex-col gap-1 min-h-[44px] ${
                      isActive 
                        ? 'bg-white border-l-4 border-burgundy shadow-subtle' 
                        : 'hover:bg-ivory'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <span className="font-serif font-bold text-sm text-walnut truncate">{otherPartyName}</span>
                      {c.unreadCount > 0 && (
                        <span className="bg-burgundy text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                          {c.unreadCount}
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-semibold text-charcoal truncate">{c.propertyTitle}</p>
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

        {/* Right Message Thread Area */}
        <div className={`md:col-span-8 flex flex-col h-full bg-white ${!mobileThreadOpen ? 'hidden md:flex' : 'flex'}`}>
          {activeConv ? (
            <>
              {/* Context Bar Header */}
              <div className="p-4 border-b border-softstone flex items-center justify-between bg-white">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setMobileThreadOpen(false)}
                    className="md:hidden p-2 text-charcoal hover:bg-ivory rounded-heritage"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <div>
                    <h3 className="font-serif font-bold text-base text-walnut">
                      {user?.activeRole === 'LANDLORD' ? activeConv.renterName : activeConv.landlordName}
                    </h3>
                    <p className="text-xs text-charcoal-muted flex items-center gap-1.5 mt-0.5">
                      <Building className="w-3.5 h-3.5 text-olive shrink-0" />
                      <span className="truncate max-w-[280px] sm:max-w-md">{activeConv.propertyTitle}</span>
                    </p>
                  </div>
                </div>

                <Link
                  to={`/properties/${activeConv.propertyId}`}
                  className="btn-secondary text-xs !py-1.5 !px-3 shrink-0"
                >
                  View Listing
                </Link>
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
                        className={`max-w-[80%] sm:max-w-[70%] p-3.5 rounded-heritage text-sm leading-relaxed shadow-subtle ${
                          isMine
                            ? 'bg-burgundy text-white rounded-br-none'
                            : 'bg-white text-charcoal border border-softstone rounded-bl-none'
                        }`}
                      >
                        <p>{m.content}</p>
                        <div
                          className={`text-[10px] mt-1.5 flex items-center justify-end gap-1 ${
                            isMine ? 'text-ivory/80' : 'text-charcoal-muted'
                          }`}
                        >
                          <span>{new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          {isMine && <CheckCheck className="w-3.5 h-3.5 text-brass" />}
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Input Form */}
              <form onSubmit={handleSendMessage} className="p-3.5 border-t border-softstone bg-white flex gap-2">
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
                  <Send className="w-4 h-4 text-brass" />
                  <span className="hidden sm:inline">Send</span>
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-charcoal-muted">
              <MessageSquare className="w-12 h-12 text-brass/40 mb-3" />
              <p className="font-serif font-bold text-base text-walnut">Select a conversation to start chatting</p>
              <p className="text-xs text-charcoal-muted mt-1">Connect directly with verified landlords and renters</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default MessagesPage;
