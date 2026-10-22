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
  return Math.min(100, Math.max(0, ((now - progressStart) / duration) * 100));
}

export function formatDuration(milliseconds: number) {
  const totalMinutes = Math.ceil(Math.max(0, milliseconds) / 60_000);
  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const minutes = totalMinutes % 60;

  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
  return `${totalMinutes}m`;
}

export function formatRemaining(endTime: string, now: number) {
  const remaining = new Date(endTime).getTime() - now;
  return remaining <= 0 ? 'Ready' : `${formatDuration(remaining)} left`;
}
