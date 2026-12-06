import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AlertCircle, ArrowRight, Building2, Loader2, UserRound } from 'lucide-react';
import { api } from '../../services/api';

function getEmailStatusMessage(status) {
  if (status === 'unavailable') {
    return 'The email service is configured but its connection test failed. New account claims are unavailable until email delivery is working.';
  }
  return 'Email verification is not configured on this server. New account claims cannot be completed until email delivery is configured and tested. Existing verified accounts can still sign in.';
}

export function AccountSelectionPage() {
  const location = useLocation();
  const selectionSection = useRef(null);
  const [accounts, setAccounts] = useState([]);
  const [emailVerification, setEmailVerification] = useState({ available: false, status: 'not_configured' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;

    api.getPredefinedAccounts()
      .then((response) => {
        if (!response.success || !response.data) {
          throw new Error('Account profiles could not be loaded.');
        }
        if (active) {
          setAccounts(response.data.accounts || []);
          setEmailVerification(response.data.emailVerification || { available: false, status: 'not_configured' });
        }
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || 'Account profiles could not be loaded.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (loading) return undefined;
    const frame = window.requestAnimationFrame(() => {
      selectionSection.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    return () => window.cancelAnimationFrame(frame);
  }, [loading, location.key, location.hash]);

  return (
    <main id="main-content" className="min-h-[75vh] bg-ivory px-4 py-10 sm:py-14">
      <div className="mx-auto max-w-4xl">
        <header className="mx-auto mb-8 max-w-2xl space-y-2 text-center">
          <span className="badge-verified text-[11px]">Griha Saathi Accounts</span>
          <h1 className="font-serif text-3xl font-bold text-walnut sm:text-4xl">Welcome to Griha Saathi</h1>
          <p className="text-sm text-muted sm:text-base">Choose your account to continue</p>
        </header>

        {!emailVerification.available && !loading && !error && (
          <div role="status" className="mb-6 flex items-start gap-3 rounded-heritage border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
            <p>{getEmailStatusMessage(emailVerification.status)}</p>
          </div>
        )}

        {loading && (
          <div className="flex items-center justify-center gap-3 py-16 text-sm text-muted" role="status">
            <Loader2 className="h-5 w-5 animate-spin text-forest" />
            Loading account profiles...
          </div>
        )}

        {error && (
          <div role="alert" className="mx-auto max-w-xl rounded-heritage border border-terracotta/30 bg-terracotta/10 p-5 text-center text-sm text-terracotta">
            <AlertCircle className="mx-auto mb-2 h-5 w-5" />
            <p>{error}</p>
          </div>
        )}

        {!loading && !error && accounts.length === 0 && (
          <div role="status" className="mx-auto max-w-xl rounded-heritage border border-sand bg-white p-5 text-center text-sm text-muted">
            No account profiles are currently available. Please contact the Griha Saathi team.
          </div>
        )}

        {!loading && !error && accounts.length > 0 && (
          <section
            ref={selectionSection}
            id="account-selection"
            aria-label="Available accounts"
            className="scroll-mt-24 grid gap-5 md:grid-cols-2"
          >
            {accounts.map((account) => {
              const isRenter = account.role === 'RENTER';
              const Icon = isRenter ? UserRound : Building2;
              const roleLabel = isRenter ? 'Renter' : 'Property Lister';
              const loginParams = new URLSearchParams({ accountId: account.id, mode: 'login' });
              const claimParams = new URLSearchParams({ accountId: account.id, mode: 'claim' });

              return (
                <article key={account.id} className="flex h-full flex-col rounded-heritage-xl border border-sand bg-white p-5 shadow-card sm:p-6">
                  <div className="mb-5 flex items-start justify-between gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-forest/10 text-forest">
                      <Icon className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <span className="rounded-full border border-brass/30 bg-brass/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-brass-text">
                      {roleLabel}
                    </span>
                  </div>

                  <h2 className="font-serif text-2xl font-bold text-walnut">{account.displayName}</h2>
                  <p className="mt-1 break-all text-sm font-medium text-forest">{account.email}</p>
                  <p className="mt-4 flex-1 text-sm leading-relaxed text-muted">{account.description}</p>

                  <div className="mt-6 space-y-3">
                    <Link
                      to={`/auth?${loginParams.toString()}`}
                      className="btn-primary flex w-full items-center justify-center gap-2 text-sm"
                    >
                      Continue as {account.displayName}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    <Link
                      to={`/auth?${claimParams.toString()}`}
                      className="block rounded-heritage px-3 py-2 text-center text-xs font-semibold text-forest transition-colors hover:bg-forest/5"
                    >
                      First time here? Verify email and claim this account
                    </Link>
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </div>
    </main>
  );
}

export default AccountSelectionPage;
