import React from 'react';
import { STATE_COLORS, STATE_LABELS, floorLabelForRoom } from '../core/constants';
import type {
  AgentData,
  CameraPreset,
  InteractionData,
  LabelMode,
  ViewMode,
} from '../core/types';

interface SideDrawerProps {
  open: boolean;
  agents: AgentData[];
  interactions: InteractionData[];
  selectedId: string | null;
  onSelectAgent: (id: string | null) => void;
  labelMode: LabelMode;
  onChangeLabelMode: (mode: LabelMode) => void;
  activeCam: CameraPreset;
  onSelectCamera: (preset: CameraPreset) => void;
  mode: ViewMode;
  replayIndex: number;
  replayTotal: number;
  replayPlaying: boolean;
  replaySpeed: number;
  onToggleReplayPlay: () => void;
  onCycleReplaySpeed: () => void;
  onNextReplayFrame: () => void;
}

export const SideDrawer: React.FC<SideDrawerProps> = ({
  open,
  agents,
  interactions,
  selectedId,
  onSelectAgent,
  labelMode,
  onChangeLabelMode,
  activeCam,
  onSelectCamera,
  mode,
  replayIndex,
  replayTotal,
  replayPlaying,
  replaySpeed,
  onToggleReplayPlay,
  onCycleReplaySpeed,
  onNextReplayFrame,
}) => {
  if (!open) return null;

  const selectedAgent = agents.find((a) => a.id === selectedId) ?? null;

  return (
    <aside className="side-drawer glass">
      <div className="drawer-section">
        <div className="drawer-header">
          <span>Kamera Kantor</span>
          <div className="cam-presets">
            <button
              className={`mini-btn ${activeCam === 'iso' ? 'active' : ''}`}
              onClick={() => onSelectCamera('iso')}
            >
              Gedung
            </button>
            <button
              className={`mini-btn ${activeCam === 'lounge' ? 'active' : ''}`}
              onClick={() => onSelectCamera('lounge')}
            >
              Lounge
            </button>
          </div>
        </div>

        <div className="floor-presets">
          <span className="floor-label">Lantai:</span>
          {(
            [
              ['floor1', 'Lt.1'],
              ['floor2', 'Lt.2'],
              ['floor3', 'Lt.3'],
              ['roof', 'Atap'],
            ] as const
          ).map(([preset, lbl]) => (
            <button
              key={preset}
              className={`mini-btn ${activeCam === preset ? 'active' : ''}`}
              onClick={() => onSelectCamera(preset)}
            >
              {lbl}
            </button>
          ))}
        </div>

        <div className="floor-presets">
          <span className="floor-label">Label:</span>
          {(
            [
              ['hover', 'Hover'],
              ['auto', 'Lead'],
              ['all', 'Semua'],
            ] as const
          ).map(([lm, lbl]) => (
            <button
              key={lm}
              className={`mini-btn ${labelMode === lm ? 'active' : ''}`}
              onClick={() => onChangeLabelMode(lm)}
            >
              {lbl}
            </button>
          ))}
        </div>
      </div>

      <div className="drawer-section">
        <div className="drawer-header">
          <span>Struktur Org &amp; Tim</span>
          <span className="muted-count">{agents.length}</span>
        </div>

        {selectedAgent && (
          <div className="agent-inspector">
            <div className="inspector-head">
              <span
                className="agent-dot"
                style={{ backgroundColor: selectedAgent.color }}
              />
              <div className="inspector-title">
                <strong>{selectedAgent.fullTitle}</strong>
                <span>
                  {selectedAgent.room} · {floorLabelForRoom(selectedAgent.room, selectedAgent.state)}
                </span>
              </div>
              <button
                className="mini-btn"
                onClick={() => onSelectAgent(null)}
                title="Tutup detail"
              >
                ×
              </button>
            </div>
            <div className="inspector-body">
              <span
                className="state-pill"
                style={{
                  borderColor: STATE_COLORS[selectedAgent.state],
                  color: STATE_COLORS[selectedAgent.state],
                }}
              >
                {STATE_LABELS[selectedAgent.state]}
              </span>
              <span className="inspector-model">{selectedAgent.model}</span>
            </div>
            <p className="inspector-thought">{selectedAgent.thoughtBubble}</p>
          </div>
        )}

        <div className="agent-list">
          {agents.map((ag) => (
            <button
              key={ag.id}
              className={`agent-row ${selectedId === ag.id ? 'selected' : ''}`}
              onClick={() => onSelectAgent(ag.id)}
            >
              <span className="agent-dot" style={{ backgroundColor: ag.color }} />
              <div className="agent-row-main">
                <span className="agent-row-name">{ag.fullTitle}</span>
                <span className="agent-row-sub">
                  {floorLabelForRoom(ag.room, ag.state)} · {ag.thoughtBubble}
                </span>
              </div>
              <span
                className="agent-row-state"
                style={{ color: STATE_COLORS[ag.state] }}
              >
                {STATE_LABELS[ag.state]}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="drawer-section grow">
        <div className="drawer-header">
          <span>Alur Tugas &amp; Interaksi</span>
          <span className="muted-count">{interactions.length}</span>
        </div>

        {mode === 'replay' && (
          <div className="playback-controls">
            <button className="mini-btn" onClick={onToggleReplayPlay}>
              {replayPlaying ? 'Pause' : 'Play'}
            </button>
            <button className="mini-btn" onClick={onCycleReplaySpeed}>
              {replaySpeed}x
            </button>
            <button className="mini-btn" onClick={onNextReplayFrame}>
              Next
            </button>
            <span className="muted-count">
              {replayTotal > 0 ? `${replayIndex + 1}/${replayTotal}` : '0/0'}
            </span>
          </div>
        )}

        <div className="interaction-feed">
          {interactions.length === 0 ? (
            <div className="empty-feed">Belum ada interaksi tercatat.</div>
          ) : (
            interactions
              .slice(-20)
              .reverse()
              .map((it, idx) => (
                <div key={idx} className="interaction-item">
                  <div className="interaction-meta">
                    <span>
                      <strong>{it.from}</strong> → <strong>{it.to}</strong>
                    </span>
                    {it.ts && <span className="interaction-ts">{it.ts}</span>}
                  </div>
                  <div className="interaction-msg">{it.summary || it.label || '-'}</div>
                </div>
              ))
          )}
        </div>
      </div>
    </aside>
  );
};
