import React, { useState } from 'react';
import { 
  ShieldCheck, 
  CheckCircle2, 
  AlertTriangle, 
  AlertCircle, 
  Info, 
  Home, 
  Heart, 
  MapPin, 
  ArrowRight,
  Eye,
  Lock,
  Layers,
  Sparkles
} from 'lucide-react';
import TOKENS, { formatINR } from '../../constants/theme';

export default function DesignSystemPage() {
  const [activeTab, setActiveTab] = useState('colors');

  const palette = [
    { name: 'Royal Burgundy', hex: '#633747', role: 'Primary Brand, Primary Actions, Key Links', textClass: 'text-white' },
    { name: 'Ivory Silk', hex: '#F5F0E7', role: 'Primary Page Background', textClass: 'text-charcoal' },
    { name: 'Antique Brass', hex: '#B39562', role: 'Decorative Accents, Borders, Rules', textClass: 'text-white' },
    { name: 'Brass (Darkened Text)', hex: '#7A6237', role: 'WCAG AA Compliant Text on Ivory/White', textClass: 'text-white' },
    { name: 'Forest Olive', hex: '#465747', role: 'Secondary Accents, Verified Badges', textClass: 'text-white' },
    { name: 'Walnut', hex: '#49372E', role: 'Editorial Headings, Dark Footers', textClass: 'text-white' },
    { name: 'Pearl White', hex: '#FFFFFF', role: 'Card & Surface Backgrounds', textClass: 'text-charcoal', border: true },
    { name: 'Charcoal', hex: '#292B29', role: 'Primary Body Text', textClass: 'text-white' },
    { name: 'Soft Stone', hex: '#E7E0D5', role: 'Dividers, Input Borders, Subtle Fills', textClass: 'text-charcoal' },
  ];

  const semantics = [
    { name: 'Success (Olive)', bg: '#EDF3EE', border: '#B8CEBA', text: '#2E4230', icon: CheckCircle2 },
    { name: 'Warning (Amber)', bg: '#FEF8EB', border: '#ECC57A', text: '#854E00', icon: AlertTriangle },
    { name: 'Danger (Brick)', bg: '#FDF0F0', border: '#F0B2B2', text: '#9E2A2B', icon: AlertCircle },
    { name: 'Information (Blue)', bg: '#EEF5F9', border: '#ADCDE0', text: '#1D4B66', icon: Info },
  ];

  return (
    <div className="min-h-screen bg-ivory py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-12">
        {/* Header */}
        <div className="border-b border-softstone pb-6">
          <div className="flex items-center gap-3 mb-2">
            <span className="badge-burgundy">Design System</span>
            <span className="text-xs font-semibold text-brass-text uppercase tracking-widest">Version 2.0.0</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-walnut">
            Griha Saathi Design System
          </h1>
          <p className="mt-2 text-charcoal-muted max-w-2xl text-base">
            Modern Indian Heritage × Contemporary Luxury × Advanced Technology. A unified token system built for high accessibility (WCAG 2.2 AA) and architectural grace.
          </p>

          {/* Tab Navigation */}
          <div className="flex gap-2 mt-6 overflow-x-auto pb-2">
            {['colors', 'typography', 'components', 'patterns'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 rounded-heritage text-sm font-semibold capitalize transition-all ${
                  activeTab === tab
                    ? 'bg-burgundy text-white shadow-sm'
                    : 'bg-white text-charcoal hover:bg-softstone-light border border-softstone-border'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* TAB 1: COLORS */}
        {activeTab === 'colors' && (
          <div className="space-y-8">
            <section>
              <h2 className="font-serif text-2xl font-bold text-walnut mb-4 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-brass" /> Heritage & Luxury Palette
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {palette.map((c) => (
                  <div
                    key={c.name}
                    className={`rounded-heritage-lg p-5 shadow-subtle ${c.border ? 'border border-softstone' : ''}`}
                    style={{ backgroundColor: c.hex }}
                  >
                    <div className="flex justify-between items-start">
                      <span className={`font-bold text-base ${c.textClass}`}>{c.name}</span>
                      <code className={`text-xs px-2 py-0.5 rounded bg-black/20 ${c.textClass}`}>{c.hex}</code>
                    </div>
                    <p className={`mt-3 text-xs opacity-90 ${c.textClass}`}>{c.role}</p>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h2 className="font-serif text-2xl font-bold text-walnut mb-4 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-olive" /> Semantic Feedback Colors
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {semantics.map((s) => {
                  const Icon = s.icon;
                  return (
                    <div
                      key={s.name}
                      className="p-4 rounded-heritage flex items-start gap-3 border"
                      style={{ backgroundColor: s.bg, borderColor: s.border, color: s.text }}
                    >
                      <Icon className="w-5 h-5 flex-shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-semibold text-sm">{s.name}</h4>
                        <p className="text-xs mt-1 opacity-90">WCAG AA pass on ivory and white. Always accompanied by text and icon.</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* TAB 2: TYPOGRAPHY */}
        {activeTab === 'typography' && (
          <div className="space-y-8">
            <section className="bg-white p-6 rounded-heritage-lg border border-softstone shadow-card space-y-6">
              <h2 className="font-serif text-2xl font-bold text-walnut">Editorial Serif Headings</h2>
              <div className="space-y-4 border-l-2 border-brass pl-4">
                <div>
                  <span className="text-xs font-mono text-charcoal-muted">Display 1 (Cinzel / Playfair Display)</span>
                  <p className="font-serif text-4xl font-bold text-walnut">Find a Home That Feels Like Yours.</p>
                </div>
                <div>
                  <span className="text-xs font-mono text-charcoal-muted">Heading 2 (Serif)</span>
                  <p className="font-serif text-2xl font-bold text-walnut">Popular Launch Locations Across North India</p>
                </div>
                <div>
                  <span className="text-xs font-mono text-charcoal-muted">Heading 3 (Serif)</span>
                  <p className="font-serif text-xl font-bold text-walnut">Architectural Sanctuaries & Verified Accommodations</p>
                </div>
              </div>
            </section>

            <section className="bg-white p-6 rounded-heritage-lg border border-softstone shadow-card space-y-6">
              <h2 className="font-sans text-2xl font-bold text-charcoal">Interface Sans & Tabular Numerals</h2>
              <div className="space-y-4">
                <p className="font-sans text-base text-charcoal leading-relaxed">
                  Body paragraphs use Plus Jakarta Sans for exceptional digital clarity. Line height is optimized to 1.6 with balanced letter-spacing.
                </p>
                <div className="p-4 bg-ivory rounded-heritage flex items-center justify-between">
                  <div>
                    <span className="text-xs text-charcoal-muted block">Tabular Rupee Formatting</span>
                    <span className="font-sans font-bold text-2xl text-burgundy tabular-nums">{formatINR(125000)} / month</span>
                  </div>
                  <span className="badge-verified">Verified Listing</span>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* TAB 3: COMPONENTS */}
        {activeTab === 'components' && (
          <div className="space-y-8">
            {/* Buttons */}
            <section className="bg-white p-6 rounded-heritage-lg border border-softstone shadow-card space-y-4">
              <h3 className="font-serif text-xl font-bold text-walnut">Interactive Buttons</h3>
              <div className="flex flex-wrap gap-4 items-center">
                <button className="btn-primary">
                  Primary Action <ArrowRight className="w-4 h-4" />
                </button>
                <button className="btn-secondary">
                  Secondary Action
                </button>
                <button className="btn-brass">
                  Antique Brass Action
                </button>
                <button className="btn-danger">
                  Decline / Cancel
                </button>
                <button disabled className="btn-primary">
                  Disabled
                </button>
              </div>
            </section>

            {/* Badges & Chips */}
            <section className="bg-white p-6 rounded-heritage-lg border border-softstone shadow-card space-y-4">
              <h3 className="font-serif text-xl font-bold text-walnut">Trust Badges & Chips</h3>
              <div className="flex flex-wrap gap-3 items-center">
                <span className="badge-verified">
                  <ShieldCheck className="w-3.5 h-3.5" /> Police Verified
                </span>
                <span className="badge-brass">
                  <Sparkles className="w-3.5 h-3.5" /> Premium Heritage
                </span>
                <span className="badge-burgundy">
                  Active Deal
                </span>
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium bg-softstone text-charcoal">
                  Furnished
                </span>
              </div>
            </section>

            {/* Inputs */}
            <section className="bg-white p-6 rounded-heritage-lg border border-softstone shadow-card space-y-4">
              <h3 className="font-serif text-xl font-bold text-walnut">Form Inputs</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-charcoal mb-1">Locality or City</label>
                  <input 
                    type="text" 
                    placeholder="e.g. South Extension, New Delhi" 
                    className="input-heritage" 
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-charcoal mb-1">Monthly Budget</label>
                  <input 
                    type="text" 
                    placeholder="e.g. ₹25,000" 
                    className="input-heritage tabular-nums" 
                  />
                </div>
              </div>
            </section>
          </div>
        )}

        {/* TAB 4: PATTERNS */}
        {activeTab === 'patterns' && (
          <div className="space-y-8">
            <section className="bg-white p-8 rounded-heritage-lg border border-softstone shadow-card space-y-6">
              <h3 className="font-serif text-xl font-bold text-walnut">Subtle Jali Lattice Motif (`.bg-jali`)</h3>
              <div className="h-48 rounded-heritage bg-jali border border-softstone flex items-center justify-center p-6 text-center">
                <div className="bg-white/90 backdrop-blur-sm p-4 rounded-heritage border border-brass/40 shadow-sm max-w-md">
                  <h4 className="font-serif font-bold text-walnut text-lg">Traditional Architectural Lattice</h4>
                  <p className="text-xs text-charcoal-muted mt-1">Lightweight SVG background data URI at 5% opacity. Never impedes reading.</p>
                </div>
              </div>
            </section>

            <section className="bg-white p-8 rounded-heritage-lg border border-softstone shadow-card space-y-6">
              <h3 className="font-serif text-xl font-bold text-walnut">Antique Brass Section Rule (`.brass-rule`)</h3>
              <div className="py-6 space-y-8">
                <div className="brass-rule" />
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
