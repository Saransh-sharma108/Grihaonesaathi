import React, { useCallback, useEffect, useState } from 'react';
import { AlertCircle, Clock3, Monitor, ShieldCheck, XCircle } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { api } from '../../services/api';

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString();
}

export function AccountSecurityPage() {
  const { t } = useTranslation();
  const [sessions, setSessions] = useState([]);
  const [activity, setActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busySession, setBusySession] = useState(null);
  const [error, setError] = useState('');

  const loadSecurityData = useCallback(async () => {
    setError('');
    try {
      const [sessionResponse, activityResponse] = await Promise.all([
        api.getAuthSessions(),
        api.getAccountActivity(),
      ]);
      setSessions(sessionResponse.data || []);
      setActivity(activityResponse.data || []);
    } catch (requestError) {
      setError(requestError.message || t('security.loadFailed'));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => {
    loadSecurityData();
  }, [loadSecurityData]);

  const handleRevoke = async (sessionId) => {
    setBusySession(sessionId);
    setError('');
    try {
      await api.revokeAuthSession(sessionId);
      await loadSecurityData();
    } catch (requestError) {
      setError(requestError.message || t('security.revokeFailed'));
    } finally {
      setBusySession(null);
    }
  };

  return (
    <section className="max-w-5xl mx-auto px-4 py-8 sm:py-12 space-y-6">
      <header className="flex items-start gap-3">
        <div className="rounded-full bg-forest/10 text-forest p-3">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-walnut">
            {t('security.title')}
          </h1>
          <p className="text-sm text-muted mt-1">{t('security.description')}</p>
        </div>
      </header>

      {error && (
        <div role="alert" className="flex items-center gap-2 rounded-heritage border border-terracotta/30 bg-terracotta/10 p-3 text-sm text-terracotta">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="py-12 text-center text-sm text-muted">{t('security.loading')}</div>
      ) : (
        <>
          <section className="rounded-heritage-xl border border-sand bg-white p-5 sm:p-6 shadow-card">
            <div className="flex items-center gap-2 mb-4">
              <Monitor className="w-4 h-4 text-forest" />
              <h2 className="font-serif text-lg font-bold text-walnut">{t('security.sessionsTitle')}</h2>
            </div>
            <p className="text-xs text-muted mb-4">{t('security.privacyNote')}</p>
            {sessions.length === 0 ? (
              <p className="text-sm text-muted">{t('security.noSessions')}</p>
            ) : (
              <ul className="divide-y divide-sand">
                {sessions.map((session) => (
                  <li key={session.id} className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center gap-3 sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold text-graphite truncate">
                          {session.userAgent || t('security.unknownDevice')}
                        </p>
                        {!!session.current && (
                          <span className="rounded-full bg-forest/10 text-forest px-2 py-0.5 text-[10px] font-bold uppercase">
                            {t('security.currentSession')}
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted mt-1 flex items-center gap-1">
                        <Clock3 className="w-3 h-3" />
                        {t('security.lastActive', { date: formatDate(session.lastUsedAt) })}
                      </p>
                      {session.ipPrefix && (
                        <p className="text-[11px] text-muted mt-1">
                          {t('security.approximateNetwork', { ip: session.ipPrefix })}
                        </p>
                      )}
                    </div>
                    {!session.current && (
                      <button
                        type="button"
                        onClick={() => handleRevoke(session.id)}
                        disabled={busySession === session.id}
                        className="inline-flex items-center gap-1.5 self-start sm:self-center rounded-heritage border border-terracotta/30 px-3 py-2 text-xs font-semibold text-terracotta hover:bg-terracotta/10 disabled:opacity-50"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        {busySession === session.id ? t('security.revoking') : t('security.revoke')}
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-heritage-xl border border-sand bg-white p-5 sm:p-6 shadow-card">
            <div className="flex items-center gap-2 mb-4">
              <Clock3 className="w-4 h-4 text-forest" />
              <h2 className="font-serif text-lg font-bold text-walnut">{t('security.activityTitle')}</h2>
            </div>
            {activity.length === 0 ? (
              <p className="text-sm text-muted">{t('security.noActivity')}</p>
            ) : (
              <ul className="divide-y divide-sand">
                {activity.map((event, index) => (
                  <li key={`${event.eventType}-${event.createdAt}-${index}`} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex flex-col sm:flex-row sm:justify-between gap-1">
                      <p className="text-sm font-semibold text-graphite">
                        {t(`security.events.${event.eventType}`, event.eventType.replaceAll('_', ' ').toLowerCase())}
                        {!event.success && <span className="text-terracotta"> · {t('security.failed')}</span>}
                      </p>
                      <time className="text-xs text-muted">{formatDate(event.createdAt)}</time>
                    </div>
                    {event.ipPrefix && (
                      <p className="text-[11px] text-muted mt-1">
                        {t('security.approximateNetwork', { ip: event.ipPrefix })}
                      </p>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </section>
  );
}

export default AccountSecurityPage;
