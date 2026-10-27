import React, { useEffect, useRef, useState } from 'react';
import { formatDuration } from '@/lib/upgrade-time';

interface CountdownProps {
  endTime: Date;
  startTime: Date;
  onFinish?: () => void;
}

const Countdown: React.FC<CountdownProps> = ({ endTime, startTime, onFinish }) => {
  const start = new Date(startTime).getTime();
  const end = new Date(endTime).getTime();
  const [timeLeft, setTimeLeft] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const finishedRef = useRef(false);
  const onFinishRef = useRef(onFinish);

  useEffect(() => {
    onFinishRef.current = onFinish;
  }, [onFinish]);

  useEffect(() => {
    finishedRef.current = false;
    const update = () => {
      const now = Date.now();
      const remaining = end - now;
      const total = end - start;
      const done = remaining <= 0;
      setTimeLeft(Math.max(0, remaining));
      const progress = total > 0 ? Math.min(100, Math.max(0, ((now - start) / total) * 100)) : 100;
      // Show 99% max until upgrade is fully complete (remaining <= 0)
      setProgress(remaining > 0 ? Math.min(99, progress) : 100);
      setIsFinished(done);
      if (done && !finishedRef.current) {
        finishedRef.current = true;
        onFinishRef.current?.();
      }
    };
    const initialUpdate = window.setTimeout(update, 0);
    const timer = window.setInterval(update, 1000);
    return () => {
      window.clearTimeout(initialUpdate);
      window.clearInterval(timer);
    };
  }, [start, end]);

  return (
    <div className="countdown-wrap" aria-label={isFinished ? 'Upgrade completed' : `${formatDuration(timeLeft)} remaining`}>
      <span className={`upgrade-time ${isFinished ? 'done' : ''}`}>
        {isFinished ? 'Free' : formatDuration(timeLeft)}
      </span>
      <div className="progress-track" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(progress)}>
        <div className="progress-fill" style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
};

export default Countdown;
