import React, { useState } from 'react';
import { HelpCircle, ShieldCheck, Mail, Send, CheckCircle2, ExternalLink, Lock } from 'lucide-react';
import { LAUNCH_REGIONS } from '../../constants/regions';

export function HelpAndSupportPage() {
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
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="badge-burgundy text-[11px]">Knowledge & Safety Hub</span>
          <span className="text-xs text-brass-text font-semibold">DPDP Act 2023 Guided</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold font-serif text-walnut flex items-center gap-2">
          <HelpCircle className="w-7 h-7 text-burgundy" />
          <span>Help, Legal Guidance & Safety</span>
        </h1>
        <p className="text-xs sm:text-sm text-charcoal-muted mt-1">
          Everything you need to know about secure rentals, DPDP privacy, negotiations, and state police procedures
        </p>
      </div>

      {/* FAQs */}
      <div className="bg-white p-6 sm:p-8 rounded-heritage-xl border border-softstone shadow-card space-y-4">
        <h2 className="font-serif text-lg font-bold text-walnut">Frequently Asked Questions</h2>
        <div className="space-y-4 divide-y divide-softstone pt-2">
          {faqs.map((f, i) => (
            <div key={i} className={i > 0 ? 'pt-4' : ''}>
              <h3 className="text-sm font-bold text-walnut mb-1">{f.q}</h3>
              <p className="text-xs text-charcoal-muted leading-relaxed">{f.a}</p>
            </div>
          ))}
        </div>
      </div>

      {/* State Police Links */}
      <div className="bg-ivory p-6 rounded-heritage-xl border border-softstone space-y-3 bg-jali">
        <div className="flex items-center gap-2 text-walnut font-bold text-sm">
          <ShieldCheck className="w-5 h-5 text-olive" />
          <span>Official State Police Tenant Verification Portals</span>
        </div>
        <p className="text-xs text-charcoal-muted">
          Access the authorized state portals for police clearance and tenant notification:
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-2">
          {LAUNCH_REGIONS.map((r) => (
            <a
              key={r.code}
              href={r.policePortalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-3 bg-white rounded-heritage border border-softstone hover:border-brass/60 text-xs font-semibold text-walnut flex items-center justify-between transition-colors shadow-subtle min-h-[44px]"
            >
              <span>{r.portalName}</span>
              <ExternalLink className="w-3.5 h-3.5 text-brass-text shrink-0" />
            </a>
          ))}
        </div>
      </div>

      {/* Contact Form */}
      <div className="bg-white p-6 sm:p-8 rounded-heritage-xl border border-softstone shadow-card space-y-4">
        <div className="flex items-center gap-2 text-walnut">
          <Mail className="w-5 h-5 text-burgundy" />
          <h2 className="font-serif text-lg font-bold">Submit a Support Ticket / Legal Enquiry</h2>
        </div>

        {submitted ? (
          <div className="p-6 bg-semantic-success-bg text-semantic-success rounded-heritage text-center space-y-2 border border-semantic-success-border">
            <CheckCircle2 className="w-8 h-8 mx-auto" />
            <p className="font-bold text-sm">Ticket Received!</p>
            <p className="text-xs text-charcoal-muted">Our compliance and tenant support team will respond within 4 hours.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1">Your Full Name *</label>
                <input
                  type="text"
                  required
                  value={ticket.name}
                  onChange={(e) => setTicket({ ...ticket, name: e.target.value })}
                  className="input-heritage text-sm"
                  placeholder="e.g. Priya Nair"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  value={ticket.email}
                  onChange={(e) => setTicket({ ...ticket, email: e.target.value })}
                  className="input-heritage text-sm"
                  placeholder="priya@example.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1">Subject *</label>
              <input
                type="text"
                required
                value={ticket.subject}
                onChange={(e) => setTicket({ ...ticket, subject: e.target.value })}
                className="input-heritage text-sm"
                placeholder="e.g. Police verification timeline query for Delhi"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1">Message Details *</label>
              <textarea
                rows="4"
                required
                value={ticket.message}
                onChange={(e) => setTicket({ ...ticket, message: e.target.value })}
                className="input-heritage text-xs"
                placeholder="Explain your question or grievance clearly..."
              />
            </div>

            <button type="submit" className="btn-primary text-xs flex items-center gap-2">
              <Send className="w-3.5 h-3.5 text-brass" />
              <span>Submit Support Request</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default HelpAndSupportPage;
