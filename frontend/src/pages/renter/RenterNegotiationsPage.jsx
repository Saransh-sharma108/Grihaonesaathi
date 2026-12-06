import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { api } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { ArtBackground } from '../../components/art';
import { Scale, CheckCircle2, XCircle, ArrowRight, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { formatINR } from '../../constants/theme';
import { formatLocalizedDate } from '../../i18n/propertyTranslator';

export function RenterNegotiationsPage() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const { user } = useAuth();
  const [negotiations, setNegotiations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [counterModalOpen, setCounterModalOpen] = useState(false);
  const [activeNeg, setActiveNeg] = useState(null);
  const [counterRent, setCounterRent] = useState('');
  const [counterDeposit, setCounterDeposit] = useState('');
  const [counterMoveIn, setCounterMoveIn] = useState('');
  const [counterNote, setCounterNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadNegotiations = async () => {
    try {
      setLoading(true);
      const res = await api.getUserNegotiations(user?.activeRole || 'RENTER');
      if (res.success && res.data) {
        setNegotiations(res.data);
      }
    } catch (err) {
      console.error('Failed to load negotiations:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNegotiations();
  }, []);

  const handleAccept = async (id) => {
    if (!confirm(t('renter.confirmAcceptTerms'))) {
      return;
    }
    try {
      const res = await api.acceptOffer(id);
      if (res.success) {
        alert(t('renter.alertTermsAccepted'));
        loadNegotiations();
      }
    } catch (err) {
      alert(err.message || t('renter.errAcceptOffer'));
    }
  };

  const handleReject = async (id) => {
    if (!confirm(t('renter.confirmRejectOffer'))) return;
    try {
      const res = await api.rejectOffer(id);
      if (res.success) {
        loadNegotiations();
      }
    } catch (err) {
      alert(err.message || t('renter.errDeclineOffer'));
    }
  };

  const openCounterModal = (neg) => {
    setActiveNeg(neg);
    setCounterRent(neg.proposedRentRupees);
    setCounterDeposit(neg.proposedDepositRupees);
    setCounterMoveIn(neg.proposedMoveIn);
    setCounterNote('');
    setCounterModalOpen(true);
  };

  const submitCounter = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.counterOffer(activeNeg.id, {
        proposedRentRupees: Number(counterRent),
        proposedDepositRupees: Number(counterDeposit),
        proposedMoveIn: counterMoveIn,
        note: counterNote,
      });
      if (res.success) {
        setCounterModalOpen(false);
        loadNegotiations();
      }
    } catch (err) {
      alert(err.message || t('renter.errCounterOffer'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-screen">
      <ArtBackground variant="negotiations" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-sand">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="badge-verified text-[11px]">{t('renter.negotiationsBadge')}</span>
              <span className="text-xs text-brass-text font-semibold">{t('renter.negotiationsSubBadge')}</span>
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-walnut flex items-center gap-2">
              <Scale className="w-6 h-6 text-forest" />
              <span>{t('renter.negotiationsTitle')}</span>
            </h1>
            <p className="text-xs sm:text-sm text-muted mt-1">
              {t('renter.negotiationsDesc')}
            </p>
          </div>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2].map((n) => (
              <div key={n} className="h-44 bg-white rounded-heritage-lg border border-sand animate-pulse" />
            ))}
          </div>
        ) : negotiations.length > 0 ? (
          <div className="space-y-6">
            {negotiations.map((neg) => {
              const isMyTurn = neg.activeProposerId !== user?.id && ['PENDING', 'COUNTEROFFER_RECEIVED'].includes(neg.status);

              return (
                <div key={neg.id} className="bg-white p-6 rounded-heritage-xl border border-sand shadow-card space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-sand pb-3">
                    <div>
                      <span className="text-[10px] font-bold text-brass-text uppercase tracking-wider">
                        {t('renter.negRef')} {neg.id.slice(0, 8)}
                      </span>
                      <h3 className="font-serif font-bold text-lg text-walnut">
                        <Link to={`/properties/${neg.propertyId}`} className="hover:text-forest transition-colors">
                          {neg.propertyTitle}
                        </Link>
                      </h3>
                      <p className="text-xs text-muted">{neg.propertyLocation} • {t('renter.landlordPrefix')} {neg.landlordName}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${neg.status === 'ACCEPTED'
                            ? 'bg-forest/15 text-forest border border-forest/30'
                            : neg.status === 'REJECTED'
                              ? 'bg-terracotta/10 text-terracotta border border-terracotta/30'
                              : 'bg-brass/15 text-brass-text border border-brass/30'
                          }`}
                      >
                        {t(`renter.negStatus_${neg.status}`, { defaultValue: neg.status.replace('_', ' ') })}
                      </span>
                    </div>
                  </div>

                  {/* Terms Overview */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 bg-ivory rounded-heritage text-xs border border-sand">
                    <div>
                      <span className="text-muted block">{t('renter.proposedRentMo')}</span>
                      <span className="text-base font-bold text-forest tabular-nums">
                        {formatINR(neg.proposedRentRupees)} {t('property.perMonth')}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted block">{t('property.deposit')}</span>
                      <span className="text-sm font-semibold text-graphite tabular-nums">
                        {formatINR(neg.proposedDepositRupees)}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted block">{t('renter.targetMoveIn')}</span>
                      <span className="text-sm font-semibold text-graphite">{formatLocalizedDate(neg.proposedMoveIn, lang) || neg.proposedMoveIn}</span>
                    </div>
                    <div>
                      <span className="text-muted block">{t('renter.turnIndicator')}</span>
                      <span className={`text-xs font-bold ${isMyTurn ? 'text-forest font-extrabold' : 'text-muted'}`}>
                        {isMyTurn ? t('renter.actionNeeded') : t('renter.awaitingOtherParty')}
                      </span>
                    </div>
                  </div>

                  {/* Negotiation Action Buttons */}
                  {isMyTurn && (
                    <div className="flex flex-wrap items-center gap-3 pt-2">
                      <button
                        onClick={() => handleAccept(neg.id)}
                        className="btn-primary text-xs !py-2 !px-4 inline-flex items-center gap-1.5 font-bold"
                      >
                        <CheckCircle2 className="w-4 h-4 text-brass" />
                        <span>{t('renter.acceptTermsBtn')}</span>
                      </button>
                      <button
                        onClick={() => openCounterModal(neg)}
                        className="btn-secondary text-xs !py-2 !px-4 inline-flex items-center gap-1.5"
                      >
                        <Scale className="w-4 h-4 text-forest" />
                        <span>{t('renter.counterOfferBtn')}</span>
                      </button>
                      <button
                        onClick={() => handleReject(neg.id)}
                        className="btn-secondary !text-terracotta !border-terracotta/30 hover:!bg-terracotta/10 text-xs !py-2 !px-3 inline-flex items-center gap-1"
                      >
                        <XCircle className="w-4 h-4" />
                        <span>{t('renter.declineOfferBtn')}</span>
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-12 text-center bg-white rounded-heritage-lg border border-sand space-y-3">
            <Scale className="w-12 h-12 text-brass mx-auto" />
            <h2 className="font-serif text-lg font-bold text-walnut">{t('renter.noNegotiationsTitle')}</h2>
            <p className="text-xs text-muted max-w-sm mx-auto">
              {t('renter.noNegotiationsDesc')}
            </p>
            <Link to="/search" className="btn-primary text-xs mt-3 inline-flex">
              {t('renter.browseVerifiedHomes')}
            </Link>
          </div>
        )}
      </div>

      {/* Counteroffer Modal */}
      {counterModalOpen && activeNeg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-deepGreen/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-heritage-xl max-w-md w-full p-6 shadow-modal border border-sand relative">
            <button
              onClick={() => setCounterModalOpen(false)}
              className="absolute top-4 right-4 text-muted hover:text-walnut p-2 rounded-heritage min-h-[44px] min-w-[44px] flex items-center justify-center"
              aria-label={t('common.close')}
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="p-2.5 rounded-heritage bg-forest/10 text-forest">
                <Scale className="w-5 h-5 text-brass" />
              </div>
              <div>
                <h2 className="font-serif font-bold text-lg text-walnut">{t('renter.counterOfferBtn')}</h2>
                <p className="text-xs text-muted truncate max-w-[280px]">{activeNeg.propertyTitle}</p>
              </div>
            </div>

            <form onSubmit={submitCounter} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-graphite mb-1">{t('renter.counterProposedRent')}</label>
                <input
                  type="number"
                  required
                  min="1000"
                  step="500"
                  value={counterRent}
                  onChange={(e) => setCounterRent(e.target.value)}
                  className="input-heritage text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-graphite mb-1">{t('renter.counterDeposit')}</label>
                <input
                  type="number"
                  required
                  min="0"
                  step="1000"
                  value={counterDeposit}
                  onChange={(e) => setCounterDeposit(e.target.value)}
                  className="input-heritage text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-graphite mb-1">{t('renter.targetMoveIn')}</label>
                <input
                  type="date"
                  required
                  value={counterMoveIn}
                  onChange={(e) => setCounterMoveIn(e.target.value)}
                  className="input-heritage text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-graphite mb-1">{t('renter.counterNoteLabel')}</label>
                <textarea
                  rows={3}
                  placeholder={t('renter.counterNotePlaceholder')}
                  value={counterNote}
                  onChange={(e) => setCounterNote(e.target.value)}
                  className="input-heritage text-sm py-2"
                />
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setCounterModalOpen(false)}
                  className="btn-secondary flex-1 text-xs"
                >
                  {t('common.cancel')}
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary flex-1 text-xs font-bold"
                >
                  {submitting ? t('renter.transmitting') : t('renter.counterOfferBtn')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default RenterNegotiationsPage;
