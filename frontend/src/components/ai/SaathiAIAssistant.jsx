import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../../contexts/AuthContext';
import { api } from '../../services/api';
import { SaathiAIBackground } from '../architectural';
import { buildLocalizedPropertyHeadline } from '../../i18n/propertyTranslator';
import {
  Sparkles,
  X,
  Send,
  Bot,
  User,
  ArrowRight,
  ExternalLink,
  Copy,
  Check,
  Building,
  Scale,
  ShieldCheck,
  AlertCircle,
  ThumbsUp,
  ThumbsDown,
  RotateCcw
} from 'lucide-react';
import { formatINR } from '../../constants/theme';

const CLASSIFICATION_LABELS = {
  officially_sourced: 'Officially sourced',
  retrieved_from_database: 'Retrieved from Griha Saathi database',
  platform_documented: 'Griha Saathi documentation',
  general_guidance: 'General informational guidance',
  requires_confirmation: 'Requires confirmation',
  insufficient_information: 'Insufficient information',
  calculated_from_user_input: 'Calculated from your inputs',
};

export function SaathiAIAssistant() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState(null);
  const navigate = useNavigate();
  const { user, isAuthenticated, activeRole } = useAuth();
  const messagesEndRef = useRef(null);

  const isLandlord = isAuthenticated && activeRole === 'LANDLORD';

  // Starter prompts tailored to role & context
  const starterPrompts = isLandlord
    ? [
        { label: 'How do I publish a rental listing?', query: 'How do I publish a rental listing on Griha Saathi?' },
        { label: 'How does tenant verification work?', query: 'How does Griha Saathi record tenant verification and consent?' },
        { label: 'How do I handle tenant counteroffers?', query: 'How do I accept or counter a tenant rental offer?' },
      ]
    : [
        { label: 'Find 2 BHK under ₹30,000', query: 'Show me 2 BHK apartments under ₹30,000' },
        { label: 'Questions to ask a landlord', query: 'What checklist of questions should I prepare for a landlord walkthrough?' },
        { label: 'How does rent negotiation work?', query: 'Explain how recorded rent negotiations work on Griha Saathi' },
      ];

  // Initialize with localized personalized greeting
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 0 || (prev.length === 1 && prev[0].id === 'welcome')) {
        return [
          {
            id: 'welcome',
            sender: 'ai',
            text: t('ai.greeting'),
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            disclaimer: true,
          },
        ];
      }
      return prev;
    });
  }, [user, lang, t]);

  // Scroll to bottom
  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSendMessage = async (textToSend = null) => {
    const text = textToSend || inputValue;
    if (!text || !text.trim() || loading) return;

    const userMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: text.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMessage]);
    if (!textToSend) setInputValue('');
    setLoading(true);
    const history = messages
      .filter((message) => message.id !== 'welcome' && (message.sender === 'user' || message.sender === 'ai'))
      .slice(-12)
      .map((message) => ({
        role: message.sender === 'user' ? 'user' : 'assistant',
        content: message.text.slice(0, 2000),
        ...(message.sender === 'ai' && message.propertyIds?.length
          ? { propertyIds: message.propertyIds.slice(0, 8) }
          : {}),
      }));

    try {
      const res = await api.askAI({
        message: text.trim(),
        history,
      });

      if (res.success && res.data) {
        const aiMessage = {
          id: (Date.now() + 1).toString(),
          sender: 'ai',
          text: res.data.reply,
          properties: res.data.properties || [],
          propertyIds: (res.data.properties || []).map((property) => property.id),
          sources: res.data.sources || [],
          classification: res.data.classification || null,
          checklist: res.data.checklist || null,
          actions: res.data.actions || [],
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          disclaimer: true,
        };
        setMessages((prev) => [...prev, aiMessage]);
      } else {
        throw new Error(res.error || 'AI assistant unavailable');
      }
    } catch (err) {
      const errorMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: err.message || 'The assistant could not complete that request. Please try again.',
        sources: err.details?.sources || [],
        classification: err.details?.sources?.length
          ? 'requires_confirmation'
          : err.code?.startsWith('LEGAL_SOURCES_') || err.code === 'PRODUCT_SOURCES_UNAVAILABLE'
            ? 'insufficient_information'
            : null,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        disclaimer: true,
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyText = (id, text) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleClearChat = () => {
    setMessages([
      {
        id: 'welcome-reset',
        sender: 'ai',
        text: 'Chat history cleared. How may I assist your rental search or tenancy management today?',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        disclaimer: true,
      },
    ]);
  };

  return (
    <>
      {/* Floating Launcher Button (positioned clear of mobile bottom nav) */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Open Saathi AI Assistant"
        className={`fixed z-40 transition-all duration-300 shadow-elevated flex items-center gap-2 rounded-full font-semibold ${
          isOpen
            ? 'bottom-24 right-4 md:bottom-6 md:right-6 bg-forest-deep text-white p-3.5 border border-brass/40'
            : 'bottom-20 right-4 md:bottom-6 md:right-6 bg-forest hover:bg-forest-deep text-white py-3 px-4 sm:px-5 border border-brass/50 hover:scale-105'
        }`}
      >
        <div className="relative">
          <Sparkles className="w-5 h-5 text-brass animate-pulse" />
        </div>
        {!isOpen && (
          <span className="text-xs sm:text-sm font-sans tracking-wide">
            {t('ai.assistantName')}
          </span>
        )}
      </button>

      {/* Assistant Modal / Slide-out Panel */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="saathi-ai-title"
          className="fixed inset-0 sm:inset-auto sm:bottom-20 sm:right-6 z-50 w-full sm:w-[420px] sm:max-h-[640px] h-full sm:h-[640px] bg-white sm:rounded-heritage-xl border border-sand shadow-modal flex flex-col overflow-hidden animate-fade-in"
        >
          {/* Layer 1: Clean Solid Background */}
          <SaathiAIBackground />

          {/* Layer 2: Assistant Header */}
          <div className="relative z-10 p-4 border-b border-sand bg-ivory/95 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-forest text-white flex items-center justify-center shadow-xs">
                <Bot className="w-5 h-5 text-brass" />
              </div>
              <div>
                <h3 id="saathi-ai-title" className="font-serif font-bold text-sm sm:text-base text-walnut flex items-center gap-1.5 leading-none">
                  <span>{t('ai.assistantName')}</span>
                  <span className="text-[10px] font-sans font-semibold px-2 py-0.5 rounded-full bg-forest/10 text-forest border border-forest/20">
                    {t('ai.assistantRole')}
                  </span>
                </h3>
                <p className="text-[11px] text-muted mt-1">{t('ai.assistantSummary')}</p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={handleClearChat}
                title="Clear conversation"
                className="p-2 text-muted hover:text-walnut rounded-heritage transition-colors"
                aria-label="Clear chat"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-2 text-graphite hover:text-terracotta rounded-heritage transition-colors"
                aria-label="Close assistant"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Layer 2: Message History Stream */}
          <div className="relative z-10 flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex gap-2.5 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {m.sender === 'ai' && (
                  <div className="w-7 h-7 rounded-full bg-forest/10 text-forest flex items-center justify-center shrink-0 mt-0.5">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div className={`max-w-[85%] space-y-2 ${m.sender === 'user' ? 'text-right' : 'text-left'}`}>
                  <div
                    className={`p-3.5 rounded-heritage text-xs sm:text-sm leading-relaxed shadow-xs whitespace-pre-line ${
                      m.sender === 'user'
                        ? 'bg-forest text-white rounded-tr-none'
                        : 'bg-white text-graphite border border-sand rounded-tl-none font-sans'
                    }`}
                  >
                    {m.classification && (
                      <div className="mb-2 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-forest">
                        {m.classification === 'officially_sourced'
                          ? <Scale className="w-3 h-3" />
                          : m.classification === 'retrieved_from_database'
                            ? <Building className="w-3 h-3" />
                            : m.classification === 'requires_confirmation' || m.classification === 'insufficient_information'
                              ? <AlertCircle className="w-3 h-3" />
                              : <ShieldCheck className="w-3 h-3" />}
                        <span>{CLASSIFICATION_LABELS[m.classification] || 'Assistant response'}</span>
                      </div>
                    )}
                    {m.text}

                    {m.sources && m.sources.length > 0 && (
                      <div className="mt-3 space-y-2 border-t border-sand pt-3 text-left">
                        <p className="text-[10px] font-semibold uppercase tracking-wide text-muted">Sources and evidence</p>
                        {m.sources.map((source) => {
                          const isPropertyLink = source.url?.startsWith('/');
                          const isOfficialLink = source.url?.startsWith('https://');
                          const href = isPropertyLink || isOfficialLink
                            ? source.url
                            : api.getAssistantSourceUrl(source.id);
                          return (
                            <div key={source.id} className="rounded-heritage border border-sand bg-ivory p-2.5">
                              <div className="flex items-start gap-2">
                                {source.type === 'OFFICIAL_LEGAL'
                                  ? <Scale className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brass" />
                                  : source.type === 'PROPERTY'
                                    ? <Building className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest" />
                                    : <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest" />}
                                <div className="min-w-0 flex-1">
                                  {isPropertyLink ? (
                                    <Link to={href} onClick={() => setIsOpen(false)} className="text-[11px] font-semibold text-forest hover:underline">
                                      {source.title}
                                    </Link>
                                  ) : (
                                    <a
                                      href={href}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="text-[11px] font-semibold text-forest hover:underline"
                                    >
                                      {source.title}
                                      {isOfficialLink && <ExternalLink className="ml-1 inline h-3 w-3" />}
                                    </a>
                                  )}
                                  <p className="mt-0.5 text-[10px] text-muted">
                                    {source.issuer}
                                    {source.jurisdiction ? ` • ${source.jurisdiction}` : ''}
                                    {source.reference ? ` • ${source.reference}` : ''}
                                  </p>
                                  {(source.publishedAt || source.lastCheckedAt || source.freshness) && (
                                    <p className="mt-0.5 text-[10px] text-muted">
                                      {source.publishedAt
                                        ? `Published: ${new Date(source.publishedAt).toLocaleDateString()} • `
                                        : ''}
                                      {source.lastCheckedAt
                                        ? `Last checked: ${new Date(source.lastCheckedAt).toLocaleDateString()}`
                                        : `Freshness: ${source.freshness}`}
                                    </p>
                                  )}
                                  {source.excerpt && (
                                    <details className="mt-1 text-[10px] text-graphite">
                                      <summary className="cursor-pointer text-forest">View evidence excerpt</summary>
                                      <p className="mt-1 whitespace-pre-line">{source.excerpt}</p>
                                    </details>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Grounded Property Cards */}
                    {m.properties && m.properties.length > 0 && (
                      <div className="space-y-2.5 mt-3 pt-3 border-t border-sand text-left">
                        {m.properties.map((p) => (
                          <div
                            key={p.id}
                            className="p-2.5 rounded-heritage bg-ivory border border-sand space-y-1.5"
                          >
                            <div className="flex justify-between items-start gap-2">
                              <span className="font-serif font-bold text-xs text-walnut line-clamp-1">{buildLocalizedPropertyHeadline(p, lang)}</span>
                              <span className="font-bold text-forest text-xs tabular-nums shrink-0">
                                {formatINR(p.monthlyRentRupees)} {t('property.perMonth')}
                              </span>
                            </div>
                            <p className="text-[11px] text-muted">
                              {p.bedrooms} {t('property.bhk')} • {p.location?.locality}, {p.location?.city}
                            </p>
                            <p className="text-[10px] text-muted">
                              Deposit: {formatINR(p.securityDepositRupees)}
                              {p.maintenanceRupees > 0 ? ` • Maintenance: ${formatINR(p.maintenanceRupees)}` : ''}
                              {p.carpetAreaSqft ? ` • ${p.carpetAreaSqft} sq ft` : ''}
                            </p>
                            {p.amenities?.length > 0 && (
                              <p className="text-[10px] text-muted line-clamp-2">
                                Amenities: {p.amenities.join(', ')}
                              </p>
                            )}
                            <p className="text-[10px] text-muted">
                              {p.verificationStatus?.replace(/_/g, ' ')} • {p.availabilityStatus?.replace(/_/g, ' ')}
                            </p>
                            <Link
                              to={`/properties/${p.id}`}
                              onClick={() => setIsOpen(false)}
                              className="text-[11px] font-semibold text-forest hover:text-forest-deep inline-flex items-center gap-1 pt-0.5"
                            >
                              <span>{t('property.inspectHome')}</span>
                              <ArrowRight className="w-3 h-3" />
                            </Link>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Structured Checklist with 1-Click Copy */}
                    {m.checklist && (
                      <div className="mt-3 pt-3 border-t border-sand space-y-2">
                        <div className="p-3 bg-ivory rounded-heritage border border-sand text-xs text-graphite font-mono leading-relaxed whitespace-pre-line text-left">
                          {m.checklist}
                        </div>
                        <button
                          onClick={() => handleCopyText(m.id, m.checklist)}
                          className="btn-secondary btn-sm text-xs inline-flex items-center gap-1.5 w-full justify-center"
                        >
                          {copiedId === m.id ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-forest" />
                              <span>Copied to Clipboard!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5 text-muted" />
                              <span>Copy Checklist</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}

                    {/* Actionable Platform Navigation Buttons */}
                    {m.actions && (
                      <div className="flex flex-wrap gap-2 mt-3 pt-2 border-t border-sand">
                        {m.actions.map((act, i) => (
                          <button
                            key={i}
                            onClick={() => {
                              navigate(act.path);
                              setIsOpen(false);
                            }}
                            className="btn-secondary btn-sm text-xs inline-flex items-center gap-1.5"
                          >
                            <span>{act.label}</span>
                            <ArrowRight className="w-3 h-3 text-forest" />
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Timestamp & Disclaimer */}
                  <div className="flex items-center gap-2 text-[10px] text-muted px-1">
                    <span>{m.timestamp}</span>
                    {m.disclaimer && (
                      <span>• AI assistant can make mistakes. Verify rental terms directly.</span>
                    )}
                  </div>
                </div>

                {m.sender === 'user' && (
                  <div className="w-7 h-7 rounded-full bg-walnut text-white flex items-center justify-center shrink-0 mt-0.5 text-xs font-bold">
                    {user?.fullName ? user.fullName[0].toUpperCase() : 'U'}
                  </div>
                )}
              </div>
            ))}

            {/* Typing Loader */}
            {loading && (
              <div className="flex gap-2.5 items-center text-muted text-xs p-2">
                <Bot className="w-4 h-4 text-forest animate-bounce" />
                <span>Saathi AI is reviewing your question...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Starter Prompts Strip */}
          <div className="relative z-10 px-3 py-2 bg-ivory border-t border-sand overflow-x-auto flex gap-2 shrink-0">
            {starterPrompts.map((p, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(p.query)}
                disabled={loading}
                className="whitespace-nowrap px-3 py-1.5 rounded-full text-[11px] font-medium bg-white text-graphite border border-sand hover:border-forest hover:text-forest transition-colors shadow-2xs shrink-0"
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Input Box */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="relative z-10 p-3 bg-white border-t border-sand flex items-center gap-2"
          >
            <input
              type="text"
              placeholder={t('ai.placeholder')}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              disabled={loading}
              className="flex-1 px-3.5 py-2 text-xs sm:text-sm bg-ivory rounded-heritage border border-sand focus:border-forest outline-none font-medium text-graphite placeholder-muted/60"
            />
            <button
              type="submit"
              disabled={loading || !inputValue.trim()}
              className="btn-primary !p-2.5 !min-h-[40px] shrink-0"
              aria-label={t('ai.send')}
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}

export default SaathiAIAssistant;
