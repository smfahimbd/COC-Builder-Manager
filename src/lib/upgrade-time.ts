import type { Upgrade } from '@/types';

export function getUpgradeProgress(upgrade: Upgrade, now: number) {
  const start = new Date(upgrade.startTime).getTime();
  const end = new Date(upgrade.endTime).getTime();
  const recordedDuration = upgrade.duration * 60_000;
  const duration = Number.isFinite(start) && Number.isFinite(end) && end > start
    ? end - start
    : recordedDuration;
  if (!Number.isFinite(duration) || duration <= 0) return 0;

  const progressStart = Number.isFinite(start)
    ? start
    : Number.isFinite(end)
      ? end - duration
      : now;
  const remaining = end - now;
  const progress = Math.min(100, Math.max(0, ((now - progressStart) / duration) * 100));
  // Show 99% max until upgrade is fully complete (remaining <= 0)
  return remaining > 0 ? Math.min(99, progress) : 100;
}

export function formatDuration(milliseconds: number) {
  const totalSeconds = Math.ceil(Math.max(0, milliseconds) / 1000);

  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (days > 0) return `${days}d ${hours}h ${minutes}m`;
  if (hours > 0) return `${hours}h ${minutes}m ${seconds}s`;
  if (minutes > 0) return `${minutes}m ${seconds}s`;

  return `${seconds}s`;
}

export function formatRemaining(endTime: string, now: number) {
  const remaining = new Date(endTime).getTime() - now;

  if (!Number.isFinite(remaining) || remaining <= 0) return 'Free';

  const totalSeconds = Math.ceil(remaining / 1000);

  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (days > 0) return `${days}d ${hours}h left`;
  if (hours > 0) return `${hours}h ${minutes}m left`;
  if (minutes > 0) return `${minutes}m ${seconds}s left`;

  return `${seconds}s left`;
}