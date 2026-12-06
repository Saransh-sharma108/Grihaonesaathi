import React, { useState, useEffect, useRef } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../services/api';
import { MessagingBackground } from '../../components/architectural';
import { getLocaleTag } from '../../i18n/propertyTranslator';
import {
  MessageSquare,
  Send,
  Building,
  User,
  ShieldCheck,
  Scale,
  ShieldAlert,
  Clock,
  CheckCheck,
  Check,
  ArrowLeft
} from 'lucide-react';
import { formatINR } from '../../constants/theme';

export function MessagesPage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const { user } = useAuth();
  const location = useLocation();
  const [conversations, setConversations] = useState([]);
  const [activeConvId, setActiveConvId] = useState(location.state?.conversationId || null);
  const [messages, setMessages] = useState([]);
  const [newText, setNewText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [messageError, setMessageError] = useState(null);
  const [mobileThreadOpen, setMobileThreadOpen] = useState(!!location.state?.conversationId);
  const messagesEndRef = useRef(null);

  // Poll intervals & cleanups
  useEffect(() => {
    let active = true;
    let firstLoad = true;

    async function loadConversations() {
      try {
        const res = await api.getUserConversations();
        if (active && res.success && res.data) {
          setConversations(res.data);
          setActiveConvId((current) => current || res.data[0]?.id || null);
        }
      } catch (err) {
        if (active) console.error('Failed to load conversations:', err);
      } finally {
        if (active && firstLoad) {
          setLoading(false);
          firstLoad = false;
        }
      }
    }
    loadConversations();
    const interval = setInterval(loadConversations, 5000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  // Poll active thread messages
  useEffect(() => {
    if (!activeConvId) return;
    let isMounted = true;

    async function loadThread() {
      try {
        const res = await api.getConversationMessages(activeConvId);
        if (isMounted && res.success && res.data) {
          setMessages(res.data);
        }
      } catch (err) {
        console.error('Failed to load messages for thread:', err);
      }
    }

    loadThread();
    const interval = setInterval(loadThread, 5000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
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
    setMessageError(null);

    try {
      const res = await api.sendMessage(activeConvId, contentToSend);
      if (res.success && res.data) {
        setMessages((prev) => [...prev.filter((message) => message.id !== res.data.id), res.data]);
        setConversations((prev) => prev.map((conversation) => (
          conversation.id === activeConvId
            ? { ...conversation, lastMessage: res.data.content, lastMessageTime: res.data.createdAt }
            : conversation
        )));
        setNewText('');
      }
    } catch (err) {
      console.error('Failed to send message:', err);
      setMessageError(err.message || 'Message could not be sent. Please try again.');
    } finally {
      setSending(false);
    }
  };

  const activeConv = conversations.find((c) => c.id === activeConvId);

  return (
    <div className="relative min-h-screen">
      <MessagingBackground />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-4">
      {/* Title */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="badge-verified text-[11px]">{t('messages.badgeDirect')}</span>
            <span className="text-xs text-brass-text font-semibold">{t('messages.badgeLogged')}</span>
          </div>
          <h1 className="font-serif text-2xl font-bold text-walnut">
            {t('messages.title')}
          </h1>
        </div>
      </div>

      {/* Safety & Fraud Advisory Banner */}
      <div className="p-3.5 bg-terracotta/10 border border-terracotta/30 rounded-heritage text-xs text-terracotta flex items-start sm:items-center gap-3 shadow-subtle">
        <ShieldAlert className="w-5 h-5 shrink-0 text-terracotta mt-0.5 sm:mt-0" />
        <span>
          <strong>{t('messages.advisoryPrefix')}</strong> {t('messages.advisoryBody')}
        </span>
      </div>

      {/* Two-Pane Messaging Container */}
      <div className="bg-white rounded-heritage-xl border border-sand shadow-card h-[680px] grid grid-cols-1 md:grid-cols-12 overflow-hidden">
        {/* Left Conversations Sidebar */}
        <div className={`md:col-span-4 border-r border-sand flex flex-col h-full bg-ivory/40 ${mobileThreadOpen ? 'hidden md:flex' : 'flex'}`}>
          <div className="p-4 border-b border-sand bg-white flex items-center justify-between">
            <h2 className="font-serif font-bold text-base text-walnut flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-forest" />
              <span>{t('messages.inbox')}</span>
            </h2>
            <span className="text-xs bg-forest/10 text-forest border border-forest/20 px-2.5 py-0.5 rounded-full font-bold">
              {conversations.length}
            </span>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-sand">
            {loading ? (
              <div className="p-4 text-xs text-muted">{t('messages.loading')}</div>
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
                        ? 'bg-white border-l-4 border-forest shadow-subtle' 
                        : 'hover:bg-ivory'
                    }`}
                  >
                    <div className="flex justify-between items-start">
                      <span className="font-sans font-bold text-sm text-walnut truncate">{otherPartyName}</span>
                      {c.unreadCount > 0 && (
                        <span className="bg-forest text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                          {c.unreadCount}
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-semibold text-graphite truncate">{c.propertyTitle}</p>
                    <p className="text-[11px] text-muted truncate">{c.lastMessage || t('messages.noMessagesYet')}</p>
                  </button>
                );
              })
            ) : (
              <div className="p-8 text-center text-xs text-muted">
                {t('messages.noConversations')}
              </div>
            )}
          </div>
        </div>

        {/* Right Message Thread Area */}
        <div className={`md:col-span-8 flex flex-col h-full bg-white ${!mobileThreadOpen ? 'hidden md:flex' : 'flex'}`}>
          {activeConv ? (
            <>
              {/* Context Bar Header */}
              <div className="p-4 border-b border-sand flex items-center justify-between bg-white">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setMobileThreadOpen(false)}
                    className="md:hidden p-2 text-graphite hover:bg-ivory rounded-heritage"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <div>
                    <h3 className="font-serif font-bold text-base text-walnut">
                      {user?.activeRole === 'LANDLORD' ? activeConv.renterName : activeConv.landlordName}
                    </h3>
                    <p className="text-xs text-muted flex items-center gap-1.5 mt-0.5">
                      <Building className="w-3.5 h-3.5 text-forest shrink-0" />
                      <span className="truncate max-w-[280px] sm:max-w-md">{activeConv.propertyTitle}</span>
                    </p>
                  </div>
                </div>

                <Link
                  to={`/properties/${activeConv.propertyId}`}
                  className="btn-secondary text-xs !py-1.5 !px-3 shrink-0"
                >
                  {t('messages.viewListing')}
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
                      <span className={`mb-1 text-[10px] font-semibold ${isMine ? 'text-brass-text' : 'text-muted'}`}>
                        {isMine ? t('messages.you', 'You') : m.senderName}
                      </span>
                      <div
                        className={`max-w-[80%] sm:max-w-[70%] p-3.5 rounded-heritage text-sm leading-relaxed shadow-subtle ${
                          isMine
                            ? 'bg-forest text-white rounded-br-none'
                            : 'bg-white text-graphite border border-sand rounded-bl-none'
                        }`}
                      >
                        <p>{m.content}</p>
                        <div
                          className={`text-[10px] mt-1.5 flex items-center justify-end gap-1 ${
                            isMine ? 'text-ivory/80' : 'text-muted'
                          }`}
                        >
                          <span>{new Date(m.createdAt).toLocaleTimeString(getLocaleTag(lang), { hour: '2-digit', minute: '2-digit' })}</span>
                          {isMine && (
                            <>
                              <span>{m.isRead ? t('messages.readStatus', 'Read') : t('messages.sentStatus', 'Sent')}</span>
                              {m.isRead
                                ? <CheckCheck className="w-3.5 h-3.5 text-brass" aria-label={t('messages.readStatus', 'Read')} />
                                : <Check className="w-3.5 h-3.5 text-ivory/80" aria-label={t('messages.sentStatus', 'Sent')} />}
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Input Form */}
              <form onSubmit={handleSendMessage} className="p-3.5 border-t border-sand bg-white flex gap-2">
                <input
                  type="text"
                  placeholder={t('messages.inputPlaceholder')}
                  value={newText}
                  maxLength={2000}
                  onChange={(e) => {
                    setNewText(e.target.value);
                    setMessageError(null);
                  }}
                  className="input-heritage text-sm flex-1"
                />
                <button
                  type="submit"
                  disabled={sending || !newText.trim()}
                  className="btn-primary !px-4 !py-2 shrink-0"
                  aria-label={t('messages.sendAria')}
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
              {messageError && (
                <p className="px-4 pb-3 text-xs text-terracotta" role="alert">{messageError}</p>
              )}
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-muted">
              <MessageSquare className="w-12 h-12 text-sand mb-3" />
              <p className="font-sans font-bold text-base text-walnut">{t('messages.selectConversationTitle')}</p>
              <p className="text-xs max-w-sm mt-1">
                {t('messages.selectConversationDesc')}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  </div>
  );
}

export default MessagesPage;
