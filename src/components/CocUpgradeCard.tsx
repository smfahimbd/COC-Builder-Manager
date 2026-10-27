import React from 'react';
import type { Upgrade } from '@/types';
import { getUpgradeProgress, formatRemaining } from '@/lib/upgrade-time';

interface CocUpgradeCardProps {
  upgrade: Upgrade;
  now: number;
  icon?: string;
  gameName?: string;
}

const CocUpgradeCard: React.FC<CocUpgradeCardProps> = ({ upgrade, now, icon, gameName }) => {
  const progress = getUpgradeProgress(upgrade, now);
  const remaining = formatRemaining(upgrade.endTime, now);
  const isComplete = remaining === 'Free';
  const displayProgress = isComplete ? 100 : Math.min(99, progress);

  return (
    <div className="coc-upgrade-card">
      <div className="coc-upgrade-icon">{icon || upgrade.name?.charAt(0) || 'U'}</div>
      <div className="coc-upgrade-content">
        <h3 className="coc-upgrade-name" title={upgrade.name}>{upgrade.name || 'Upgrade'}</h3>
        {gameName && <div className="coc-upgrade-game">{gameName}</div>}
        <div className="coc-upgrade-info">
          <span className="coc-upgrade-percent">{Math.round(displayProgress)}%</span>
          <span className="coc-upgrade-time">{remaining}</span>
        </div>
        <div className="coc-upgrade-progress" role="progressbar" aria-label={`${upgrade.name} progress`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(displayProgress)}>
          <div className="coc-upgrade-progress-fill" style={{ width: `${displayProgress}%` }} />
        </div>
      </div>
      <div className={`coc-upgrade-status ${isComplete ? 'free' : ''}`}>
        {isComplete ? 'Free' : 'In Progress'}
      </div>
    </div>
  );
};

export default CocUpgradeCard;
