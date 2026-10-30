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
  const [timeFilter, setTimeFilter] = useState<'1h' | '2h' | '3h' | '6h' | '12h' | '24h'>('1h');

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

  const builderItems = useMemo(() => {
    const filterHoursMap: Record<string, number> = { '1h': 1, '2h': 2, '3h': 3, '6h': 6, '12h': 12, '24h': 24 };
    const filterHours = filterHoursMap[timeFilter] || 12;
    const filterTime = now + (filterHours * 60 * 60 * 1000);

    return accounts.flatMap((account) => {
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
    })
    .filter((item) => new Date(item.upgrade.endTime).getTime() <= filterTime)
    .sort((a, b) =>
      new Date(a.upgrade.endTime).getTime() - new Date(b.upgrade.endTime).getTime()
      || a.account.name.localeCompare(b.account.name)
    );
  }, [accounts, now, timeFilter]);

  const laboratoryItems = useMemo(() => {
    const filterHoursMap: Record<string, number> = { '1h': 1, '2h': 2, '3h': 3, '6h': 6, '12h': 12, '24h': 24 };
    const filterHours = filterHoursMap[timeFilter] || 12;
    const filterTime = now + (filterHours * 60 * 60 * 1000);

    return accounts.flatMap((account) => {
      const active = (account.upgrades || [])
        .filter((upgrade) =>
          upgrade.slotType === 'laboratory'
          && new Date(upgrade.endTime).getTime() > now
        );
      return active.map((upgrade) => ({
        account,
        upgrade,
        progress: getUpgradeProgress(upgrade, now),
      }));
    })
    .filter((item) => new Date(item.upgrade.endTime).getTime() <= filterTime)
    .sort((a, b) =>
      new Date(a.upgrade.endTime).getTime() - new Date(b.upgrade.endTime).getTime()
      || a.account.name.localeCompare(b.account.name)
    );
  }, [accounts, now, timeFilter]);

  const petItems = useMemo(() => {
    const filterHoursMap: Record<string, number> = { '1h': 1, '2h': 2, '3h': 3, '6h': 6, '12h': 12, '24h': 24 };
    const filterHours = filterHoursMap[timeFilter] || 12;
    const filterTime = now + (filterHours * 60 * 60 * 1000);

    return accounts.flatMap((account) => {
      const active = (account.upgrades || [])
        .filter((upgrade) =>
          upgrade.slotType === 'pet-house'
          && new Date(upgrade.endTime).getTime() > now
        );
      return active.map((upgrade) => ({
        account,
        upgrade,
        progress: getUpgradeProgress(upgrade, now),
      }));
    })
    .filter((item) => new Date(item.upgrade.endTime).getTime() <= filterTime)
    .sort((a, b) =>
      new Date(a.upgrade.endTime).getTime() - new Date(b.upgrade.endTime).getTime()
      || a.account.name.localeCompare(b.account.name)
    );
  }, [accounts, now, timeFilter]);

  const allItems = [...builderItems, ...laboratoryItems, ...petItems];
  const averageProgress = allItems.length
    ? Math.round(allItems.reduce((sum, item) => sum + item.progress, 0) / allItems.length)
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
            <p className="hero-copy">Every active builder in one place, sorted by completion time.</p>
          </div>
          <div className="progress-summary">
            <span className="progress-summary-number">{allItems.length}</span>
            <span className="progress-summary-label">Active tasks</span>
            <span className="progress-summary-average">{averageProgress}% average progress</span>
          </div>
        </section>

        <section className="progress-time-filter" aria-label="Time filter">
          <div className="progress-time-filter-label">Time range</div>
          <div className="progress-time-filter-buttons">
            {(['1h', '2h', '3h', '6h', '12h', '24h'] as const).map((filter) => (
              <button
                key={filter}
                className={`filter-button ${timeFilter === filter ? 'is-active' : ''}`}
                type="button"
                onClick={() => setTimeFilter(filter)}
              >
                {filter}
              </button>
            ))}
          </div>
        </section>

        {error && (
          <div className="notice" role="alert">
            <div className="notice-content"><span>{error}</span></div>
            <button className="notice-dismiss" type="button" onClick={() => void loadAccounts()}>Try again</button>
          </div>
        )}

        {loading && allItems.length === 0 ? (
          <div className="progress-loading" role="status">Loading progress…</div>
        ) : allItems.length > 0 ? (
          <div className="progress-columns">
            <section className="progress-column builders-column" aria-label="Builders">
              <div className="progress-column-header">
                <h2>Builders</h2>
                <span className="progress-column-count">{builderItems.length}</span>
              </div>
              <div className="progress-cards-grid">
                {builderItems.map(({ account, upgrade, builderNumber, progress }, index) => {
                  const remaining = Math.max(0, new Date(upgrade.endTime).getTime() - now);
                  return (
                    <article className="progress-card-item" key={`${account._id}-${upgrade._id}`}>
                      <div className="progress-card-rank">{String(index + 1).padStart(2, '0')}</div>
                      <div className="progress-card-content">
                        <h3 title={account.name}>{account.name}</h3>
                        <div className="progress-card-builder">Builder {String(builderNumber).padStart(2, '0')}</div>
                        <div className="progress-card-task" title={upgrade.name}>{upgrade.name || 'Builder upgrade'}</div>
                        <div
                          className="progress-card-track"
                          role="progressbar"
                          aria-label={`${account.name} Builder ${builderNumber} progress`}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-valuenow={Math.round(progress)}
                        >
                          <span style={{ width: `${progress}%` }} />
                        </div>
                        <div className="progress-card-footer">
                          <span className="progress-card-percent">{Math.round(progress)}%</span>
                          <span className="progress-card-remaining">{formatDuration(remaining)}</span>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
              {builderItems.length === 0 && (
                <div className="progress-column-empty">
                  <div className="empty-icon">🔨</div>
                  <div className="empty-title">No active builders</div>
                  <div className="empty-subtitle">Start a builder upgrade to see it here</div>
                </div>
              )}
            </section>

            <section className="progress-column lab-column" aria-label="Laboratory">
              <div className="progress-column-header">
                <h2>Laboratory</h2>
                <span className="progress-column-count">{laboratoryItems.length}</span>
              </div>
              <div className="progress-list-vertical">
                {laboratoryItems.map(({ account, upgrade, progress }, index) => {
                  const remaining = Math.max(0, new Date(upgrade.endTime).getTime() - now);
                  return (
                    <article className="progress-list-item" key={`${account._id}-${upgrade._id}`}>
                      <div className="progress-list-rank">{String(index + 1).padStart(2, '0')}</div>
                      <div className="progress-list-content">
                        <div className="progress-list-header">
                          <h3 title={account.name}>{account.name}</h3>
                        </div>
                        <div className="progress-list-task">
                          <span className="progress-list-task-name" title={upgrade.name}>{upgrade.name || 'Research'}</span>
                          <span className="progress-list-task-percent">{Math.round(progress)}%</span>
                        </div>
                        <div
                          className="progress-list-track"
                          role="progressbar"
                          aria-label={`${account.name} Laboratory progress`}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-valuenow={Math.round(progress)}
                        >
                          <span style={{ width: `${progress}%` }} />
                        </div>
                      </div>
                      <div className="progress-list-time">
                        <span className="progress-list-remaining">{formatDuration(remaining)}</span>
                        <span className="progress-list-status">Researching</span>
                      </div>
                    </article>
                  );
                })}
              </div>
              {laboratoryItems.length === 0 && (
                <div className="progress-column-empty">
                  <div className="empty-icon">🔬</div>
                  <div className="empty-title">No active research</div>
                  <div className="empty-subtitle">Start a research project to see it here</div>
                </div>
              )}
            </section>

            <section className="progress-column pets-column" aria-label="Pet House">
              <div className="progress-column-header">
                <h2>Pets</h2>
                <span className="progress-column-count">{petItems.length}</span>
              </div>
              <div className="progress-list-vertical">
                {petItems.map(({ account, upgrade, progress }, index) => {
                  const remaining = Math.max(0, new Date(upgrade.endTime).getTime() - now);
                  return (
                    <article className="progress-list-item" key={`${account._id}-${upgrade._id}`}>
                      <div className="progress-list-rank">{String(index + 1).padStart(2, '0')}</div>
                      <div className="progress-list-content">
                        <div className="progress-list-header">
                          <h3 title={account.name}>{account.name}</h3>
                        </div>
                        <div className="progress-list-task">
                          <span className="progress-list-task-name" title={upgrade.name}>{upgrade.name || 'Pet upgrade'}</span>
                          <span className="progress-list-task-percent">{Math.round(progress)}%</span>
                        </div>
                        <div
                          className="progress-list-track"
                          role="progressbar"
                          aria-label={`${account.name} Pet House progress`}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-valuenow={Math.round(progress)}
                        >
                          <span style={{ width: `${progress}%` }} />
                        </div>
                      </div>
                      <div className="progress-list-time">
                        <span className="progress-list-remaining">{formatDuration(remaining)}</span>
                        <span className="progress-list-status">Upgrading</span>
                      </div>
                    </article>
                  );
                })}
              </div>
              {petItems.length === 0 && (
                <div className="progress-column-empty">
                  <div className="empty-icon">🐾</div>
                  <div className="empty-title">No active pet upgrades</div>
                  <div className="empty-subtitle">Upgrade your pets to track their progress</div>
                </div>
              )}
            </section>
          </div>
        ) : (
          <div className="progress-empty-state">
            <div className="progress-empty-icon">⏳</div>
            <h2>No active upgrades</h2>
            <p>Start builder upgrades, laboratory research, or pet upgrades to see their progress here.</p>
            <Link className="button" href="/">Go to villages</Link>
          </div>
        )}
      </main>
    </div>
  );
}
