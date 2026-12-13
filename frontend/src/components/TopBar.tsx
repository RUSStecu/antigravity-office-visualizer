import React from 'react';
import type { ConversationMeta, OfficeTheme, ViewMode } from '../core/types';

interface TopBarProps {
  isConnected: boolean;
  isLiveRunning: boolean;
  subtitle: string;
  conversations: ConversationMeta[];
  selectedConv: string;
  onSelectConv: (id: string) => void;
  mode: ViewMode;
  onChangeMode: (mode: ViewMode) => void;
  theme: OfficeTheme;
  onToggleTheme: () => void;
  drawerOpen: boolean;
  onToggleDrawer: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  isConnected,
  isLiveRunning,
  subtitle,
  conversations,
  selectedConv,
  onSelectConv,
  mode,
  onChangeMode,
  theme,
  onToggleTheme,
  drawerOpen,
  onToggleDrawer,
}) => {
  const activeDot = mode === 'demo' || (isConnected && isLiveRunning);

  return (
    <header className="top-bar glass">
      <div className="brand">
        <span className={`pulse-dot ${activeDot ? 'live' : ''}`} />
        <div>
          <div className="brand-title">
            Antigravity Corp <span className="badge-3d">Pixel Agents HQ</span>
          </div>
          <div className="brand-sub">{subtitle}</div>
        </div>
      </div>

      <div className="controls">
        <select
          className="select-input"
          value={selectedConv}
          onChange={(e) => onSelectConv(e.target.value)}
          title="Pilih percakapan Antigravity"
        >
          <option value="auto">Auto (Sesi Terbaru)</option>
          {conversations.map((c) => (
            <option key={c.id} value={c.id}>
              {c.isLive ? '● ' : ''}
              {c.title.slice(0, 46)}
            </option>
          ))}
        </select>

        <div className="mode-group" role="group" aria-label="Mode visualisasi">
          {(['live', 'replay', 'demo'] as const).map((m) => (
            <button
              key={m}
              className={`mode-btn ${mode === m ? 'active' : ''}`}
              onClick={() => onChangeMode(m)}
            >
              {m === 'live' ? 'Live' : m === 'replay' ? 'Replay Sesi' : 'Demo Kantor'}
            </button>
          ))}
        </div>

        <button
          className="icon-btn"
          onClick={onToggleTheme}
          title="Ganti suasana pencahayaan Siang/Malam"
        >
          {theme === 'day' ? 'Siang' : 'Malam'}
        </button>

        <span
          className="token-zero-badge"
          title="Membaca transcript.jsonl lokal tanpa memanggil LLM"
        >
          0 Token Visual
        </span>

        <button
          className={`icon-btn ${drawerOpen ? 'active' : ''}`}
          onClick={onToggleDrawer}
          title="Buka/Tutup Panel Organisasi"
        >
          Panel
        </button>
      </div>
    </header>
  );
};
