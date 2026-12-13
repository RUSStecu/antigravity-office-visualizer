import React from 'react';
import type { OfficeStats, SelectedConversation } from '../core/types';

interface BottomBarProps {
  stats: OfficeStats;
  selected: SelectedConversation | null;
}

export const BottomBar: React.FC<BottomBarProps> = ({ stats, selected }) => {
  const totalTokens =
    (selected?.tokens?.input ?? 0) +
    (selected?.tokens?.cacheRead ?? 0) +
    (selected?.tokens?.output ?? 0);

  return (
    <footer className="bottom-bar glass">
      <div className="status-pills">
        <span className="pill">
          <i className="dot c-working" />
          Kerja <b>{stats.working ?? 0}</b>
        </span>
        <span className="pill">
          <i className="dot c-chatting" />
          Diskusi <b>{stats.chatting ?? 0}</b>
        </span>
        <span className="pill">
          <i className="dot c-coffee" />
          Ngopi <b>{stats.coffee ?? 0}</b>
        </span>
        <span className="pill">
          <i className="dot c-rest" />
          Santai <b>{stats.rest ?? 0}</b>
        </span>
        <span className="pill">
          <i className="dot c-gaming" />
          Main PS5 <b>{stats.gaming ?? 0}</b>
        </span>
        <span className="pill">
          <i className="dot c-walking" />
          Jalan <b>{stats.walking ?? 0}</b>
        </span>
      </div>

      <div className="telemetry-meta">
        <span>Model: {selected?.model || '-'}</span>
        <span>Token Sesi: {totalTokens.toLocaleString('id-ID')}</span>
      </div>
    </footer>
  );
};
