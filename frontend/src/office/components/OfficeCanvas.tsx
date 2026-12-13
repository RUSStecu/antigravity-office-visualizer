import React, { useEffect, useRef } from 'react';
import { WORLD_H, WORLD_W } from '../../core/constants';
import type {
  AgentData,
  CameraPreset,
  InteractionData,
  LabelMode,
  OfficeTheme,
} from '../../core/types';
import { OfficeEngineState } from '../engine/officeState';
import { type HitBox, renderOfficeFrame } from '../engine/renderer';

interface OfficeCanvasProps {
  agents: AgentData[];
  interactions: InteractionData[];
  theme: OfficeTheme;
  labelMode: LabelMode;
  selectedId: string | null;
  cameraPreset: { preset: CameraPreset; seq: number };
  onSelectAgent: (id: string | null) => void;
}

export const OfficeCanvas: React.FC<OfficeCanvasProps> = ({
  agents,
  interactions,
  theme,
  labelMode,
  selectedId,
  cameraPreset,
  onSelectAgent,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<OfficeEngineState>(new OfficeEngineState());
  const hitBoxesRef = useRef<HitBox[]>([]);
  const hoveredIdRef = useRef<string | null>(null);

  const camRef = useRef({ zoom: 1, panX: 0, panY: 0 });

  const propsRef = useRef({ theme, labelMode, selectedId, interactions });
  propsRef.current = { theme, labelMode, selectedId, interactions };

  useEffect(() => {
    engineRef.current.syncAgents(agents);
  }, [agents]);

  useEffect(() => {
    const cam = camRef.current;
    switch (cameraPreset.preset) {
      case 'iso':
        cam.zoom = 1;
        cam.panX = 0;
        cam.panY = 0;
        break;
      case 'lounge':
      case 'floor1':
        cam.zoom = 1.65;
        cam.panX = 0;
        cam.panY = -195;
        break;
      case 'floor2':
        cam.zoom = 1.65;
        cam.panX = 0;
        cam.panY = -30;
        break;
      case 'floor3':
        cam.zoom = 1.65;
        cam.panX = 0;
        cam.panY = 120;
        break;
      case 'roof':
        cam.zoom = 1.8;
        cam.panX = 0;
        cam.panY = 230;
        break;
    }
  }, [cameraPreset]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTs = performance.now();

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = window.devicePixelRatio || 1;
      const w = parent.clientWidth;
      const h = parent.clientHeight;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
    };

    resize();
    window.addEventListener('resize', resize);

    const loop = (now: number) => {
      const dt = (now - lastTs) / 1000;
      lastTs = now;

      engineRef.current.update(dt);

      const dpr = window.devicePixelRatio || 1;
      const logicalW = canvas.width / dpr;
      const logicalH = canvas.height / dpr;

      ctx.save();
      ctx.scale(dpr, dpr);
      hitBoxesRef.current = renderOfficeFrame(ctx, logicalW, logicalH, engineRef.current, {
        theme: propsRef.current.theme,
        labelMode: propsRef.current.labelMode,
        selectedId: propsRef.current.selectedId,
        hoveredId: hoveredIdRef.current,
        zoom: camRef.current.zoom,
        panX: camRef.current.panX,
        panY: camRef.current.panY,
        interactions: propsRef.current.interactions,
      });
      ctx.restore();

      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const oldZoom = camRef.current.zoom;
      const factor = e.deltaY < 0 ? 1.15 : 0.87;
      const nextZoom = Math.max(1, Math.min(3.5, oldZoom * factor));
      if (nextZoom <= 1.01) {
        camRef.current.zoom = 1;
        camRef.current.panX = 0;
        camRef.current.panY = 0;
        return;
      }
      const mx = e.clientX - (rect.left + rect.width / 2);
      const my = e.clientY - (rect.top + rect.height / 2);
      const ratio = nextZoom / oldZoom;
      const rawPanX = mx - (mx - camRef.current.panX) * ratio;
      const rawPanY = my - (my - camRef.current.panY) * ratio;
      const maxPanX = (rect.width * (nextZoom - 1)) / 2;
      const maxPanY = (rect.height * (nextZoom - 1)) / 2;
      camRef.current.zoom = nextZoom;
      camRef.current.panX = Math.max(-maxPanX, Math.min(maxPanX, rawPanX));
      camRef.current.panY = Math.max(-maxPanY, Math.min(maxPanY, rawPanY));
    };

    canvas.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      canvas.removeEventListener('wheel', handleWheel);
    };
  }, []);

  const screenToWorld = (clientX: number, clientY: number): { wx: number; wy: number } => {
    const canvas = canvasRef.current;
    if (!canvas) return { wx: 0, wy: 0 };
    const rect = canvas.getBoundingClientRect();
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    const baseScale = Math.min(rect.width / WORLD_W, rect.height / WORLD_H);
    const scale = baseScale * camRef.current.zoom;
    const offsetX = rect.width / 2 - (WORLD_W * scale) / 2 + camRef.current.panX;
    const offsetY = rect.height / 2 - (WORLD_H * scale) / 2 + camRef.current.panY;
    return {
      wx: (sx - offsetX) / scale,
      wy: (sy - offsetY) / scale,
    };
  };

  const findHit = (clientX: number, clientY: number): string | null => {
    const { wx, wy } = screenToWorld(clientX, clientY);
    const boxes = hitBoxesRef.current;
    for (let i = boxes.length - 1; i >= 0; i--) {
      const b = boxes[i];
      if (wx >= b.x && wx <= b.x + b.w && wy >= b.y && wy <= b.y + b.h) {
        return b.id;
      }
    }
    return null;
  };

  return (
    <canvas
      ref={canvasRef}
      className="office-canvas pixelated"
      onPointerMove={(e) => {
        const hit = findHit(e.clientX, e.clientY);
        hoveredIdRef.current = hit;
        if (canvasRef.current) {
          canvasRef.current.style.cursor = hit ? 'pointer' : 'default';
        }
      }}
      onPointerUp={(e) => {
        const hit = findHit(e.clientX, e.clientY);
        onSelectAgent(hit);
      }}
      onPointerLeave={() => {
        hoveredIdRef.current = null;
      }}
    />
  );
};
