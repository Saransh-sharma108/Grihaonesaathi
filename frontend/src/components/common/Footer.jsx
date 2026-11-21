import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, MapPin, Building, Lock, ExternalLink, Heart } from 'lucide-react';
import { LAUNCH_REGIONS } from '../../constants/regions';

export function Footer() {
  return (
    <footer className="bg-walnut text-ivory pt-16 pb-12 border-t-2 border-brass/50 relative overflow-hidden">
      {/* Subtle Jali Background Pattern in Footer */}
      <div className="absolute inset-0 bg-jali opacity-5 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          {/* Brand & Purpose */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-heritage bg-burgundy border border-brass/40 flex items-center justify-center text-ivory shadow-sm">
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M3 21h18" stroke="#B39562" strokeWidth="2" />
                  <path d="M5 21V11a7 7 0 0 1 14 0v10" stroke="#F5F0E7" strokeWidth="1.8" />
                  <path d="M9 21V13a3 3 0 0 1 6 0v8" stroke="#B39562" strokeWidth="1.6" />
                  <circle cx="12" cy="7" r="1.2" fill="#B39562" />
                </svg>
              </div>
              <div>
                <span className="font-serif font-bold text-2xl tracking-wider text-ivory">
                  GRIHA SAATHI
                </span>
                <span className="block text-[10px] font-semibold text-brass tracking-widest uppercase">
                  गृह साथी • INDIAN RENTAL PLATFORM
                </span>
              </div>
            </div>
            <p className="text-sm text-ivory/80 leading-relaxed pr-6 font-sans">
              Griha Saathi connects renters and landlords through a transparent digital ecosystem. Discover verified rental homes, record rent negotiations, and initiate assisted tenant police verification through official state processes.
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-walnut-dark text-brass border border-brass/30">
                <Lock className="w-3.5 h-3.5" />
                DPDP Act 2023 Compliant
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-walnut-dark text-ivory border border-olive/50">
                <ShieldCheck className="w-3.5 h-3.5 text-olive-light" />
                State Police Verification Workflow
              </span>
            </div>
          </div>

          {/* Launch Regions */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-brass mb-4 flex items-center gap-2 font-serif">
              <MapPin className="w-4 h-4 text-brass" />
              Launch Regions
            </h3>
            <ul className="space-y-2 text-sm text-ivory/80">
              {LAUNCH_REGIONS.map((r) => (
                <li key={r.code}>
                  <Link 
                    to={`/search?state=${encodeURIComponent(r.name)}`}
                    className="hover:text-brass transition-colors inline-block"
                  >
                    {r.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Navigation & Services */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-brass mb-4 flex items-center gap-2 font-serif">
              <Building className="w-4 h-4 text-brass" />
              Ecosystem
            </h3>
            <ul className="space-y-2 text-sm text-ivory/80">
              <li>
                <Link to="/search" className="hover:text-brass transition-colors">
                  Find Rental Properties
                </Link>
              </li>
              <li>
                <Link to="/map" className="hover:text-brass transition-colors">
                  Interactive Map Search
                </Link>
              </li>
              <li>
                <Link to="/renter/negotiations" className="hover:text-brass transition-colors">
                  Transparent Negotiations
                </Link>
              </li>
              <li>
                <Link to="/renter/verification" className="hover:text-brass transition-colors">
                  Tenant Police Verification
                </Link>
              </li>
              <li>
                <Link to="/landlord/create-listing" className="hover:text-brass transition-colors">
                  List Your Property (Free)
                </Link>
              </li>
              <li>
                <Link to="/design-system" className="hover:text-brass text-xs opacity-75 transition-colors">
                  Design System Preview
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal Honesty & State Portals */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-brass mb-4 font-serif">
              State Police Portals
            </h3>
            <p className="text-xs text-ivory/60 mb-3">
              Official online verification systems supported across launch states:
            </p>
            <ul className="space-y-2 text-xs text-ivory/70">
              <li>
                <a
                  href="https://delhipolice.gov.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-brass flex items-center gap-1.5 transition-colors"
                >
                  Delhi Police Tenant Portal
                  <ExternalLink className="w-3 h-3 text-brass/70" />
                </a>
              </li>
              <li>
                <a
                  href="https://haryanapolice.gov.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-brass flex items-center gap-1.5 transition-colors"
                >
                  Haryana HarSamay Portal
                  <ExternalLink className="w-3 h-3 text-brass/70" />
                </a>
              </li>
              <li>
                <a
                  href="https://punjabpolice.gov.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-brass flex items-center gap-1.5 transition-colors"
                >
                  Punjab SAANJH Portal
                  <ExternalLink className="w-3 h-3 text-brass/70" />
                </a>
              </li>
              <li>
                <a
                  href="https://citizenportal-op.jkpolice.gov.in"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-brass flex items-center gap-1.5 transition-colors"
                >
                  J&K Police CCTNS Portal
                  <ExternalLink className="w-3 h-3 text-brass/70" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Rule & Disclaimer */}
        <div className="mt-12 pt-8 border-t border-ivory/10 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-ivory/60">
          <p>© {new Date().getFullYear()} Griha Saathi (गृह साथी). All rights reserved. Crafted with architectural precision.</p>
          <div className="flex items-center gap-6">
            <Link to="/help" className="hover:text-brass transition-colors">Privacy Policy</Link>
            <Link to="/help" className="hover:text-brass transition-colors">Terms of Service</Link>
            <Link to="/help" className="hover:text-brass transition-colors">Help & Safety</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
