'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { GameId } from '@/types';
import { formatDuration, getUpgradeProgress } from '@/lib/upgrade-time';

export default function BuilderProgressPage() {
  const [accounts, setAccounts] = useState<GameId[]>([]);
  const [now, setNow] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadAccounts = useCallback(async () => {
    try {
      const response = await fetch('/api/game-ids', { cache: 'no-store' });
      if (!response.ok) throw new Error('Could not load builder timers. Try again.');
      const data = await response.json() as GameId[];
      setAccounts(data);
      setError('');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not load builder timers. Try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setNow(Date.now());
    const initialLoad = window.setTimeout(() => { void loadAccounts(); }, 0);
    const refresh = window.setInterval(() => { void loadAccounts(); }, 30_000);
    const clock = window.setInterval(() => setNow(Date.now()), 1_000);
    return () => {
      window.clearTimeout(initialLoad);
      window.clearInterval(refresh);
      window.clearInterval(clock);
    };
  }, [loadAccounts]);

  const progressItems = useMemo(() => accounts.flatMap((account) => {
    const active = (account.upgrades || [])
      .filter((upgrade) =>
        (upgrade.slotType || 'builder') === 'builder'
        && new Date(upgrade.endTime).getTime() > now
      )
      .sort((a, b) => new Date(a.endTime).getTime() - new Date(b.endTime).getTime())
      .slice(0, account.builderCount);
    const firstBusyBuilder = account.builderCount - active.length + 1;
    return active.map((upgrade, index) => ({
      account,
      upgrade,
      builderNumber: firstBusyBuilder + index,
      progress: getUpgradeProgress(upgrade, now),
    }));
  }).sort((a, b) =>
    b.progress - a.progress
    || new Date(a.upgrade.endTime).getTime() - new Date(b.upgrade.endTime).getTime()
    || a.account.name.localeCompare(b.account.name)
  ), [accounts, now]);

  const averageProgress = progressItems.length
    ? Math.round(progressItems.reduce((sum, item) => sum + item.progress, 0) / progressItems.length)
    : 0;

  return (
    <div className="app-shell progress-page-shell">
      <header className="topbar">
        <div className="brand-lockup">
          <div className="brand-mark" aria-hidden="true">B</div>
          <div>
            <div className="brand-name">Builder Ledger</div>
            <div className="brand-caption">Builder progress</div>
          </div>
        </div>
        <Link className="button button-quiet" href="/">Back to villages</Link>
      </header>

      <main className="main-wrap">
        <section className="progress-page-hero">
          <div>
            <div className="eyebrow"><span className="eyebrow-rule" /> All villages</div>
            <h1>Builder progress</h1>
            <p className="hero-copy">Every active builder in one place, sorted from the highest completion percentage.</p>
          </div>
          <div className="progress-summary">
            <span className="progress-summary-number">{progressItems.length}</span>
            <span className="progress-summary-label">Active builders</span>
            <span className="progress-summary-average">{averageProgress}% average progress</span>
          </div>
        </section>

        {error && (
          <div className="notice" role="alert">
            <div className="notice-content"><span>{error}</span></div>
            <button className="notice-dismiss" type="button" onClick={() => void loadAccounts()}>Try again</button>
          </div>
        )}

        {loading && progressItems.length === 0 ? (
          <div className="progress-loading" role="status">Loading builder progress…</div>
        ) : progressItems.length > 0 ? (
          <section className="builder-progress-grid" aria-label="Active builders sorted by completion percentage">
            {progressItems.map(({ account, upgrade, builderNumber, progress }, index) => {
              const remaining = Math.max(0, new Date(upgrade.endTime).getTime() - now);
              return (
                <article className="progress-task-card" key={`${account._id}-${upgrade._id}`}>
                  <div className="progress-task-topline">
                    <span className="progress-task-rank">#{String(index + 1).padStart(2, '0')}</span>
                    <span className="progress-task-percent">{Math.round(progress)}%</span>
                  </div>
                  <h2 title={account.name}>{account.name}</h2>
                  <div className="progress-task-builder">Builder {String(builderNumber).padStart(2, '0')}</div>
                  <div className="progress-task-name" title={upgrade.name}>{upgrade.name || 'Builder upgrade'}</div>
                  <div
                    className="progress-task-track"
                    role="progressbar"
                    aria-label={`${account.name} Builder ${builderNumber} progress`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(progress)}
                  >
                    <span style={{ width: `${progress}%` }} />
                  </div>
                  <div className="progress-task-footer">
                    <span>{formatDuration(remaining)} left</span>
                    <span>In progress</span>
                  </div>
                </article>
              );
            })}
          </section>
        ) : (
          <div className="progress-empty-state">
            <div className="progress-empty-mark">✓</div>
            <h2>No active builder timers</h2>
            <p>Start a builder upgrade from any village and its progress will appear here.</p>
            <Link className="button" href="/">Go to villages</Link>
          </div>
        )}
      </main>
    </div>
  );
}
