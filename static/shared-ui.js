/**
 * Shared UI, telemetry, SSE/Replay/Demo playback, and agent inspector controller
 * used by both Pixel 2D and 3D Studio renderers.
 */

export const STATE_LABELS = {
  working: "Kerja",
  chatting: "Diskusi",
  coffee: "Ngopi",
  rest: "Santai",
  gaming: "Main PS5",
  walking: "Jalan",
  idle: "Standby",
};

export const STATE_COLORS = {
  working: "#22c55e",
  chatting: "#38bdf8",
  coffee: "#f59e0b",
  rest: "#a855f7",
  gaming: "#ec4899",
  walking: "#94a3b8",
  idle: "#64748b",
};

export function formatTokens(t) {
  const total = (t?.input || 0) + (t?.output || 0);
  if (total > 1_000_000) return `${(total / 1_000_000).toFixed(1)}M`;
  if (total > 1_000) return `${(total / 1_000).toFixed(1)}K`;
  return String(total);
}

export function escapeHtml(str) {
  return String(str ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function floorLabelForAgent(ag) {
  if (!ag) return "Lt.1";
  if (ag.state !== "working" && ag.state !== "chatting") return ag.room === "Ruang Baca VIP" ? "Lt.4 · Santai" : "Lt.1 · Lounge";
  const rm = ag.room || "";
  if (rm === "Pos Subagent & QA" || rm === "Ruang Rapat" || rm === "Ruang Baca VIP") return "Lt.4";
  if (rm === "Ruang CEO" || rm === "Divisi Engineering" || rm === "Studio Desain") return "Lt.3";
  if (rm === "Lab Riset" || rm === "Studio Konten" || rm === "Divisi Operasional") return "Lt.2";
  return "Lt.1";
}

export function createOfficeController({
  themeLabel = "Pixel 2D",
  syncAgents,
  spawnBeam,
  focusAgent,
  onDrawerToggle,
}) {
  const convSelect = document.getElementById("conv-select");
  const convSubtitle = document.getElementById("conv-subtitle");
  const liveIndicator = document.getElementById("live-indicator");
  const agentListEl = document.getElementById("agent-list");
  const agentInspectorEl = document.getElementById("agent-inspector");
  const interactionFeedEl = document.getElementById("interaction-feed");
  const sideDrawer = document.getElementById("side-drawer");

  const pbControlsEl = document.getElementById("playback-controls");
  const pbToggleBtn = document.getElementById("pb-toggle-btn");
  const pbSpeedBtn = document.getElementById("pb-speed-btn");
  const pbNextBtn = document.getElementById("pb-next-btn");
  const pbStepLabel = document.getElementById("pb-step-label");

  let currentMode = "live";
  let selectedConv = "auto";
  let lastSeenInteractionKey = "";
  let selectedAgentId = null;
  let latestAgents = [];

  let replayTimer = null;
  let demoTimer = null;
  let sse = null;
  let isPaused = false;
  let speedMult = 1;
  let stepTickFn = null;
  let activeIntervalMs = 1500;

  document.getElementById("toggle-drawer-btn").addEventListener("click", () => {
    sideDrawer.classList.toggle("collapsed");
    if (onDrawerToggle) onDrawerToggle();
  });

  function updatePlaybackUI(stepText = "") {
    const show = currentMode === "replay" || currentMode === "demo";
    pbControlsEl.classList.toggle("hidden", !show);
    pbToggleBtn.textContent = isPaused ? "Lanjut" : "Pause";
    pbSpeedBtn.textContent = `${speedMult}x`;
    if (stepText) pbStepLabel.textContent = stepText;
  }

  function restartActiveTimer() {
    if (replayTimer) { clearInterval(replayTimer); replayTimer = null; }
    if (demoTimer) { clearInterval(demoTimer); demoTimer = null; }
    if (isPaused || !stepTickFn) return;
    const delay = Math.max(350, Math.round(activeIntervalMs / speedMult));
    if (currentMode === "replay") replayTimer = setInterval(stepTickFn, delay);
    if (currentMode === "demo") demoTimer = setInterval(stepTickFn, delay);
  }

  pbToggleBtn.addEventListener("click", () => {
    isPaused = !isPaused;
    updatePlaybackUI();
    restartActiveTimer();
  });

  pbSpeedBtn.addEventListener("click", () => {
    speedMult = speedMult === 1 ? 2 : 1;
    updatePlaybackUI();
    restartActiveTimer();
  });

  pbNextBtn.addEventListener("click", () => {
    if (stepTickFn) stepTickFn();
  });

  function renderInspector() {
    const ag = latestAgents.find((a) => a.id === selectedAgentId);
    if (!ag) {
      selectedAgentId = null;
      agentInspectorEl.classList.add("hidden");
      agentInspectorEl.innerHTML = "";
      return;
    }
    agentInspectorEl.classList.remove("hidden");
    const stCol = STATE_COLORS[ag.state] || "#94a3b8";
    const stLabel = STATE_LABELS[ag.state] || ag.state;
    agentInspectorEl.innerHTML = `
      <div class="inspector-head">
        <span><i class="dot" style="background:${ag.color}; margin-right:6px"></i>${escapeHtml(ag.fullTitle || ag.name)}</span>
        <button class="inspector-close" title="Tutup detail">&times;</button>
      </div>
      <div class="inspector-meta">
        <span>${escapeHtml(floorLabelForAgent(ag))}</span>
        <span>&middot;</span>
        <span>${escapeHtml(ag.division || "-")}</span>
        <span>&middot;</span>
        <span style="color:${stCol}; font-weight:700">${escapeHtml(stLabel)}</span>
        <span>&middot;</span>
        <span>${escapeHtml(ag.model || "-")}</span>
      </div>
      <div class="inspector-bubble">${escapeHtml(ag.thoughtBubble || ag.room || "Standby")}</div>
    `;
    agentInspectorEl.querySelector(".inspector-close")?.addEventListener("click", () => {
      clearSelection();
    });
  }

  function selectAgent(agentId, shouldFocus = true) {
    if (!agentId) { clearSelection(); return; }
    if (selectedAgentId === agentId) {
      clearSelection();
      return;
    }
    selectedAgentId = agentId;
    renderInspector();
    syncAgents(latestAgents, selectedAgentId);
    agentListEl.querySelectorAll(".agent-card").forEach((el) => {
      el.classList.toggle("selected", el.dataset.agentId === selectedAgentId);
    });
    if (shouldFocus && focusAgent) focusAgent(selectedAgentId);
  }

  function clearSelection() {
    selectedAgentId = null;
    renderInspector();
    syncAgents(latestAgents, null);
    agentListEl.querySelectorAll(".agent-card").forEach((el) => el.classList.remove("selected"));
  }

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && selectedAgentId) clearSelection();
  });

  function renderSnapshot(snap) {
    if (!snap || !snap.selected) return;

    const prev = convSelect.value;
    convSelect.innerHTML = `<option value="auto">Auto (Sesi Terbaru)</option>` +
      (snap.conversations || []).map((c) =>
        `<option value="${escapeHtml(c.id)}">${c.active ? "🟢 " : ""}${escapeHtml((c.title || "").slice(0, 44))}</option>`
      ).join("");
    convSelect.value = selectedConv === "auto" ? "auto" : (prev || "auto");

    convSubtitle.textContent = snap.selected.title;
    liveIndicator.classList.toggle("is-live", Boolean(snap.selected.isLive));

    latestAgents = snap.agents || [];
    syncAgents(latestAgents, selectedAgentId);
    renderInspector();

    const inters = snap.interactions || [];
    if (inters.length > 0) {
      const newest = inters[inters.length - 1];
      const key = `${newest.ts}|${newest.from}|${newest.to}|${newest.label}`;
      if (key !== lastSeenInteractionKey) {
        lastSeenInteractionKey = key;
        spawnBeam(newest.from, newest.to, newest.type, newest.label);
      }
    }

    document.getElementById("agent-count").textContent = String(latestAgents.length);
    agentListEl.innerHTML = latestAgents.map((ag) => `
      <div class="agent-card ${ag.isSubagent ? "is-sub" : (ag.isSpecialist ? "is-spec" : "")} ${ag.id === selectedAgentId ? "selected" : ""}" data-agent-id="${escapeHtml(ag.id)}">
        <div class="agent-card-top">
          <div class="agent-name-wrap">
            <i class="dot" style="background:${ag.color}"></i>
            <span>${escapeHtml(ag.fullTitle || ag.name)}</span>
            <span class="gender-tag">${ag.gender === "female" ? "♀" : "♂"}</span>
          </div>
          <span class="state-tag" style="color:${STATE_COLORS[ag.state]}">${STATE_LABELS[ag.state] || ag.state}</span>
        </div>
        <div class="agent-bubble-preview">${escapeHtml(ag.thoughtBubble || ag.division)}</div>
      </div>
    `).join("");

    agentListEl.querySelectorAll(".agent-card").forEach((card) => {
      card.addEventListener("click", () => selectAgent(card.dataset.agentId, true));
    });

    document.getElementById("interaction-count").textContent = String(inters.length);
    const recentInters = [...inters].reverse().slice(0, 18);
    interactionFeedEl.innerHTML = recentInters.map((it, idx) => `
      <div class="feed-item type-${escapeHtml(it.type)}" data-feed-idx="${idx}" title="Klik untuk melihat garis kirim/terima perintah di gedung">
        <div class="feed-route">${escapeHtml(it.from)} &rarr; ${escapeHtml(it.to)}</div>
        <div class="feed-label">${escapeHtml(it.label)}</div>
      </div>
    `).join("");

    interactionFeedEl.querySelectorAll(".feed-item").forEach((el) => {
      el.addEventListener("click", () => {
        const it = recentInters[Number(el.dataset.feedIdx)];
        if (it) spawnBeam(it.from, it.to, it.type, it.label);
      });
    });

    const st = snap.stats || {};
    ["working", "chatting", "coffee", "rest", "gaming", "walking"].forEach((k) => {
      const el = document.getElementById(`cnt-${k}`);
      if (el) el.textContent = String(st[k] || 0);
    });
    document.getElementById("active-model").textContent = `Model: ${snap.selected.model || "-"}`;
    document.getElementById("session-tokens").textContent = `Token Sesi: ${formatTokens(snap.selected.tokens)}`;
  }

  function stopSpecialModes() {
    if (replayTimer) { clearInterval(replayTimer); replayTimer = null; }
    if (demoTimer) { clearInterval(demoTimer); demoTimer = null; }
    if (sse) { sse.close(); sse = null; }
    stepTickFn = null;
    isPaused = false;
  }

  function startLiveMode() {
    stopSpecialModes();
    updatePlaybackUI();
    fetch(`/api/state?conv=${encodeURIComponent(selectedConv)}`)
      .then((r) => r.json())
      .then(renderSnapshot)
      .catch(() => {});

    sse = new EventSource(`/api/events?conv=${encodeURIComponent(selectedConv)}`);
    sse.onmessage = (ev) => {
      try { renderSnapshot(JSON.parse(ev.data)); } catch {}
    };
  }

  async function startReplayMode() {
    stopSpecialModes();
    const baseSnap = await fetch(`/api/state?conv=${encodeURIComponent(selectedConv)}`).then((r) => r.json());
    const replay = await fetch(`/api/replay?conv=${encodeURIComponent(selectedConv)}`).then((r) => r.json());
    const frames = replay.frames || [];
    if (!frames.length) {
      currentMode = "live";
      document.querySelectorAll(".mode-btn").forEach((b) => b.classList.toggle("active", b.dataset.mode === "live"));
      startLiveMode();
      return;
    }

    let idx = 0;
    const workingSnap = structuredClone(baseSnap);
    workingSnap.interactions = [];
    activeIntervalMs = 1500;

    stepTickFn = () => {
      const fr = frames[idx % frames.length];
      idx += 1;
      const stepNum = ((idx - 1) % frames.length) + 1;
      updatePlaybackUI(`${stepNum}/${frames.length}`);
      workingSnap.selected.isLive = true;
      for (const ag of workingSnap.agents) {
        if (ag.id === fr.actor) {
          ag.state = fr.state;
          ag.thoughtBubble = fr.bubble;
        } else if (ag.id !== "koordinator" && ag.state === "working" && idx % 4 === 0) {
          ag.state = "coffee";
        }
      }
      if (fr.interaction) {
        workingSnap.interactions.push({ ts: fr.ts, ...fr.interaction });
        if (workingSnap.interactions.length > 20) workingSnap.interactions.shift();
      }
      const counts = { working: 0, chatting: 0, coffee: 0, rest: 0, gaming: 0, walking: 0 };
      workingSnap.agents.forEach((a) => { counts[a.state] = (counts[a.state] || 0) + 1; });
      workingSnap.stats = counts;
      renderSnapshot(workingSnap);
    };

    stepTickFn();
    restartActiveTimer();
  }

  function startDemoMode() {
    stopSpecialModes();
    const baseAgents = [
      { id: "koordinator", name: "Budi", fullTitle: "Budi · CEO", division: "Executive", room: "Ruang CEO", color: "#6366f1", gender: "male", avatar: { skin: "#eab68a", hair: "#1f2937", hairStyle: "executive", outfit: "#312e81", pants: "#1e293b", accessory: "glasses" }, state: "chatting", model: "hydrogen-high", thoughtBubble: "Briefing target ke semua lantai", isSubagent: false },
      { id: "tim-ngoding", name: "Raka", fullTitle: "Raka · CTO", division: "Engineering", room: "Divisi Engineering", color: "#2563eb", gender: "male", avatar: { skin: "#d99b72", hair: "#111827", hairStyle: "short_fade", outfit: "#2563eb", pants: "#1e293b", accessory: "headset" }, state: "working", model: "hydrogen-high", thoughtBubble: "Menulis API & skema database", isSubagent: false },
      { id: "tim-desain", name: "Nadia", fullTitle: "Nadia · Desain", division: "UI/UX", room: "Studio Desain", color: "#ec4899", gender: "female", avatar: { skin: "#f1c29b", hair: "#3b2314", hairStyle: "bob", outfit: "#db2777", pants: "#334155", accessory: "round_glasses" }, state: "working", model: "hydrogen-high", thoughtBubble: "Menyusun gedung 4 lantai", isSubagent: false },
      { id: "tim-riset", name: "Sari", fullTitle: "Sari · Riset", division: "Riset", room: "Lab Riset", color: "#0891b2", gender: "female", avatar: { skin: "#e6b088", hair: "#0f766e", hairStyle: "hijab", outfit: "#0d9488", pants: "#1e293b", accessory: "glasses" }, state: "working", model: "hydrogen-high", thoughtBubble: "Menganalisis referensi Paperclip", isSubagent: false },
      { id: "tim-konten", name: "Dimas", fullTitle: "Dimas · Konten", division: "Konten", room: "Studio Konten", color: "#d97706", gender: "male", avatar: { skin: "#c98b63", hair: "#292524", hairStyle: "pompadour", outfit: "#d97706", pants: "#292524", accessory: "mic_headset" }, state: "coffee", model: "standby", thoughtBubble: "Turun ngopi di Lt.1", isSubagent: false },
      { id: "tim-kantor", name: "Ayu", fullTitle: "Ayu · Kantor", division: "Operasional", room: "Divisi Operasional", color: "#059669", gender: "female", avatar: { skin: "#f3c7a4", hair: "#1c1917", hairStyle: "ponytail", outfit: "#059669", pants: "#1e293b", accessory: "badge" }, state: "coffee", model: "standby", thoughtBubble: "Ngopi santai di Lt.1", isSubagent: false },
      { id: "sub:demo-browser", name: "Fajar", fullTitle: "Fajar · Browser QA", division: "Subagent (browser)", room: "Pos Subagent & QA", color: "#0284c7", gender: "male", avatar: { skin: "#e5b288", hair: "#1e293b", hairStyle: "short_fade", outfit: "#0284c7", pants: "#0f172a", accessory: "headset" }, state: "working", model: "flash", thoughtBubble: "Uji tampilan UI di browser", isSubagent: true },
      { id: "sub:demo-critic", name: "Intan", fullTitle: "Intan · Reviewer", division: "Subagent (critic)", room: "Pos Subagent & QA", color: "#7c3aed", gender: "female", avatar: { skin: "#f0c39d", hair: "#be123c", hairStyle: "hijab", outfit: "#7c3aed", pants: "#1e293b", accessory: "round_glasses" }, state: "rest", model: "inherit", thoughtBubble: "Santai di sofa lobi Lt.1", isSubagent: true },
    ];

    const demoSpecialists = [
      ["skill:superpowers", "Bayu", "Superpowers", "Divisi Engineering", "#3b82f6", "male", "short_fade", "glasses", "working", "Menyusun TDD & plan"],
      ["skill:gsd-core", "Dina", "GSD Core", "Divisi Engineering", "#2563eb", "female", "ponytail", "headset", "working", "Eksekusi milestone"],
      ["skill:gstack", "Eko", "GStack", "Divisi Engineering", "#1d4ed8", "male", "pompadour", "none", "working", "Review & QA build"],
      ["skill:bmad-method", "Gita", "BMAD", "Divisi Engineering", "#60a5fa", "female", "hijab", "round_glasses", "coffee", "Ngopi bentar di pantry"],
      ["skill:mattpocock-skills", "Ilham", "MattPocock", "Divisi Engineering", "#3b82f6", "male", "executive", "glasses", "working", "Merapikan TypeScript"],
      ["skill:ponytail", "Laras", "Ponytail", "Divisi Engineering", "#38bdf8", "female", "bob", "badge", "rest", "Santai di sofa lobi"],
      ["skill:ui-ux-pro-max", "Clara", "UI/UX Pro", "Studio Desain", "#ec4899", "female", "bob", "round_glasses", "working", "Audit kontras & layout"],
      ["skill:taste-skill", "Damar", "Taste Skill", "Studio Desain", "#db2777", "male", "pompadour", "glasses", "working", "Poles estetika frontend"],
      ["skill:impeccable", "Nisa", "Impeccable", "Studio Desain", "#f472b6", "female", "hijab", "none", "working", "Spacing & tipografi"],
      ["skill:archify", "Kevin", "Archify", "Studio Desain", "#be185d", "male", "short_fade", "headset", "gaming", "Main PS5 berdua"],
      ["skill:diagram-design", "Vina", "Diagram", "Studio Desain", "#e11d48", "female", "ponytail", "glasses", "working", "Gambar diagram sistem"],
      ["skill:understand-anything", "Yogi", "Understand", "Studio Desain", "#d95f8c", "male", "executive", "none", "coffee", "Ngopi di pantry"],
      ["skill:graphify", "Arif", "Graphify", "Lab Riset", "#0891b2", "male", "short_fade", "glasses", "working", "Memetakan graf kode"],
      ["skill:agent-reach", "Bella", "Agent Reach", "Lab Riset", "#06b6d4", "female", "ponytail", "headset", "working", "Mengumpulkan sumber web"],
      ["skill:last30days", "Candra", "Last30Days", "Lab Riset", "#0e7490", "male", "pompadour", "round_glasses", "working", "Riset tren 30 hari"],
      ["skill:headroom", "Dewi", "Headroom", "Lab Riset", "#14b8a6", "female", "hijab", "glasses", "rest", "Santai di sofa"],
      ["skill:career-ops", "Farhan", "Career Ops", "Lab Riset", "#155e75", "male", "executive", "badge", "working", "Evaluasi data portal"],
      ["skill:rea-agents", "Hana", "REA Agents", "Lab Riset", "#22d3ee", "female", "bob", "none", "coffee", "Ngopi di bar pantry"],
      ["skill:anthropic-skills", "Indra", "Docs Suite", "Studio Konten", "#d97706", "male", "short_fade", "glasses", "working", "Menyusun DOCX/PDF/XLSX"],
      ["skill:ppt-master", "Kania", "PPT Master", "Studio Konten", "#f59e0b", "female", "bob", "round_glasses", "working", "Mendesain deck presentasi"],
      ["skill:openmontage", "Luthfi", "OpenMontage", "Studio Konten", "#b45309", "male", "pompadour", "mic_headset", "working", "Render video AI"],
      ["skill:hyperframes", "Mega", "HyperFrames", "Studio Konten", "#fbbf24", "female", "hijab", "none", "gaming", "Main PS5 berdua"],
      ["skill:marketing-skills", "Oki", "Marketing", "Studio Konten", "#ea580c", "male", "executive", "badge", "working", "Copywriting & SEO"],
      ["skill:humanizer", "Rani", "Humanizer", "Studio Konten", "#fb923c", "female", "ponytail", "glasses", "rest", "Santai di sofa"],
      ["skill:ecc", "Bagas", "ECC Ops", "Divisi Operasional", "#059669", "male", "short_fade", "headset", "working", "Cek keamanan & efisiensi"],
      ["skill:claude-mem", "Citra", "Claude Mem", "Divisi Operasional", "#10b981", "female", "hijab", "round_glasses", "working", "Sinkronisasi memori sesi"],
      ["skill:karpathy-skills", "Doni", "Karpathy", "Divisi Operasional", "#047857", "male", "executive", "glasses", "working", "Menjaga perubahan tetap rapi"],
      ["skill:caveman", "Elsa", "Caveman", "Divisi Operasional", "#34d399", "female", "ponytail", "none", "coffee", "Ngopi di pantry"],
      ["skill:i-have-adhd", "Galih", "Focus Mode", "Divisi Operasional", "#16a34a", "male", "pompadour", "badge", "working", "Atur ritme kerja tim"],
      ["skill:agentskills-spec", "Tari", "Skills Spec", "Divisi Operasional", "#22c55e", "female", "bob", "glasses", "rest", "Santai di sofa"],
    ];

    demoSpecialists.forEach(([id, name, role, room, color, gender, hairStyle, accessory, state, bubble], i) => {
      baseAgents.push({
        id,
        name,
        fullTitle: `${name} · ${role}`,
        division: room,
        room,
        color,
        gender,
        avatar: { skin: i % 2 === 0 ? "#e5b288" : "#f1c29b", hair: "#1e293b", hairStyle, outfit: color, pants: "#1e293b", accessory },
        state,
        model: "skill",
        thoughtBubble: bubble,
        isSubagent: false,
        isSpecialist: true,
      });
    });

    const demoSteps = [
      { from: "koordinator", to: "tim-riset", label: "Sari, tolong riset referensi arsitektur gedung & UX terbarunya ya!", type: "delegate", actor: "tim-riset", state: "working" },
      { from: "tim-riset", to: "koordinator", label: "Oke Bos! Saya sedang meriset referensi arsitektur dan merangkum poin pentingnya.", type: "reply", actor: "tim-riset", state: "working" },
      { from: "koordinator", to: "sub:demo-browser", label: "Fajar, tolong cek tampilan 4 lantai di browser dan pastikan 0 console error ya!", type: "delegate", actor: "sub:demo-browser", state: "working" },
      { from: "tim-ngoding", to: "skill:superpowers", label: "Bayu, tolong cek skema API dan siapkan rencana unit test fiturnya!", type: "delegate", actor: "skill:superpowers", state: "working" },
      { from: "skill:superpowers", to: "tim-ngoding", label: "Siap Raka! Saya sedang mereview kode endpoint dan menyusun rencana testnya.", type: "reply", actor: "skill:superpowers", state: "working" },
      { from: "koordinator", to: "sub:demo-critic", label: "Intan, bantu review diff kode terbaru dan pastikan tidak ada pegawai menumpuk!", type: "delegate", actor: "sub:demo-critic", state: "working" },
      { from: "sub:demo-critic", to: "koordinator", label: "Oke Bos! Saya sedang mereview perubahan kode, jarak kursi, dan hasil testnya ya.", type: "reply", actor: "sub:demo-critic", state: "chatting" },
      { from: "tim-desain", to: "skill:ui-ux-pro-max", label: "Clara, cek kontras warna dan kerapian balon chat di setiap ruangan ya!", type: "delegate", actor: "skill:ui-ux-pro-max", state: "working" },
      { from: "sub:demo-browser", to: "koordinator", label: "Bos, hasil pengecekan browser sudah aman semua dan nol error!", type: "reply", actor: "sub:demo-browser", state: "working" },
      { from: "tim-riset", to: "koordinator", label: "Laporan riset beres Pak Budi! Izin turun ngopi sebentar ya.", type: "reply", actor: "tim-riset", state: "coffee" },
    ];

    let step = 0;
    const interactions = [];
    activeIntervalMs = 2200;

    stepTickFn = () => {
      const s = demoSteps[step % demoSteps.length];
      step += 1;
      const stepNum = ((step - 1) % demoSteps.length) + 1;
      updatePlaybackUI(`${stepNum}/${demoSteps.length}`);
      baseAgents.forEach((a) => {
        if (a.id === s.actor) {
          a.state = s.state;
          a.thoughtBubble = s.label;
        }
      });
      interactions.push({ ts: new Date().toISOString(), from: s.from, to: s.to, label: s.label, type: s.type });
      if (interactions.length > 15) interactions.shift();
      const counts = { working: 0, chatting: 0, coffee: 0, rest: 0, gaming: 0, walking: 0 };
      baseAgents.forEach((a) => { counts[a.state] = (counts[a.state] || 0) + 1; });
      renderSnapshot({
        conversations: [{ id: "demo", title: `Demo Gedung 4 Lantai (${themeLabel})`, active: true }],
        selected: { id: "demo", title: `Gedung Antigravity Corp 4 Lantai (${themeLabel})`, isLive: true, model: "hydrogen-high + flash", tokens: { input: 48200, output: 4100 } },
        agents: baseAgents,
        interactions,
        stats: counts,
      });
    };

    stepTickFn();
    restartActiveTimer();
  }

  document.querySelectorAll(".mode-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".mode-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentMode = btn.dataset.mode;
      if (currentMode === "live") startLiveMode();
      if (currentMode === "replay") startReplayMode();
      if (currentMode === "demo") startDemoMode();
    });
  });

  convSelect.addEventListener("change", () => {
    selectedConv = convSelect.value;
    if (currentMode === "live") startLiveMode();
    if (currentMode === "replay") startReplayMode();
  });

  return {
    startLiveMode,
    selectAgent,
    clearSelection,
  };
}
