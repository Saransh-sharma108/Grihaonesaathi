import React, { useState } from 'react';
import { HelpCircle, ShieldCheck, Mail, Send, CheckCircle2, ExternalLink } from 'lucide-react';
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
      a: 'Renters can submit an offer on any active listing. The landlord can accept, reject, or submit a counteroffer. Offers are turn-based with a 48-hour response window. Accepting an offer snapshots terms and immediately creates an immutable rental deal.',
    },
    {
      q: 'Is tenant police verification mandatory?',
      a: 'Yes, in our launch states (Delhi, Haryana, Punjab, Himachal Pradesh, and Jammu & Kashmir), state police regulations require landlords to notify police stations of incoming tenants. Griha Saathi assists in preparing the official dossier and capturing tenant informed consent under the DPDP Act 2023.',
    },
    {
      q: 'Does Griha Saathi issue police verification certificates directly?',
      a: 'No. Legally honest disclosure: Griha Saathi is a private technology platform. We assist in preparing the official application and recording official portal references. Police clearance certificates are exclusively issued by state police authorities.',
    },
    {
      q: 'How is my Aadhaar number protected?',
      a: 'Under UIDAI regulations and our cybersecurity policy, Griha Saathi never stores 12-digit plaintext Aadhaar numbers. Only masked copies (XXXX-XXXX-1234) are accepted, and documents are stored with AES-256 envelope encryption.',
    },
    {
      q: 'What are the stamp duty rules for my lease agreement?',
      a: 'Standard residential agreements for 11 months typically require ₹100 or ₹500 non-judicial stamp paper / e-stamp depending on the state. Leases exceeding 11 months require formal registration at the Sub-Registrar office under the Registration Act 1908.',
    },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div>
        <h1 className="text-3xl font-bold font-display text-forest flex items-center gap-2">
          <HelpCircle className="w-8 h-8 text-emerald" />
          <span>Help, Legal Guidance & Support</span>
        </h1>
        <p className="text-sm text-charcoal-muted mt-1">
          Everything you need to know about secure rentals, DPDP privacy, negotiations, and state police procedures
        </p>
      </div>

      {/* FAQs */}
      <div className="bg-white p-6 sm:p-8 rounded-heritage-xl border border-softgrey-border shadow-card space-y-4">
        <h2 className="text-lg font-bold text-forest">Frequently Asked Questions</h2>
        <div className="space-y-4 divide-y divide-softgrey-border pt-2">
          {faqs.map((f, i) => (
            <div key={i} className={i > 0 ? 'pt-4' : ''}>
              <h3 className="text-sm font-bold text-charcoal mb-1">{f.q}</h3>
              <p className="text-xs text-charcoal-muted leading-relaxed">{f.a}</p>
            </div>
          ))}
        </div>
      </div>

      {/* State Police Links */}
      <div className="bg-ivory p-6 rounded-heritage-xl border border-softgrey-border space-y-3">
        <div className="flex items-center gap-2 text-forest font-bold text-sm">
          <ShieldCheck className="w-5 h-5 text-emerald" />
          <span>Official State Police Tenant Verification Portals</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-2">
          {LAUNCH_REGIONS.map((r) => (
            <a
              key={r.code}
              href={r.policePortalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-3 bg-white rounded-heritage border border-softgrey-border hover:border-emerald text-xs font-semibold text-forest flex items-center justify-between transition-colors shadow-subtle min-h-[44px]"
            >
              <span>{r.portalName}</span>
              <ExternalLink className="w-3.5 h-3.5 text-emerald shrink-0" />
            </a>
          ))}
        </div>
      </div>

      {/* Contact Form */}
      <div className="bg-white p-6 sm:p-8 rounded-heritage-xl border border-softgrey-border shadow-card space-y-4">
        <div className="flex items-center gap-2 text-forest">
          <Mail className="w-5 h-5 text-emerald" />
          <h2 className="text-lg font-bold">Submit a Support Ticket / Legal Enquiry</h2>
        </div>

        {submitted ? (
          <div className="p-6 bg-semantic-success-bg text-semantic-success rounded-heritage text-center space-y-2">
            <CheckCircle2 className="w-8 h-8 mx-auto" />
            <p className="font-bold text-sm">Ticket Received!</p>
            <p className="text-xs text-charcoal-muted">Our compliance and tenant support team will respond within 4 hours.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1">Your Full Name *</label>
                <input
                  type="text"
                  required
                  value={ticket.name}
                  onChange={(e) => setTicket({ ...ticket, name: e.target.value })}
                  className="input-heritage text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  value={ticket.email}
                  onChange={(e) => setTicket({ ...ticket, email: e.target.value })}
                  className="input-heritage text-xs"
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
                className="input-heritage text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-charcoal mb-1">Message Description *</label>
              <textarea
                rows="4"
                required
                value={ticket.message}
                onChange={(e) => setTicket({ ...ticket, message: e.target.value })}
                className="input-heritage text-xs"
              />
            </div>

            <button type="submit" className="btn-primary text-xs px-6 py-2.5 flex items-center gap-2">
              <Send className="w-3.5 h-3.5" />
              <span>Submit Ticket</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default HelpAndSupportPage;

