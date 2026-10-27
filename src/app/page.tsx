'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import Link from 'next/link';
import type { GameId, Upgrade, UpgradeSlotType } from '@/types';
import Button from '@/components/Button';
import Input from '@/components/Input';
import Modal from '@/components/Modal';
import Countdown from '@/components/Countdown';
import CocUpgradeCard from '@/components/CocUpgradeCard';
import { formatRemaining, getUpgradeProgress } from '@/lib/upgrade-time';

type ModalMode = 'create' | 'edit' | 'manageUpgrades' | 'addUpgrade' | 'editUpgrade' | null;
const ORDER_STORAGE_KEY = 'builder-tracker-account-order-v1';

function Icon({ name, className = '' }: { name: string; className?: string }) {
  const shared = { className, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, 'aria-hidden': true as const };
  switch (name) {
    case 'keep':
      return <svg {...shared}><path d="M4 20V9l8-6 8 6v11h-6v-6h-4v6H4Z" /><path d="M8 10h.01M16 10h.01" /></svg>;
    case 'people':
      return <svg {...shared}><path d="M16 20v-1.7a3.3 3.3 0 0 0-3.3-3.3H6.3A3.3 3.3 0 0 0 3 18.3V20" /><circle cx="9.5" cy="7" r="3.5" /><path d="M16 3.3a3.5 3.5 0 0 1 0 6.8M21 20v-1.7a3.3 3.3 0 0 0-2.5-3.2" /></svg>;
    case 'hammer':
      return <svg {...shared}><path d="m14 5 5 5-2 2-5-5" /><path d="m11 8-7 7 5 5 7-7" /><path d="m4 15 5 5" /><path d="M13 4 16 2l6 6-2 2" /></svg>;
    case 'leaf':
      return <svg {...shared}><path d="M20 4c-7 0-13 2-13 8a5 5 0 0 0 5 5c6 0 8-6 8-13Z" /><path d="M3 21c3-5 6-8 11-11" /></svg>;
    case 'plus':
      return <svg {...shared}><path d="M12 5v14M5 12h14" /></svg>;
    case 'edit':
      return <svg {...shared}><path d="m14 5 5 5M4 20l4.3-.9L20 7.4 16.6 4 4.9 15.7 4 20Z" /></svg>;
    case 'trash':
      return <svg {...shared}><path d="M4 7h16M10 11v6M14 11v6M6 7l1 14h10l1-14M9 7V4h6v3" /></svg>;
    case 'up':
      return <svg {...shared}><path d="m6 14 6-6 6 6" /></svg>;
    case 'down':
      return <svg {...shared}><path d="m6 10 6 6 6-6" /></svg>;
    case 'grip':
      return <svg {...shared}><circle cx="8" cy="6" r="1" fill="currentColor" /><circle cx="16" cy="6" r="1" fill="currentColor" /><circle cx="8" cy="12" r="1" fill="currentColor" /><circle cx="16" cy="12" r="1" fill="currentColor" /><circle cx="8" cy="18" r="1" fill="currentColor" /><circle cx="16" cy="18" r="1" fill="currentColor" /></svg>;
    case 'check':
      return <svg {...shared}><path d="m5 12 4 4L19 6" /></svg>;
    case 'alert':
      return <svg {...shared}><path d="M12 3 2.8 20h18.4L12 3Z" /><path d="M12 9v4M12 17h.01" /></svg>;
    case 'clock':
      return <svg {...shared}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>;
    case 'retry':
      return <svg {...shared}><path d="M20 7v5h-5M4 17v-5h5" /><path d="M5.6 9a7 7 0 0 1 11.6-2L20 12M4 12l2.8 5a7 7 0 0 0 11.6-2" /></svg>;
    default:
      return <svg {...shared}><circle cx="12" cy="12" r="8" /></svg>;
  }
}

function getActiveUpgrades(account: GameId, now = Date.now(), slotType?: UpgradeSlotType) {
  return (account.upgrades || [])
    .filter((upgrade) =>
      new Date(upgrade.endTime).getTime() > now
      && (slotType === undefined || (upgrade.slotType || 'builder') === slotType)
    )
    .sort((a, b) => new Date(a.endTime).getTime() - new Date(b.endTime).getTime());
}

function TimerSlotRow({
  title,
  gameName,
  upgrade,
  enabled,
  now,
  onAdd,
}: {
  title: string;
  gameName: string;
  upgrade?: Upgrade;
  enabled: boolean;
  now: number;
  onAdd: () => void;
}) {
  const progress = upgrade ? getUpgradeProgress(upgrade, now) : 0;

  return (
    <div className={`special-slot-row ${upgrade ? 'is-busy' : ''} ${!enabled ? 'is-disabled' : ''}`}>
      <div className="special-slot-topline">
        <div>
          <span className="special-slot-title">{title}</span>
          <span className="special-slot-status">
            {!enabled ? 'Not unlocked' : upgrade ? 'Upgrade in progress' : 'Ready'}
          </span>
        </div>
        <div className="special-slot-actions">
          {enabled && !upgrade && (
            <button className="slot-action" type="button" onClick={onAdd}>
              <Icon name="plus" /> Start
            </button>
          )}
        </div>
      </div>
      {upgrade ? (
        <div className="special-slot-progress">
          <div className="special-slot-task">
            <span>{upgrade.name || `${title} upgrade`}</span>
            <span>{Math.round(progress)}% · {formatRemaining(upgrade.endTime, now)}</span>
          </div>
          <div className="builder-progress-track" role="progressbar" aria-label={`${gameName} ${title} progress`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)}>
            <div className="builder-progress-fill is-busy" style={{ width: `${progress}%` }} />
          </div>
        </div>
      ) : (
        <p className="special-slot-hint">
          {!enabled ? 'Enable this when the Pet House is unlocked.' : 'Free'}
        </p>
      )}
    </div>
  );
}

function AvailabilityPanel({
  title,
  accounts,
  emptyMessage,
}: {
  title: string;
  accounts: { game: GameId; detail: string }[];
  emptyMessage: string;
}) {
  return (
    <section className="ready-accounts" aria-label={title}>
      <div className="ready-accounts-heading">
        <strong>{title}</strong>
        <span>{accounts.length} account{accounts.length === 1 ? '' : 's'} ready</span>
      </div>
      <div className="ready-account-list">
        {accounts.length > 0 ? accounts.map(({ game, detail }) => (
          <button
            className="ready-account-chip"
            key={game._id}
            type="button"
            onClick={() => document.getElementById(`account-${game._id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })}
          >
            <span>{game.name}</span>
            <strong>{detail}</strong>
          </button>
        )) : (
          <span className="ready-accounts-empty">{emptyMessage}</span>
        )}
      </div>
    </section>
  );
}

function durationToFields(duration: number) {
  const days = Math.floor(duration / 1440);
  const hours = Math.floor((duration % 1440) / 60);
  const minutes = duration % 60;
  return { days: String(days), hours: String(hours), minutes: String(minutes) };
}

function UpgradeDurationFields({
  values,
  onChange,
}: {
  values: { days: string; hours: string; minutes: string };
  onChange: (field: 'days' | 'hours' | 'minutes', value: string) => void;
}) {
  return (
    <div className="duration-grid">
      {(['days', 'hours', 'minutes'] as const).map((field) => (
        <Input
          key={field}
          label={field.charAt(0).toUpperCase() + field.slice(1)}
          type="number"
          min="0"
          max={field === 'hours' ? '23' : field === 'minutes' ? '59' : undefined}
          value={values[field]}
          onChange={(event) => onChange(field, event.target.value)}
          placeholder=""
        />
      ))}
    </div>
  );
}

function AccountSkeleton() {
  return (
    <div className="skeleton-card" aria-hidden="true">
      <div className="skeleton-head" />
      <div className="skeleton-body">
        <div className="skeleton-block short" />
        <div className="skeleton-block mid" />
        <div className="skeleton-row">{Array.from({ length: 5 }, (_, index) => <div className="skeleton-tile" key={index} />)}</div>
        <div className="skeleton-block" />
        <div className="skeleton-block" />
        <div className="skeleton-block mid" />
      </div>
    </div>
  );
}

export default function Home() {
  const [gameIds, setGameIds] = useState<GameId[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [selectedGameId, setSelectedGameId] = useState<GameId | null>(null);
  const [selectedUpgrade, setSelectedUpgrade] = useState<Upgrade | null>(null);
  const [orderIds, setOrderIds] = useState<string[]>([]);
  const [draftOrderIds, setDraftOrderIds] = useState<string[]>([]);
  const [showReorder, setShowReorder] = useState(false);
  const [savingOrder, setSavingOrder] = useState(false);
  const [addSlotType, setAddSlotType] = useState<UpgradeSlotType>('builder');
  const [now, setNow] = useState(0);
  const [modalError, setModalError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const legacyOrderMigrated = useRef(false);

  const [createName, setCreateName] = useState('');
  const [createBuilderCount, setCreateBuilderCount] = useState('5');
  const [createPetHouseEnabled, setCreatePetHouseEnabled] = useState(false);
  const [editName, setEditName] = useState('');
  const [editBuilderCount, setEditBuilderCount] = useState('5');
  const [editPetHouseEnabled, setEditPetHouseEnabled] = useState(false);
  const [duration, setDuration] = useState({ days: '', hours: '', minutes: '' });
  const [editDuration, setEditDuration] = useState({ days: '0', hours: '0', minutes: '0' });

  const fetchGameIds = useCallback(async (quiet = false) => {
    try {
      if (!quiet) setLoading(true);
      const response = await fetch('/api/game-ids', { cache: 'no-store' });
      if (!response.ok) throw new Error('Could not reach the account list. Try again in a moment.');
      let data = await response.json() as GameId[];

      if (!legacyOrderMigrated.current) {
        let saved: string[] = [];
        try {
          const parsed = JSON.parse(window.localStorage.getItem(ORDER_STORAGE_KEY) || '[]');
          if (Array.isArray(parsed)) {
            saved = [...new Set(parsed.filter((id): id is string => typeof id === 'string'))];
          }
        } catch {
          saved = [];
        }
        const present = new Set(data.map((game) => game._id));
        const migratedOrder = [
          ...saved.filter((id) => present.has(id)),
          ...data.map((game) => game._id).filter((id) => !saved.includes(id)),
        ];
        const serverOrder = data.map((game) => game._id);

        if (saved.some((id) => present.has(id)) && migratedOrder.some((id, index) => id !== serverOrder[index])) {
          const orderResponse = await fetch('/api/game-ids/order', {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ids: migratedOrder }),
          });
          if (!orderResponse.ok) {
            const body = await orderResponse.json().catch(() => ({}));
            throw new Error(body.error || 'Could not move the saved account order to the database.');
          }
          data = await orderResponse.json() as GameId[];
        }
        legacyOrderMigrated.current = true;
        try {
          window.localStorage.removeItem(ORDER_STORAGE_KEY);
        } catch {
          // The database remains the source of truth if browser storage is unavailable.
        }
      }

      setGameIds(data);
      const nextOrder = data.map((game) => game._id);
      setOrderIds(nextOrder);
      setError('');
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : 'Could not load accounts. Try again.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const initialLoad = window.setTimeout(() => { void fetchGameIds(); }, 0);
    const initialClock = window.setTimeout(() => setNow(Date.now()), 0);
    const clock = window.setInterval(() => setNow(Date.now()), 1_000);
    return () => {
      window.clearTimeout(initialLoad);
      window.clearTimeout(initialClock);
      window.clearInterval(clock);
    };
  }, [fetchGameIds]);

  const orderedGameIds = useMemo(() => {
    const byId = new Map(gameIds.map((game) => [game._id, game]));
    const ordered = orderIds.map((id) => byId.get(id)).filter((game): game is GameId => Boolean(game));
    gameIds.forEach((game) => {
      if (!orderIds.includes(game._id)) ordered.push(game);
    });
    return ordered;
  }, [gameIds, orderIds]);

  const overview = useMemo(() => {
    const total = gameIds.reduce((sum, game) => sum + game.builderCount, 0);
    const busy = gameIds.reduce((sum, game) => sum + Math.min(getActiveUpgrades(game, now, 'builder').length, game.builderCount), 0);
    return { total, busy, free: Math.max(0, total - busy) };
  }, [gameIds, now]);

  const allActiveUpgrades = useMemo(() => {
    const upgrades: { upgrade: Upgrade; gameName: string }[] = [];
    gameIds.forEach((game) => {
      const active = getActiveUpgrades(game, now);
      active.forEach((upgrade) => {
        upgrades.push({ upgrade, gameName: game.name });
      });
    });
    return upgrades.sort((a, b) => new Date(a.upgrade.endTime).getTime() - new Date(b.upgrade.endTime).getTime());
  }, [gameIds, now]);

  const availableAccounts = useMemo(
    () => orderedGameIds
      .map((game) => {
        const busy = Math.min(getActiveUpgrades(game, now, 'builder').length, game.builderCount);
        return { game, free: Math.max(0, game.builderCount - busy) };
      })
      .filter((account) => account.free > 0),
    [orderedGameIds, now],
  );
  const availableLaboratories = useMemo(
    () => orderedGameIds
      .filter((game) => getActiveUpgrades(game, now, 'laboratory').length === 0)
      .map((game) => ({ game, detail: 'Ready' })),
    [orderedGameIds, now],
  );
  const availablePetHouses = useMemo(
    () => orderedGameIds
      .filter((game) =>
        game.petHouseEnabled === true
        && getActiveUpgrades(game, now, 'pet-house').length === 0
      )
      .map((game) => ({ game, detail: 'Ready' })),
    [orderedGameIds, now],
  );
  const orderChanged = draftOrderIds.join('|') !== orderIds.join('|');
  const managedGame = selectedGameId
    ? gameIds.find((game) => game._id === selectedGameId._id) ?? selectedGameId
    : null;
  const managedUpgrades = managedGame ? getActiveUpgrades(managedGame, now) : [];
  const activePetHouseUpgrade = selectedGameId
    ? getActiveUpgrades(selectedGameId, now, 'pet-house')[0]
    : undefined;

  const openModal = (mode: ModalMode) => {
    setModalError('');
    setModalMode(mode);
  };
  const closeModal = () => {
    setModalMode(null);
    setModalError('');
    setSubmitting(false);
  };
  const durationInMinutes = (value: { days: string; hours: string; minutes: string }) =>
    (Number(value.days) || 0) * 1440 + (Number(value.hours) || 0) * 60 + (Number(value.minutes) || 0);

  const handleCreateAccount = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setModalError('');
    try {
      const response = await fetch('/api/game-ids', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: createName.trim(), builderCount: Number(createBuilderCount), petHouseEnabled: createPetHouseEnabled }),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.error || 'Could not create this account.');
      }
      await fetchGameIds(true);
      setCreateName('');
      setCreateBuilderCount('5');
      setCreatePetHouseEnabled(false);
      setShowReorder(false);
      closeModal();
    } catch (caught) {
      setModalError(caught instanceof Error ? caught.message : 'Could not create this account.');
    } finally {
      setSubmitting(false);
    }
  };

  const openEditAccount = (game: GameId) => {
    setSelectedGameId(game);
    setEditName(game.name);
    setEditBuilderCount(String(game.builderCount));
    setEditPetHouseEnabled(game.petHouseEnabled === true);
    openModal('edit');
  };

  const openManageUpgrades = (game: GameId) => {
    setSelectedGameId(game);
    openModal('manageUpgrades');
  };

  const handleEditAccount = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedGameId) return;
    setSubmitting(true);
    setModalError('');
    try {
      const response = await fetch(`/api/game-ids/${selectedGameId._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: editName.trim(),
          builderCount: Number(editBuilderCount),
          petHouseEnabled: editPetHouseEnabled,
        }),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.error || 'Could not save account changes.');
      }
      await fetchGameIds(true);
      closeModal();
      setSelectedGameId(null);
    } catch (caught) {
      setModalError(caught instanceof Error ? caught.message : 'Could not save account changes.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteAccount = async (game: GameId) => {
    if (!window.confirm(`Delete “${game.name}” and its tracked upgrades? This cannot be undone.`)) return;
    try {
      const response = await fetch(`/api/game-ids/${game._id}`, { method: 'DELETE' });
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.error || 'Could not delete account.');
      }
      await fetchGameIds(true);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not delete account.');
    }
  };

  const openAddUpgrade = (game: GameId, slotType: UpgradeSlotType = 'builder') => {
    setSelectedGameId(game);
    setAddSlotType(slotType);
    setDuration({ days: '', hours: '', minutes: '' });
    openModal('addUpgrade');
  };

const handleDurationChange = (
  field: 'days' | 'hours' | 'minutes',
  value: string
) => {
  setDuration((current) => ({
    ...current,
    [field]: value,
  }));
};

  const handleAddUpgrade = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedGameId) return;
    const totalMinutes = durationInMinutes(duration);
    if (totalMinutes < 1) {
      setModalError('Choose an upgrade duration of at least one minute.');
      return;
    }
    setSubmitting(true);
    setModalError('');
    try {
      const response = await fetch(`/api/game-ids/${selectedGameId._id}/upgrades`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'Upgrade', duration: totalMinutes, slotType: addSlotType }),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.error || 'Could not start this upgrade.');
      }
      await fetchGameIds(true);
      closeModal();
    } catch (caught) {
      setModalError(caught instanceof Error ? caught.message : 'Could not start this upgrade.');
    } finally {
      setSubmitting(false);
    }
  };

  const openEditUpgrade = (game: GameId, upgrade: Upgrade) => {
    setSelectedGameId(game);
    setSelectedUpgrade(upgrade);
    setEditDuration(durationToFields(upgrade.duration));
    openModal('editUpgrade');
  };

  const handleEditUpgrade = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedGameId || !selectedUpgrade) return;
    const totalMinutes = durationInMinutes(editDuration);
    if (totalMinutes < 1) {
      setModalError('Choose an upgrade duration of at least one minute.');
      return;
    }
    setSubmitting(true);
    setModalError('');
    try {
      const response = await fetch(`/api/game-ids/${selectedGameId._id}/upgrades/${selectedUpgrade._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: selectedUpgrade.name || 'Upgrade', duration: totalMinutes }),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.error || 'Could not update this upgrade.');
      }
      await fetchGameIds(true);
      closeModal();
      setSelectedUpgrade(null);
    } catch (caught) {
      setModalError(caught instanceof Error ? caught.message : 'Could not update this upgrade.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleRemoveUpgrade = async (game: GameId, upgrade: Upgrade) => {
    if (!window.confirm('Delete this upgrade timer?')) return;
    setModalError('');
    try {
      const response = await fetch(`/api/game-ids/${game._id}/upgrades/${upgrade._id}`, { method: 'DELETE' });
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.error || 'Could not remove this upgrade.');
      }
      await fetchGameIds(true);
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : 'Could not remove this upgrade.';
      if (modalMode === 'manageUpgrades') setModalError(message);
      else setError(message);
    }
  };

  const moveDraftAccount = (id: string, targetIndex: number) => {
    setDraftOrderIds((current) => {
      const sourceIndex = current.indexOf(id);
      if (sourceIndex < 0 || targetIndex < 0 || targetIndex >= current.length || sourceIndex === targetIndex) return current;
      const next = [...current];
      const [moved] = next.splice(sourceIndex, 1);
      next.splice(targetIndex, 0, moved);
      return next;
    });
  };

  const [selectedForMove, setSelectedForMove] = useState<string | null>(null);
  const [draggedId, setDraggedId] = useState<string | null>(null);

  const handleItemClick = (id: string) => {
    console.log('handleItemClick called with:', id, 'selectedForMove:', selectedForMove);
    if (selectedForMove === null) {
      // First click - select the item
      console.log('Selecting item:', id);
      setSelectedForMove(id);
    } else if (selectedForMove === id) {
      // Click same item - deselect
      console.log('Deselecting item:', id);
      setSelectedForMove(null);
    } else {
      // Click different item - move selected item to this position
      const targetIndex = draftOrderIds.indexOf(id);
      console.log('Moving item from:', selectedForMove, 'to index:', targetIndex);
      moveDraftAccount(selectedForMove, targetIndex);
      setSelectedForMove(null);
    }
  };

  const handleDragStart = (e: React.DragEvent, id: string) => {
    e.dataTransfer.effectAllowed = 'move';
    setDraggedId(id);
    setSelectedForMove(null);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, targetId: string) => {
    e.preventDefault();
    if (!draggedId || draggedId === targetId) return;
    const targetIndex = draftOrderIds.indexOf(targetId);
    moveDraftAccount(draggedId, targetIndex);
    setDraggedId(null);
  };

  const handleDragEnd = () => {
    setDraggedId(null);
  };

  const saveAccountOrder = async () => {
    setSavingOrder(true);
    setError('');
    try {
      const response = await fetch('/api/game-ids/order', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: draftOrderIds }),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => ({}));
        throw new Error(body.error || 'Could not save the account order.');
      }
      const data = await response.json() as GameId[];
      setGameIds(data);
      setOrderIds(data.map((game) => game._id));
      setShowReorder(false);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not save the account order.');
    } finally {
      setSavingOrder(false);
    }
  };

  const activeModalTitle = modalMode === 'create'
    ? 'Add a game account'
    : modalMode === 'edit'
      ? 'Account settings'
      : modalMode === 'manageUpgrades'
        ? 'Manage upgrades'
      : modalMode === 'addUpgrade'
        ? addSlotType === 'laboratory'
          ? 'Start laboratory research'
          : addSlotType === 'pet-house'
            ? 'Start Pet House upgrade'
            : 'Start a builder upgrade'
        : 'Adjust upgrade timer';

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand-lockup">
          <div className="brand-mark"><Icon name="keep" /></div>
          <div>
            <div className="brand-name">Builder Ledger</div>
            <div className="brand-caption">Village operations</div>
          </div>
        </div>
        <div className="top-status"><span className="status-dot" /> Your villages, in order</div>
      </header>

      <main className="main-wrap">
        <section className="hero">
          <div>
            <div className="eyebrow"><span className="eyebrow-rule" /> Command the worksite</div>
            <h1>Every builder,<br />accounted for.</h1>
            <p className="hero-copy">Keep each village moving. See which builders are working, which are ready, and how long until the next upgrade comes home.</p>
          </div>
          <div className="hero-actions">
            <span className="refresh-note">Timers update live</span>
            <Button onClick={() => openModal('create')}><Icon name="plus" /> Add account</Button>
          </div>
        </section>

        <section className="overview" aria-label="All account totals">
          <div className="overview-cell">
            <div className="overview-emblem"><Icon name="people" /></div>
            <div><div className="overview-value">{gameIds.length}</div><div className="overview-label">Accounts</div></div>
          </div>
          <div className="overview-cell">
            <div className="overview-emblem amber"><Icon name="hammer" /></div>
            <div><div className="overview-value">{overview.total}</div><div className="overview-label">Builders total</div></div>
          </div>
          <div className="overview-cell">
            <div className="overview-emblem brick"><Icon name="clock" /></div>
            <div><div className="overview-value">{overview.busy}</div><div className="overview-label">Working now</div></div>
          </div>
          <div className="overview-cell">
            <div className="overview-emblem"><Icon name="leaf" /></div>
            <div><div className="overview-value">{overview.free}</div><div className="overview-label">Ready to build</div></div>
          </div>
        </section>

        <div className="availability-grid" aria-label="Available work slots">
          <AvailabilityPanel
            title="Builders available"
            accounts={availableAccounts.map(({ game, free }) => ({ game, detail: `${free} free` }))}
            emptyMessage="No accounts have free builders right now."
          />
          <AvailabilityPanel
            title="Laboratory available"
            accounts={availableLaboratories}
            emptyMessage="No laboratories are available right now."
          />
          <AvailabilityPanel
            title="Pet House available"
            accounts={availablePetHouses}
            emptyMessage="No enabled Pet Houses are available right now."
          />
        </div>

        {error && (
          <div className="notice" role="alert">
            <div className="notice-content"><Icon name="alert" /> <span>{error}</span></div>
            <button className="notice-dismiss" type="button" onClick={() => setError('')} aria-label="Dismiss message">Dismiss</button>
          </div>
        )}

        <div className="section-heading">
          <div>
            <h2>Your villages</h2>
            <p className="section-subtitle">A clear view of every active worksite.</p>
          </div>
          <div className="section-heading-actions">
            <div className="account-total">{loading ? 'SYNCING' : `${String(gameIds.length).padStart(2, '0')} ACCOUNT${gameIds.length === 1 ? '' : 'S'}`}</div>
            <Link className="button button-quiet" href="/progress">Builder progress</Link>
            {gameIds.length > 0 && (
              <Button
                variant="secondary"
                onClick={() => {
                  setDraftOrderIds(orderedGameIds.map((game) => game._id));
                  setShowReorder((current) => !current);
                }}
              >
                {showReorder ? 'Close reorder' : 'Reorder accounts'}
              </Button>
            )}
          </div>
        </div>

        {loading && gameIds.length === 0 ? (
          <div className="account-grid" aria-label="Loading accounts">
            {Array.from({ length: 4 }, (_, index) => <AccountSkeleton key={index} />)}
          </div>
        ) : error && gameIds.length === 0 ? (
          <div className="load-error" role="alert">
            <h2>Unable to load your villages</h2>
            <p>{error}</p>
            <Button onClick={() => void fetchGameIds()}><Icon name="retry" /> Try again</Button>
          </div>
        ) : gameIds.length === 0 ? (
          <div className="empty-state">
            <div className="empty-art"><Icon name="keep" /></div>
            <h3>A fresh plot of land</h3>
            <p>Add your first game account to start tracking builder availability and upgrade timers across your villages.</p>
            <Button onClick={() => openModal('create')}><Icon name="plus" /> Add your first account</Button>
          </div>
        ) : (
          <>
            {showReorder ? (
              <section className="reorder-panel" aria-label="Reorder village accounts">
                <div className="reorder-panel-heading">
                  <div>
                    <h3>Account order</h3>
                    <p>Set each village’s position. The saved order is shared through the database.</p>
                  </div>
                  <div className="reorder-panel-actions">
                    <Button variant="secondary" onClick={() => setShowReorder(false)}>Cancel</Button>
                    <Button onClick={() => void saveAccountOrder()} disabled={!orderChanged || savingOrder}>
                      {savingOrder ? 'Saving…' : 'Save order'}
                    </Button>
                  </div>
                </div>
                <ol className="reorder-list">
                  {draftOrderIds.map((id, index) => {
                    const game = gameIds.find((item) => item._id === id);
                    if (!game) return null;
                    return (
                      <li
                        className={`reorder-item ${selectedForMove === game._id ? 'is-selected' : ''} ${draggedId === game._id ? 'is-dragging' : ''}`}
                        key={game._id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, game._id)}
                        onDragOver={handleDragOver}
                        onDrop={(e) => handleDrop(e, game._id)}
                        onDragEnd={handleDragEnd}
                        role="button"
                        tabIndex={0}
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleItemClick(game._id);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            handleItemClick(game._id);
                          }
                        }}
                      >
                        <span className="reorder-index">{String(index + 1).padStart(2, '0')}</span>
                        <div className="reorder-name">
                          <strong>{game.name}</strong>
                          <span>{game.builderCount} builders</span>
                        </div>
                        {selectedForMove === game._id && (
                          <div className="reorder-move-hint">Click another item to move here</div>
                        )}
                      </li>
                    );
                  })}
                </ol>
              </section>
            ) : (
              <div className="account-grid">
                {orderedGameIds.map((game, index) => {
                  const activeUpgrades = getActiveUpgrades(game, now);
                  const builderUpgrades = getActiveUpgrades(game, now, 'builder');
                  const laboratoryUpgrade = getActiveUpgrades(game, now, 'laboratory')[0];
                  const petHouseUpgrade = getActiveUpgrades(game, now, 'pet-house')[0];
                  const total = game.builderCount;
                  const busyCount = Math.min(builderUpgrades.length, total);
                  const freeCount = Math.max(0, total - busyCount);
                  const initials = game.name.trim().slice(0, 1).toUpperCase() || 'V';
                  return (
                    <article id={`account-${game._id}`} key={game._id} className="account-card">
                      <div className="card-topline" />
                      <div className="card-content">
                        <div className="card-head">
                          <div className="account-identity">
                            <div className="account-crest" aria-hidden="true">{initials}</div>
                            <div className="account-title-wrap">
                              <h3 className="account-name" title={game.name}>{game.name}</h3>
                              <div className="account-caption"><span className="account-serial">#{String(index + 1).padStart(2, '0')}</span> Village account</div>
                            </div>
                          </div>
                          <div className="card-tools">
                            <button
                              className="manage-upgrades-button"
                              type="button"
                              aria-label={`Manage upgrades for ${game.name}`}
                              title="Manage upgrades"
                              onClick={() => openManageUpgrades(game)}
                            >
                              <Icon name="clock" />
                              <span>Timers</span>
                              <span className="manage-upgrades-count">{activeUpgrades.length}</span>
                            </button>
                            <button className="icon-button" type="button" aria-label={`Edit ${game.name}`} title="Edit account" onClick={() => openEditAccount(game)}>
                              <Icon name="edit" />
                            </button>
                            <button className="icon-button" type="button" aria-label={`Delete ${game.name}`} title="Delete account" onClick={() => void handleDeleteAccount(game)}>
                              <Icon name="trash" />
                            </button>
                          </div>
                        </div>

                        <div className="stats-row" aria-label={`${total} builders, ${busyCount} busy, ${freeCount} free`}>
                          <div className="stat-item"><div className="stat-number">{total}</div><div className="stat-label">Total</div></div>
                          <div className="stat-item"><div className="stat-number busy">{busyCount}</div><div className="stat-label">Busy</div></div>
                          <div className="stat-item"><div className="stat-number free">{freeCount}</div><div className="stat-label">Free</div></div>
                        </div>

                        <div className="builder-section-head">
                          <h4 className="mini-section-title">Builder crew</h4>
                          <span className="builder-availability">{freeCount === 0 ? 'All assigned' : `${freeCount} ready`}</span>
                        </div>
                        <div className="builder-progress-list" aria-label={`${busyCount} busy builders out of ${total}`}>
                          {Array.from({ length: total }, (_, builderIndex) => {
                            const upgrade = builderIndex < freeCount
                              ? undefined
                              : builderUpgrades[builderIndex - freeCount];
                            const hasUpgrade = Boolean(upgrade);
                            const progress = upgrade ? getUpgradeProgress(upgrade, now) : 0;
                            return (
                              <div className={`builder-progress-row ${hasUpgrade ? 'is-busy' : 'is-free'}`} key={builderIndex}>
                                <span className="builder-progress-name">Builder {String(builderIndex + 1).padStart(2, '0')}</span>
                                <div
                                  className="builder-progress-track"
                                  role="progressbar"
                                  aria-label={hasUpgrade ? `Builder ${builderIndex + 1} upgrade progress` : `Builder ${builderIndex + 1} available`}
                                  aria-valuemin={0}
                                  aria-valuemax={100}
                                  aria-valuenow={hasUpgrade ? Math.round(progress) : 100}
                                >
                                  <div
                                    className={`builder-progress-fill ${hasUpgrade ? 'is-busy' : 'is-free'}`}
                                    style={{ width: `${hasUpgrade ? progress : 100}%` }}
                                  />
                                </div>
                                {upgrade ? (
                                  <>
                                    <span className="builder-progress-percent">{Math.round(progress)}%</span>
                                    <span className="builder-progress-remaining">{formatRemaining(upgrade.endTime, now)}</span>
                                  </>
                                ) : (
                                  <span className="builder-progress-state">Free</span>
                                )}
                              </div>
                            );
                          })}
                        </div>

                         <section className="special-slot-section" aria-label="Laboratory and Pet House timers">
                          <TimerSlotRow
                            title="Laboratory"
                            gameName={game.name}
                            upgrade={laboratoryUpgrade}
                            enabled
                            now={now}
                            onAdd={() => openAddUpgrade(game, 'laboratory')}
                          />
                          {game.petHouseEnabled === true && (
                            <TimerSlotRow
                              title="Pet House"
                              gameName={game.name}
                              upgrade={petHouseUpgrade}
                              enabled
                              now={now}
                              onAdd={() => openAddUpgrade(game, 'pet-house')}
                            />
                          )}
                        </section>
                        
                        <div className="card-footer">
                          <Button variant="success" disabled={freeCount === 0} onClick={() => openAddUpgrade(game)}>
                            <Icon name="plus" /> {freeCount === 0 ? 'No builders available' : 'Add builder upgrade'}
                          </Button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
            <div className="footer-note"><strong>Builder Ledger</strong> · Account order is saved in the database. Timers stay synced with your village data.</div>
          </>
        )}
      </main>

      <Modal isOpen={modalMode !== null} onClose={closeModal} title={activeModalTitle}>
        <div className="modal-heading">
          <div>
            <div className="modal-eyebrow">Village records</div>
            <h2 className="modal-title">{activeModalTitle}</h2>
          </div>
          <button className="modal-close" type="button" onClick={closeModal} aria-label="Close dialog">×</button>
        </div>

        {modalMode === 'create' && (
          <form onSubmit={(event) => void handleCreateAccount(event)} className="form-stack">
            <Input label="Account name" name="account-name" value={createName} onChange={(event) => setCreateName(event.target.value)} placeholder="For example, Main village" maxLength={48} required autoFocus />
            <div>
              <Input label="Builder count" name="builder-count" type="number" min="1" max="20" value={createBuilderCount} onChange={(event) => setCreateBuilderCount(event.target.value)} required />
              <p className="field-help">Set the number of builders available in this village.</p>
            </div>
            <div className="pet-house-setting">
              <label className="pet-house-setting-control">
                <span className="pet-house-setting-copy">
                  <strong>Pet House</strong>
                  <small>{createPetHouseEnabled ? 'Adding to this account' : 'Not adding to this account'}</small>
                </span>
                <input
                  type="checkbox"
                  checked={createPetHouseEnabled}
                  onChange={(event) => setCreatePetHouseEnabled(event.target.checked)}
                  aria-label="Add Pet House to this account"
                />
              </label>
              <p className="field-help">
                Add Pet House for tracking pet upgrades separately from builders.
              </p>
            </div>
            {modalError && <div className="form-error" role="alert">{modalError}</div>}
            <div className="modal-actions">
              <Button type="button" variant="secondary" onClick={closeModal}>Back</Button>
              <Button type="submit" disabled={submitting || !createName.trim()}>{submitting ? 'Creating…' : 'Create account'}</Button>
            </div>
          </form>
        )}

        {modalMode === 'edit' && (
          <form onSubmit={(event) => void handleEditAccount(event)} className="form-stack">
            <Input label="Account name" name="edit-account-name" value={editName} onChange={(event) => setEditName(event.target.value)} maxLength={48} required autoFocus />
            <div>
              <Input label="Builder count" name="edit-builder-count" type="number" min="1" max="20" value={editBuilderCount} onChange={(event) => setEditBuilderCount(event.target.value)} required />
              <p className="field-help">Builder availability updates immediately after saving.</p>
            </div>
            <div className="pet-house-setting">
              <label className="pet-house-setting-control">
                <span className="pet-house-setting-copy">
                  <strong>Pet House</strong>
                  <small>{editPetHouseEnabled ? 'Added to this account' : 'Not added to this account'}</small>
                </span>
                <input
                  type="checkbox"
                  checked={editPetHouseEnabled}
                  onChange={(event) => setEditPetHouseEnabled(event.target.checked)}
                  disabled={submitting || Boolean(activePetHouseUpgrade)}
                  aria-label="Add Pet House to this account"
                />
              </label>
              <p className="field-help">
                {activePetHouseUpgrade
                  ? 'Cancel the active Pet House timer before removing this slot.'
                  : 'Add or remove Pet House for this account only.'}
              </p>
            </div>
            {modalError && <div className="form-error" role="alert">{modalError}</div>}
            <div className="modal-actions">
              <Button type="button" variant="secondary" onClick={closeModal}>Back</Button>
              <Button type="submit" disabled={submitting || !editName.trim()}>{submitting ? 'Saving…' : 'Save changes'}</Button>
            </div>
          </form>
        )}

        {modalMode === 'manageUpgrades' && managedGame && (
          <div className="form-stack">
            <div className="modal-account-note"><Icon name="clock" /> Active timers in <strong>{managedGame.name}</strong></div>
            {managedUpgrades.length > 0 ? (
              <div className="manage-upgrade-list">
                {managedUpgrades.map((upgrade) => (
                  <div className="manage-upgrade-item" key={upgrade._id}>
                    <div className="upgrade-titleline">
                      <span className="upgrade-name-group">
                        <span className="upgrade-slot-badge">
                          {(upgrade.slotType || 'builder') === 'laboratory'
                            ? 'LAB'
                            : (upgrade.slotType || 'builder') === 'pet-house'
                              ? 'PET'
                              : 'BUILDER'}
                        </span>
                        <span className="upgrade-name" title={upgrade.name}>{upgrade.name || 'Upgrade'}</span>
                      </span>
                      <Countdown
                        endTime={new Date(upgrade.endTime)}
                        startTime={new Date(upgrade.startTime)}
                        onFinish={() => { void fetchGameIds(true); }}
                      />
                    </div>
                    <div className="manage-upgrade-controls">
                      <button
                        className="icon-button"
                        type="button"
                        aria-label={`Edit ${upgrade.name || 'upgrade'} timer`}
                        title="Edit timer"
                        onClick={() => openEditUpgrade(managedGame, upgrade)}
                      >
                        <Icon name="edit" />
                      </button>
                      <button
                        className="icon-button"
                        type="button"
                        aria-label={`Delete ${upgrade.name || 'upgrade'} timer`}
                        title="Delete timer"
                        onClick={() => void handleRemoveUpgrade(managedGame, upgrade)}
                      >
                        <Icon name="trash" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-upgrades">
                <span className="empty-check"><Icon name="check" /></span>
                <span>No active upgrade timers in this village.</span>
              </div>
            )}
            {modalError && <div className="form-error" role="alert">{modalError}</div>}
            <div className="modal-actions">
              <Button type="button" variant="secondary" onClick={closeModal}>Close</Button>
            </div>
          </div>
        )}

        {modalMode === 'addUpgrade' && selectedGameId && (
          <form onSubmit={(event) => void handleAddUpgrade(event)} className="form-stack">
            <div className="modal-account-note">
              <Icon name="keep" />
              {addSlotType === 'laboratory'
                ? <>Adding a research timer to <strong>{selectedGameId.name}</strong></>
                : addSlotType === 'pet-house'
                  ? <>Adding a Pet House timer to <strong>{selectedGameId.name}</strong></>
                  : <>Adding a builder task to <strong>{selectedGameId.name}</strong></>}
            </div>
            <div>
              <div className="field-label">Upgrade duration</div>
              <UpgradeDurationFields values={duration} onChange={handleDurationChange} />
              <p className="field-help">The timer starts as soon as you add this upgrade.</p>
            </div>
            {modalError && <div className="form-error" role="alert">{modalError}</div>}
            <div className="modal-actions">
              <Button type="button" variant="secondary" onClick={closeModal}>Back</Button>
              <Button type="submit" disabled={submitting}>{submitting ? 'Starting…' : 'Start upgrade'}</Button>
            </div>
          </form>
        )}

        {modalMode === 'editUpgrade' && selectedGameId && selectedUpgrade && (
          <form onSubmit={(event) => void handleEditUpgrade(event)} className="form-stack">
            <div className="modal-account-note"><Icon name="clock" /> Adjusting timer in <strong>{selectedGameId.name}</strong></div>
            <div>
              <div className="field-label">New duration</div>
              <UpgradeDurationFields values={editDuration} onChange={(field, value) => setEditDuration((current) => ({ ...current, [field]: value }))} />
              <p className="field-help">Saving resets the timer from the current time.</p>
            </div>
            {modalError && <div className="form-error" role="alert">{modalError}</div>}
            <div className="modal-actions">
              <Button type="button" variant="secondary" onClick={closeModal}>Back</Button>
              <Button type="submit" disabled={submitting}>{submitting ? 'Saving…' : 'Save timer'}</Button>
            </div>
          </form>
        )}

      </Modal>
    </div>
  );
}
