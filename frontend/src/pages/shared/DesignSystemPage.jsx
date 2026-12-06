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
  Sparkles,
  Building2, 
  Check, 
  Search, 
  ExternalLink,
  Scale
} from 'lucide-react';
import TOKENS, { formatINR } from '../../constants/theme';

export default function DesignSystemPage() {
  const [activeTab, setActiveTab] = useState('palette');

  const palette = [
    { name: 'Deep Forest Green', hex: '#071A14', role: 'Structural depth, deep modals, dark footer grounding', textClass: 'text-[#F4F7F3]' },
    { name: 'Dark Forest Green', hex: '#10271E', role: 'Primary brand identity, primary buttons, active states, key titles', textClass: 'text-[#F4F7F3]' },
    { name: 'Secondary Green', hex: '#142F23', role: 'Interactive hover highlights, secondary containers, card accents', textClass: 'text-[#F4F7F3]' },
    { name: 'Elevated Green', hex: '#193B2C', role: 'Elevated containers, active card highlights, focused surfaces', textClass: 'text-[#F4F7F3]' },
    { name: 'Emerald Green', hex: '#19A77C', role: 'Verified trust badges, active status indicators, icons', textClass: 'text-[#F4F7F3]' },
    { name: 'Mint Green', hex: '#42D6A5', role: 'Secondary trust accent, checkmarks, ratings, vibrant highlights', textClass: 'text-[#071A14]' },
    { name: 'Light Mint', hex: '#A5F0D0', role: 'Subtle badge backgrounds, highlight pills', textClass: 'text-[#071A14]' },
    { name: 'Antique Gold', hex: '#C5A46D', role: 'Architectural accent, hairlines, prices, arch motif (Text: #785D2D)', textClass: 'text-[#071A14]' },
    { name: 'White Text', hex: '#F4F7F3', role: 'High-contrast typography on dark surfaces (15.9:1 AAA)', textClass: 'text-[#071A14]', border: true },
    { name: 'Muted Sage Text', hex: '#B2C8BB', role: 'Secondary copy, metadata on dark surfaces (10.5:1 AAA)', textClass: 'text-[#071A14]' },
    { name: 'Emerald Border', hex: '#20543F', role: 'Structural card outlines, input focus rings, dividers', textClass: 'text-[#F4F7F3]' },
    { name: 'Warm Ivory', hex: '#F6F2E9', role: 'Preserved foundational page canvas across all pages', textClass: 'text-[#071A14]', border: true },
  ];

  const contrastAudits = [
    { pair: 'Deep Forest Green (#071A14) on Warm Ivory (#F6F2E9)', ratio: '15.5:1', standard: 'WCAG AAA (≥ 7.0:1)', status: 'PASS' },
    { pair: 'Dark Forest Green (#10271E) on Warm Ivory (#F6F2E9)', ratio: '13.2:1', standard: 'WCAG AAA (≥ 7.0:1)', status: 'PASS' },
    { pair: 'White Text (#F4F7F3) on Deep Forest Green (#071A14)', ratio: '15.9:1', standard: 'WCAG AAA (≥ 7.0:1)', status: 'PASS' },
    { pair: 'White Text (#F4F7F3) on Dark Forest Green (#10271E)', ratio: '13.6:1', standard: 'WCAG AAA (≥ 7.0:1)', status: 'PASS' },
    { pair: 'Mint Green (#42D6A5) on Deep Forest Green (#071A14)', ratio: '9.3:1', standard: 'WCAG AAA (≥ 7.0:1)', status: 'PASS' },
    { pair: 'Antique Gold (#C5A46D) on Deep Forest Green (#071A14)', ratio: '7.5:1', standard: 'WCAG AAA (≥ 7.0:1)', status: 'PASS' },
    { pair: 'Muted Sage Text (#B2C8BB) on Deep Forest Green (#071A14)', ratio: '10.5:1', standard: 'WCAG AAA (≥ 7.0:1)', status: 'PASS' },
    { pair: 'Antique Gold Text (#785D2D) on Warm Ivory (#F6F2E9)', ratio: '4.8:1', standard: 'WCAG AA (≥ 4.5:1)', status: 'PASS' },
    { pair: 'Muted Text (#52675C) on Warm Ivory (#F6F2E9)', ratio: '4.8:1', standard: 'WCAG AA (≥ 4.5:1)', status: 'PASS' },
  ];

  const semantics = [
    { name: 'Verified / Success (Emerald Green)', bg: '#EBF7F2', border: '#20543F', text: '#10271E', icon: CheckCircle2 },
    { name: 'Mint Accent (High-Trust Highlight)', bg: '#F0FAF6', border: '#42D6A5', text: '#071A14', icon: Sparkles },
    { name: 'Antique Gold (Heritage Accent)', bg: '#FAF5ED', border: '#D6BC8C', text: '#785D2D', icon: Sparkles },
    { name: 'Security & Safety (DPDP Compliant)', bg: '#EBF7F2', border: '#20543F', text: '#10271E', icon: ShieldCheck },
  ];

  return (
    <div className="min-h-screen bg-ivory text-graphite py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-10">
        {/* Header */}
        <div className="border-b border-sand pb-6">
          <div className="flex items-center gap-2 mb-2">
            <span className="badge-verified text-xs font-semibold">Design System</span>
            <span className="text-xs font-semibold text-brass-text uppercase tracking-widest">FOREST GREEN, EMERALD & MINT • REFERENCE PALETTE</span>
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-walnut">
            Forest Green, Emerald & Mint Design Architecture
          </h1>
          <p className="mt-2 text-muted max-w-3xl text-sm sm:text-base leading-relaxed">
            Modern Indian Residential Architecture × Premium Real-Estate Editorial Design × Trustworthy Housing Technology. 
            A harmonious, high-contrast token system engineered for ultra-high readability (WCAG AAA/AA), plain elegant Warm Ivory canvas, and zero decorative noise.
          </p>

          {/* Tab Navigation */}
          <div className="flex gap-2 mt-6 overflow-x-auto pb-2">
            {[
              { id: 'palette', label: '1. Heritage Palette' },
              { id: 'contrast', label: '2. WCAG Contrast Audits' },
              { id: 'typography', label: '3. Editorial Typography' },
              { id: 'components', label: '4. Standardized Components' },
              { id: 'principles', label: '5. Architectural Principles' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-4 py-2 rounded-heritage text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  activeTab === tab.id
                    ? 'bg-forest text-ivory shadow-subtle'
                    : 'bg-white text-graphite hover:bg-sand/40 border border-sand'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* TAB 1: PALETTE */}
        {activeTab === 'palette' && (
          <div className="space-y-8">
            <section className="bg-white p-6 sm:p-8 rounded-heritage-xl border border-sand shadow-card space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-sand pb-4">
                <div>
                  <h2 className="font-serif text-xl sm:text-2xl font-bold text-walnut flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-brass" /> Sovereign Heritage Palette
                  </h2>
                  <p className="text-xs text-muted mt-0.5">
                    Disciplined architectural palette balancing Royal Forest, Deep Green, Antique Brass, Terracotta, and Walnut.
                  </p>
                </div>
                <span className="text-[11px] font-bold text-brass-text uppercase tracking-wider">10 Harmonious Tokens</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {palette.map((c) => (
                  <div
                    key={c.name}
                    className={`rounded-heritage-xl p-5 shadow-card transition-transform hover:-translate-y-0.5 ${c.border ? 'border border-sand' : ''}`}
                    style={{ backgroundColor: c.hex }}
                  >
                    <div className="flex justify-between items-start">
                      <span className={`font-bold text-sm ${c.textClass}`}>{c.name}</span>
                      <code className={`text-xs px-2 py-0.5 rounded bg-black/15 font-mono ${c.textClass}`}>{c.hex}</code>
                    </div>
                    <p className={`mt-3 text-xs leading-relaxed opacity-90 ${c.textClass}`}>{c.role}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Semantic States */}
            <section className="bg-white p-6 sm:p-8 rounded-heritage-xl border border-sand shadow-card space-y-4">
              <h2 className="font-serif text-xl font-bold text-walnut flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-forest" /> Semantic Feedback Colors
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {semantics.map((s) => {
                  const Icon = s.icon;
                  return (
                    <div
                      key={s.name}
                      className="p-4 rounded-heritage flex items-start gap-3 border shadow-subtle"
                      style={{ backgroundColor: s.bg, borderColor: s.border, color: s.text }}
                    >
                      <Icon className="w-5 h-5 shrink-0 mt-0.5" />
                      <div>
                        <h4 className="font-bold text-sm">{s.name}</h4>
                        <p className="text-xs mt-1 opacity-90">WCAG AA pass on Warm Ivory and Pure White. Paired with clear icons and readable text.</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* TAB 2: CONTRAST AUDITS */}
        {activeTab === 'contrast' && (
          <div className="space-y-6">
            <section className="bg-white p-6 sm:p-8 rounded-heritage-xl border border-sand shadow-card space-y-6">
              <div>
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-walnut">
                  WCAG 2.2 Accessibility & Contrast Audit
                </h2>
                <p className="text-xs sm:text-sm text-muted mt-1">
                  Every color pairing in the Sovereign Heritage system has been mathematically validated for contrast to eliminate eye fatigue and guarantee effortless readability for all users.
                </p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-ivory border-b border-sand text-muted font-serif">
                      <th className="p-3.5 font-bold">Foreground on Background Pair</th>
                      <th className="p-3.5 font-bold">Contrast Ratio</th>
                      <th className="p-3.5 font-bold">Standard Met</th>
                      <th className="p-3.5 font-bold text-right">Verification</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-sand">
                    {contrastAudits.map((item, idx) => (
                      <tr key={idx} className="hover:bg-ivory/50 transition-colors">
                        <td className="p-3.5 font-medium text-graphite">{item.pair}</td>
                        <td className="p-3.5 font-mono font-bold text-forest text-sm">{item.ratio}</td>
                        <td className="p-3.5 text-muted font-medium">{item.standard}</td>
                        <td className="p-3.5 text-right">
                          <span className="badge-verified font-bold text-[10px]">
                            <Check className="w-3 h-3" /> {item.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

        {/* TAB 3: TYPOGRAPHY */}
        {activeTab === 'typography' && (
          <div className="space-y-6">
            <section className="bg-white p-6 sm:p-8 rounded-heritage-xl border border-sand shadow-card space-y-6">
              <div>
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-walnut">Editorial Display & Interface Typography System</h2>
                <p className="text-xs sm:text-sm text-muted mt-1">
                  A dual-type system pairing <strong>DM Serif Display</strong> for architectural grandeur and <strong>Manrope</strong> for high-density interface precision.
                </p>
              </div>

              <div className="space-y-8 border-l-2 border-brass pl-5">
                {/* 1. Display Serif */}
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-mono text-brass-text uppercase tracking-wider">Display 1 • DM Serif Display (400)</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-forest/10 text-forest">Display Font</span>
                  </div>
                  <p className="font-serif text-3xl sm:text-5xl font-normal text-walnut leading-[1.18] tracking-tight">
                    Find a Home That Feels Like Yours.
                  </p>
                  <p className="text-xs text-muted">Used for homepage hero headings, major section titles, and architectural property feature headlines.</p>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-mono text-brass-text uppercase tracking-wider">Display 2 • DM Serif Display (Italic)</span>
                  </div>
                  <p className="font-serif italic text-2xl sm:text-3xl text-walnut leading-snug">
                    Architectural Residences Across North India
                  </p>
                </div>

                {/* 2. Primary Font: Manrope Scale */}
                <div className="space-y-4 pt-4 border-t border-sand">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-mono text-brass-text uppercase tracking-wider">Primary Font • Manrope (Geometric Grotesque)</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald/15 text-forest">Primary Interface</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-3.5 bg-ivory rounded-heritage border border-sand">
                      <span className="text-[10px] font-mono text-muted block mb-1">Weight 800 • Extra Bold</span>
                      <p className="font-sans font-extrabold text-lg text-walnut">₹1,25,000 / month</p>
                      <p className="text-[11px] text-muted mt-0.5">KPI metrics, key prices, high-emphasis emphasis</p>
                    </div>

                    <div className="p-3.5 bg-ivory rounded-heritage border border-sand">
                      <span className="text-[10px] font-mono text-muted block mb-1">Weight 700 • Bold</span>
                      <p className="font-sans font-bold text-base text-walnut">Independent 2 BHK Kothi Floor</p>
                      <p className="text-[11px] text-muted mt-0.5">Card titles, primary CTAs, active navigation</p>
                    </div>

                    <div className="p-3.5 bg-ivory rounded-heritage border border-sand">
                      <span className="text-[10px] font-mono text-muted block mb-1">Weight 600 • Semibold</span>
                      <p className="font-sans font-semibold text-sm text-graphite">Sector 70, Mohali, Punjab</p>
                      <p className="text-[11px] text-muted mt-0.5">Subheadings, badges, form labels, table headers</p>
                    </div>

                    <div className="p-3.5 bg-ivory rounded-heritage border border-sand">
                      <span className="text-[10px] font-mono text-muted block mb-1">Weight 500 • Medium</span>
                      <p className="font-sans font-medium text-sm text-graphite">Semi Furnished • 1,450 sq.ft. • 2 Bath</p>
                      <p className="text-[11px] text-muted mt-0.5">Property specifications, secondary controls</p>
                    </div>
                  </div>

                  <div>
                    <span className="text-[10px] font-mono text-muted block mb-1">Weight 400 • Regular Body</span>
                    <p className="font-sans text-sm text-muted leading-relaxed max-w-2xl">
                      Clear, human-centric interface typography optimized for digital screens. Spaced with 1.6 line height for effortless long-form reading across legal terms, descriptions, and verified dossiers.
                    </p>
                  </div>
                </div>

                {/* 3. Devanagari Typography */}
                <div className="space-y-3 pt-4 border-t border-sand">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-mono text-brass-text uppercase tracking-wider">Devanagari Support • Noto Sans Devanagari</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-sand text-graphite">Multilingual</span>
                  </div>
                  <div className="p-4 bg-ivory rounded-heritage border border-sand space-y-1">
                    <p className="font-sans font-bold text-xl text-walnut">गृह साथी (Griha Saathi)</p>
                    <p className="font-sans text-sm text-muted">
                      सत्यापित किराये के मकान खोजें, सीधे बातचीत करें और पुलिस सत्यापन के साथ सुरक्षित किरायेदारी बनाएं।
                    </p>
                  </div>
                </div>

                {/* 4. Tabular Figures */}
                <div className="pt-4 border-t border-sand">
                  <span className="text-[11px] font-mono text-brass-text uppercase tracking-wider block mb-1">Tabular Numerals • Manrope Tabular Numbers</span>
                  <p className="font-sans text-2xl font-extrabold text-forest tabular-nums">
                    {formatINR(125000)} <span className="text-sm font-medium text-muted">/ month</span>
                  </p>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* TAB 4: COMPONENTS */}
        {activeTab === 'components' && (
          <div className="space-y-6">
            {/* Buttons */}
            <section className="bg-white p-6 sm:p-8 rounded-heritage-xl border border-sand shadow-card space-y-5">
              <div>
                <h3 className="font-serif text-xl font-bold text-walnut">Standardized Architectural Buttons</h3>
                <p className="text-xs text-muted mt-0.5">Strictly cohesive variants with 44×44px minimum touch targets and accessible focus rings.</p>
              </div>

              <div className="flex flex-wrap gap-3 items-center pt-2">
                <button className="btn-primary text-xs px-5 py-2.5 flex items-center gap-2 cursor-pointer shadow-subtle hover:shadow-card">
                  <span>Primary Button (Royal Forest)</span>
                  <ArrowRight className="w-3.5 h-3.5 text-brass" />
                </button>
                <button className="btn-secondary text-xs px-5 py-2.5 flex items-center gap-2 cursor-pointer">
                  <span>Secondary Button</span>
                </button>
                <button className="btn-brass text-xs px-5 py-2.5 flex items-center gap-2 cursor-pointer shadow-subtle hover:shadow-card font-bold">
                  <span>Antique Brass</span>
                </button>
                <button className="btn-terracotta text-xs px-5 py-2.5 flex items-center gap-2 cursor-pointer shadow-subtle hover:shadow-card font-bold">
                  <span>Terracotta</span>
                </button>
                <button disabled className="btn-primary text-xs px-5 py-2.5 flex items-center gap-2 opacity-50 cursor-not-allowed">
                  <span>Disabled</span>
                </button>
              </div>
            </section>

            {/* Badges & Chips */}
            <section className="bg-white p-6 sm:p-8 rounded-heritage-xl border border-sand shadow-card space-y-4">
              <h3 className="font-serif text-xl font-bold text-walnut">Trust Badges & Semantic Chips</h3>
              <div className="flex flex-wrap gap-3 items-center">
                <span className="badge-verified text-xs">
                  <ShieldCheck className="w-3.5 h-3.5" /> Police Verified
                </span>
                <span className="badge-brass text-xs">
                  <Sparkles className="w-3.5 h-3.5" /> Sovereign Heritage
                </span>
                <span className="badge-terracotta text-xs">
                  Action Pending
                </span>
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-sand text-graphite border border-sand">
                  Furnished
                </span>
              </div>
            </section>

            {/* Inputs */}
            <section className="bg-white p-6 sm:p-8 rounded-heritage-xl border border-sand shadow-card space-y-4">
              <h3 className="font-serif text-xl font-bold text-walnut">Form Inputs & Controls</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-graphite mb-1">Locality or City</label>
                  <input 
                    type="text" 
                    placeholder="e.g. South Extension, New Delhi" 
                    className="input-heritage text-xs" 
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-graphite mb-1">Monthly Budget</label>
                  <input 
                    type="text" 
                    placeholder="e.g. ₹45,000" 
                    className="input-heritage text-xs tabular-nums" 
                  />
                </div>
              </div>
            </section>
          </div>
        )}

        {/* TAB 5: PRINCIPLES */}
        {activeTab === 'principles' && (
          <div className="space-y-6">
            <section className="bg-white p-6 sm:p-8 rounded-heritage-xl border border-sand shadow-card space-y-6">
              <div>
                <h2 className="font-serif text-xl sm:text-2xl font-bold text-walnut">Architectural Design System Rules</h2>
                <p className="text-xs sm:text-sm text-muted mt-0.5">
                  Core engineering mandates governing the Sovereign Heritage visual experience.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 bg-ivory rounded-heritage border border-sand space-y-1.5">
                  <span className="text-[10px] font-bold text-brass-text uppercase tracking-wider block">Rule 1</span>
                  <h4 className="font-serif font-bold text-sm text-walnut">Foundational Light Mode Only</h4>
                  <p className="text-xs text-muted leading-relaxed">
                    Warm Ivory (#F6F2E9) serves as the persistent canvas. Absolutely zero dark mode toggles, switchers, or dark class overrides exist.
                  </p>
                </div>

                <div className="p-4 bg-ivory rounded-heritage border border-sand space-y-1.5">
                  <span className="text-[10px] font-bold text-brass-text uppercase tracking-wider block">Rule 2</span>
                  <h4 className="font-serif font-bold text-sm text-walnut">Plain & Elegant Canvas</h4>
                  <p className="text-xs text-muted leading-relaxed">
                    Zero decorative noise: no random circles, floating blobs, decorative dots, wave SVGs, or heavy texture noise. Premium feel is achieved strictly through architectural framing, typography, and crisp spacing.
                  </p>
                </div>

                <div className="p-4 bg-ivory rounded-heritage border border-sand space-y-1.5">
                  <span className="text-[10px] font-bold text-brass-text uppercase tracking-wider block">Rule 3</span>
                  <h4 className="font-serif font-bold text-sm text-walnut">Uncompromised Contrast (WCAG AAA/AA)</h4>
                  <p className="text-xs text-muted leading-relaxed">
                    Body text in Graphite (#252A27) achieves 13.8:1 contrast on Warm Ivory, Walnut (#49372D) achieves 8.6:1, and Royal Forest (#103D32) achieves 9.2:1, far exceeding the strict 7.0:1 AAA mandate.
                  </p>
                </div>

                <div className="p-4 bg-ivory rounded-heritage border border-sand space-y-1.5">
                  <span className="text-[10px] font-bold text-brass-text uppercase tracking-wider block">Rule 4</span>
                  <h4 className="font-serif font-bold text-sm text-walnut">0ms Performance Overhead</h4>
                  <p className="text-xs text-muted leading-relaxed">
                    Zero WebGL runtimes, zero heavy 3D canvases, and zero external graphic dependencies. The entire system renders synchronously in native CSS.
                  </p>
                </div>
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}