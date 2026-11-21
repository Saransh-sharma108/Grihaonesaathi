import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, MapPin, Building, Lock, ExternalLink } from 'lucide-react';
import { LAUNCH_REGIONS } from '../../constants/regions';

export function Footer() {
  return (
    <footer className="bg-forest text-ivory pt-16 pb-12 border-t-4 border-gold">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand & Purpose */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-heritage bg-forest-dark border border-gold/40 flex items-center justify-center text-gold">
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 21h18" />
                  <path d="M5 21V11a7 7 0 0 1 14 0v10" />
                  <path d="M9 21V13a3 3 0 0 1 6 0v8" />
                  <circle cx="12" cy="7" r="1" fill="#C6A66B" />
                </svg>
              </div>
              <span className="font-display font-bold text-2xl tracking-wider text-ivory">
                GRIHA SAATHI
              </span>
            </div>
            <p className="text-sm text-ivory/80 leading-relaxed pr-6">
              Griha Saathi (गृह साथी) is India’s dedicated digital rental ecosystem uniting renters and landlords through verified trust, recorded transparent negotiations, and official police verification assistance.
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-forest-dark text-gold border border-gold/30">
                <Lock className="w-3.5 h-3.5" />
                DPDP Act 2023 Compliant
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-forest-dark text-emerald-light border border-emerald/40">
                <ShieldCheck className="w-3.5 h-3.5" />
                Official Police Verification Support
              </span>
            </div>
          </div>

          {/* Launch Regions */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-gold mb-4 flex items-center gap-2">
              <MapPin className="w-4 h-4" />
              Launch Regions
            </h3>
            <ul className="space-y-2 text-sm text-ivory/80">
              {LAUNCH_REGIONS.map((r) => (
                <li key={r.code} className="hover:text-gold transition-colors">
                  <Link to={`/search?state=${encodeURIComponent(r.name)}`}>
                    {r.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Navigation & Services */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-gold mb-4 flex items-center gap-2">
              <Building className="w-4 h-4" />
              Ecosystem
            </h3>
            <ul className="space-y-2 text-sm text-ivory/80">
              <li>
                <Link to="/search" className="hover:text-gold transition-colors">
                  Property Discovery
                </Link>
              </li>
              <li>
                <Link to="/map" className="hover:text-gold transition-colors">
                  Interactive Map Search
                </Link>
              </li>
              <li>
                <Link to="/renter/negotiations" className="hover:text-gold transition-colors">
                  Rent Negotiation Hub
                </Link>
              </li>
              <li>
                <Link to="/renter/verification" className="hover:text-gold transition-colors">
                  Police Verification Portal
                </Link>
              </li>
              <li>
                <Link to="/landlord/create-listing" className="hover:text-gold transition-colors">
                  List Your Property
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal Honesty & State Portals */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-gold mb-4">
              State Police Portals
            </h3>
            <ul className="space-y-2 text-xs text-ivory/70">
              <li>
                <a
                  href="https://delhipolice.gov.in/tenant_verification"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-gold flex items-center gap-1"
                >
                  Delhi Police Portal <ExternalLink className="w-3 h-3" />
                </a>
              </li>
              <li>
                <a
                  href="https://harsamay.gov.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-gold flex items-center gap-1"
                >
                  Haryana HarSamay <ExternalLink className="w-3 h-3" />
                </a>
              </li>
              <li>
                <a
                  href="https://saanjh.punjabpolice.gov.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-gold flex items-center gap-1"
                >
                  Punjab Police SAANJH <ExternalLink className="w-3 h-3" />
                </a>
              </li>
              <li>
                <a
                  href="https://citizenportal.hppolice.gov.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-gold flex items-center gap-1"
                >
                  HP Police Portal <ExternalLink className="w-3 h-3" />
                </a>
              </li>
              <li>
                <a
                  href="https://citizen.jkpolice.gov.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-gold flex items-center gap-1"
                >
                  J&K Police Khidmat <ExternalLink className="w-3 h-3" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Legal Disclaimer & Copyright */}
        <div className="mt-12 pt-8 border-t border-forest-light/60 flex flex-col sm:flex-row items-center justify-between text-xs text-ivory/60 gap-4">
          <p>
            © {new Date().getFullYear()} Griha Saathi Technologies. All rights reserved. Built with Indian Architectural Heritage Aesthetics.
          </p>
          <div className="flex gap-6">
            <Link to="/help" className="hover:text-gold transition-colors">
              Help & Support FAQ
            </Link>
            <Link to="/help" className="hover:text-gold transition-colors">
              Terms of Service (Draft)
            </Link>
            <Link to="/help" className="hover:text-gold transition-colors">
              Privacy Policy (DPDP 2023)
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;

