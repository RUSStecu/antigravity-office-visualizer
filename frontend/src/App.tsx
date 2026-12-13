import React, { useEffect, useMemo, useState } from 'react';
import { BottomBar } from './components/BottomBar';
import { SideDrawer } from './components/SideDrawer';
import { TopBar } from './components/TopBar';
import { createDemoSnapshot } from './core/constants';
import {
  fetchOfficeState,
  fetchReplayFrames,
  subscribeOfficeEvents,
} from './core/sseClient';
import type {
  AgentData,
  CameraPreset,
  LabelMode,
  OfficeSnapshot,
  OfficeTheme,
  ReplayFrame,
  ViewMode,
} from './core/types';
import { OfficeCanvas } from './office/components/OfficeCanvas';

export const App: React.FC = () => {
  const [mode, setMode] = useState<ViewMode>('live');
  const [theme, setTheme] = useState<OfficeTheme>('day');
  const [labelMode, setLabelMode] = useState<LabelMode>('hover');
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [selectedConv, setSelectedConv] = useState('auto');
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);
  const [cameraPreset, setCameraPreset] = useState<{ preset: CameraPreset; seq: number }>({
    preset: 'iso',
    seq: 0,
  });

  const [snapshot, setSnapshot] = useState<OfficeSnapshot | null>(null);
  const [isConnected, setIsConnected] = useState(false);

  // Replay state
  const [replayFrames, setReplayFrames] = useState<ReplayFrame[]>([]);
  const [replayIndex, setReplayIndex] = useState(0);
  const [replayPlaying, setReplayPlaying] = useState(true);
  const [replaySpeed, setReplaySpeed] = useState(1);

  // Sync side-drawer top offset when TopBar wraps at narrower widths
  useEffect(() => {
    const topBar = document.querySelector('.top-bar') as HTMLElement | null;
    if (!topBar || typeof ResizeObserver === 'undefined') return;
    const syncTop = () => {
      const drawer = document.querySelector('.side-drawer') as HTMLElement | null;
      if (drawer && window.innerWidth > 820) {
        drawer.style.top = `${Math.ceil(topBar.getBoundingClientRect().bottom + 10)}px`;
      }
    };
    syncTop();
    const ro = new ResizeObserver(syncTop);
    ro.observe(topBar);
    window.addEventListener('resize', syncTop);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', syncTop);
    };
  }, [drawerOpen]);

  // Live SSE subscription
  useEffect(() => {
    if (mode !== 'live') return;
    let active = true;

    fetchOfficeState(selectedConv)
      .then((snap) => {
        if (active) setSnapshot(snap);
      })
      .catch(() => {
        // Fallback silently; SSE will retry
      });

    const unsub = subscribeOfficeEvents(
      selectedConv,
      (snap) => {
        if (active) setSnapshot(snap);
      },
      (conn) => {
        if (active) setIsConnected(conn);
      },
    );

    return () => {
      active = false;
      unsub();
    };
  }, [mode, selectedConv]);

  // Demo mode
  useEffect(() => {
    if (mode !== 'demo') return;
    setSnapshot(createDemoSnapshot());
  }, [mode]);

  // Replay mode loader
  useEffect(() => {
    if (mode !== 'replay') return;
    let active = true;
    fetchReplayFrames(selectedConv)
      .then((res) => {
        if (!active) return;
        setReplayFrames(res.frames ?? []);
        setReplayIndex(0);
        setReplayPlaying(true);
      })
      .catch(() => {
        if (active) setReplayFrames([]);
      });
    return () => {
      active = false;
    };
  }, [mode, selectedConv]);

  // Replay ticker
  useEffect(() => {
    if (mode !== 'replay' || !replayPlaying || replayFrames.length === 0) return;
    const timer = window.setInterval(() => {
      setReplayIndex((prev) => (prev + 1) % replayFrames.length);
    }, Math.round(1400 / replaySpeed));
    return () => window.clearInterval(timer);
  }, [mode, replayPlaying, replayFrames.length, replaySpeed]);

  const activeData = useMemo(() => {
    if (mode === 'replay' && replayFrames.length > 0) {
      const frame = replayFrames[replayIndex] ?? replayFrames[0];
      const agents: AgentData[] = frame.agents ?? snapshot?.agents ?? [];
      const interactions = frame.interactions ?? snapshot?.interactions ?? [];
      return {
        agents,
        interactions,
        subtitle: frame.label || snapshot?.selected?.title || 'Replay Sesi',
      };
    }

    return {
      agents: snapshot?.agents ?? [],
      interactions: snapshot?.interactions ?? [],
      subtitle:
        mode === 'demo'
          ? 'Mode Demo Kantor (Simulasi 3 Lantai)'
          : snapshot?.selected?.title || 'Menghubungkan ke server lokal...',
    };
  }, [mode, replayFrames, replayIndex, snapshot]);

  const stats = useMemo(() => {
    const counts = {
      working: 0,
      chatting: 0,
      coffee: 0,
      rest: 0,
      gaming: 0,
      walking: 0,
    };
    for (const ag of activeData.agents) {
      if (ag.state in counts) {
        counts[ag.state as keyof typeof counts] += 1;
      }
    }
    return counts;
  }, [activeData.agents]);

  return (
    <div id="app" data-theme={theme}>
      <OfficeCanvas
        agents={activeData.agents}
        interactions={activeData.interactions}
        theme={theme}
        labelMode={labelMode}
        selectedId={selectedAgentId}
        cameraPreset={cameraPreset}
        onSelectAgent={setSelectedAgentId}
      />

      <TopBar
        isConnected={isConnected}
        isLiveRunning={Boolean(snapshot?.selected?.isLive)}
        subtitle={activeData.subtitle}
        conversations={snapshot?.conversations ?? []}
        selectedConv={selectedConv}
        onSelectConv={setSelectedConv}
        mode={mode}
        onChangeMode={setMode}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'day' ? 'night' : 'day'))}
        drawerOpen={drawerOpen}
        onToggleDrawer={() => setDrawerOpen((o) => !o)}
      />

      <SideDrawer
        open={drawerOpen}
        agents={activeData.agents}
        interactions={activeData.interactions}
        selectedId={selectedAgentId}
        onSelectAgent={setSelectedAgentId}
        labelMode={labelMode}
        onChangeLabelMode={setLabelMode}
        activeCam={cameraPreset.preset}
        onSelectCamera={(preset) =>
          setCameraPreset((prev) => ({ preset, seq: prev.seq + 1 }))
        }
        mode={mode}
        replayIndex={replayIndex}
        replayTotal={replayFrames.length}
        replayPlaying={replayPlaying}
        replaySpeed={replaySpeed}
        onToggleReplayPlay={() => setReplayPlaying((p) => !p)}
        onCycleReplaySpeed={() =>
          setReplaySpeed((s) => (s === 1 ? 2 : s === 2 ? 4 : 1))
        }
        onNextReplayFrame={() => {
          if (replayFrames.length > 0) {
            setReplayIndex((i) => (i + 1) % replayFrames.length);
          }
        }}
      />

      <BottomBar stats={stats} selected={snapshot?.selected ?? null} />
    </div>
  );
};
