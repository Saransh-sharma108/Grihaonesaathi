import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { HelpCircle, ShieldCheck, Mail, Send, CheckCircle2, ExternalLink, Lock } from 'lucide-react';
import { LAUNCH_REGIONS } from '../../constants/regions';
import { translateStateName } from '../../i18n/propertyTranslator';

export function HelpAndSupportPage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const [ticket, setTicket] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setTicket({ name: '', email: '', subject: '', message: '' });
      setSubmitted(false);
    }, 4000);
  };

  const faqs = [
    {
      q: 'How does rent negotiation work on Griha Saathi?',
      a: 'Renters can propose monthly rent, security deposit, and move-in dates on any active listing. The landlord can accept, decline, or submit a counteroffer. Offers are turn-based with transparent history tracking. Accepting an offer snapshots terms and immediately creates an immutable rental deal.',
    },
    {
      q: 'Is tenant police verification mandatory?',
      a: 'Yes, in our launch states (Delhi, Haryana, Punjab, Himachal Pradesh, and Jammu & Kashmir), state police regulations require landlords to notify police stations of incoming tenants. Griha Saathi assists in preparing the official dossier and capturing tenant informed consent under the DPDP Act 2023.',
    },
    {
      q: 'Does Griha Saathi issue police verification certificates directly?',
      a: 'No. Legally honest disclosure: Griha Saathi is a private technology platform. We assist in preparing the official application and recording official portal references. Police clearance certificates are exclusively issued by authorized state police departments.',
    },
    {
      q: 'How is my Aadhaar number protected?',
      a: 'Under UIDAI regulations and our DPDP Act 2023 compliance policy, Griha Saathi never stores 12-digit plaintext Aadhaar numbers. Only masked copies (XXXX-XXXX-1234) are accepted, and documents are stored with AES-256 envelope encryption.',
    },
    {
      q: 'What are the stamp duty rules for my lease agreement?',
      a: 'Standard residential agreements for 11 months typically require ₹100 or ₹500 non-judicial stamp paper / e-stamp depending on the state. Leases exceeding 11 months require formal registration at the Sub-Registrar office under the Registration Act 1908.',
    },
  ];

  return (
    <div className="min-h-screen bg-ivory text-graphite py-8 sm:py-12">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="badge-verified text-[11px] font-semibold">{t('nav.help')}</span>
            <span className="text-xs text-brass-text font-medium">{t('brand.dpdpCompliant')}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold font-serif text-walnut flex items-center gap-2.5">
            <HelpCircle className="w-7 h-7 text-forest" />
            <span>{t('help.title')}</span>
          </h1>
          <p className="text-xs sm:text-sm text-muted mt-1">
            {t('help.subtitle')}
          </p>
        </div>

        {/* FAQs */}
        <div className="bg-white p-6 sm:p-8 rounded-heritage-xl border border-sand shadow-card space-y-4">
          <h2 className="font-serif text-lg font-bold text-walnut">Frequently Asked Questions</h2>
          <div className="space-y-4 divide-y divide-sand pt-2">
            {faqs.map((f, i) => (
              <div key={i} className={i > 0 ? 'pt-4' : ''}>
                <h3 className="text-sm font-bold text-walnut mb-1.5">{f.q}</h3>
                <p className="text-xs sm:text-sm text-muted leading-relaxed">{f.a}</p>
              </div>
            ))}
          </div>
        </div>

        {/* State Police Links */}
        <div className="bg-white p-6 sm:p-8 rounded-heritage-xl border border-sand shadow-card space-y-4">
          <div className="flex items-center gap-2.5 text-walnut font-bold text-sm sm:text-base font-serif">
            <ShieldCheck className="w-5 h-5 text-forest" />
            <span>{t('verification.title')}</span>
          </div>
          <p className="text-xs sm:text-sm text-muted">
            {t('verification.subtitle')}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-2">
            {LAUNCH_REGIONS.map((r) => (
              <a
                key={r.code}
                href={r.policePortalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-3.5 bg-ivory rounded-heritage border border-sand hover:border-brass text-xs font-semibold text-graphite flex items-center justify-between transition-colors shadow-subtle min-h-[44px] group"
              >
                <span className="group-hover:text-forest transition-colors">{translateStateName(r.name, lang)} — {r.portalName}</span>
                <ExternalLink className="w-3.5 h-3.5 text-brass shrink-0" />
              </a>
            ))}
          </div>
        </div>

        {/* Contact Form */}
        <div className="bg-white p-6 sm:p-8 rounded-heritage-xl border border-sand shadow-card space-y-4">
          <div className="flex items-center gap-2.5 text-walnut">
            <Mail className="w-5 h-5 text-forest" />
            <h2 className="font-serif text-lg font-bold">{t('help.title')}</h2>
          </div>

          {submitted ? (
            <div className="p-6 bg-forest/10 text-forest rounded-heritage text-center space-y-2 border border-forest/25">
              <CheckCircle2 className="w-8 h-8 mx-auto" />
              <p className="font-bold text-sm">{t('common.confirm')} ✓</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-graphite mb-1">{t('auth.fullNameLabel')} *</label>
                  <input
                    type="text"
                    required
                    value={ticket.name}
                    onChange={(e) => setTicket({ ...ticket, name: e.target.value })}
                    className="input-heritage text-sm"
                    placeholder={t('auth.fullNamePlaceholder')}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-graphite mb-1">{t('auth.emailLabel')} *</label>
                  <input
                    type="email"
                    required
                    value={ticket.email}
                    onChange={(e) => setTicket({ ...ticket, email: e.target.value })}
                    className="input-heritage text-sm"
                    placeholder={t('auth.emailPlaceholder')}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-graphite mb-1">{t('nav.enquiries')} *</label>
                <input
                  type="text"
                  required
                  value={ticket.subject}
                  onChange={(e) => setTicket({ ...ticket, subject: e.target.value })}
                  className="input-heritage text-sm"
                  placeholder={t('ai.placeholder')}
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-graphite mb-1">{t('nav.messages')} *</label>
                <textarea
                  rows="4"
                  required
                  value={ticket.message}
                  onChange={(e) => setTicket({ ...ticket, message: e.target.value })}
                  className="input-heritage text-xs"
                  placeholder={t('ai.placeholder')}
                />
              </div>

              <button type="submit" className="btn-primary text-xs flex items-center gap-2 cursor-pointer shadow-subtle hover:shadow-card">
                <Send className="w-3.5 h-3.5 text-brass" />
                <span>{t('common.submit')}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default HelpAndSupportPage;
