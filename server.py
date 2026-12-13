#!/usr/bin/env python3
"""Live local web server for Antigravity 3D AI Office visualizer.

Reads Antigravity transcript.jsonl files read-only (0 LLM calls / 0 tokens) and
streams live agent states, team divisions, subagent interactions, and token
metrics to the 3D frontend over HTTP + Server-Sent Events (SSE).
"""

from __future__ import annotations

import argparse
import glob
import json
import mimetypes
import os
import re
import signal
import sys
import threading
import time
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from typing import Any
from urllib.parse import parse_qs, urlparse

BRAIN_DIR = Path(os.environ.get("ANTIGRAVITY_BRAIN_DIR", os.path.expanduser("~/.gemini/antigravity/brain")))
STATIC_DIR = Path(__file__).resolve().parent / "static"

TEAM_META: dict[str, dict[str, Any]] = {
    "koordinator": {
        "name": "Budi",
        "fullTitle": "CEO · Koordinator",
        "division": "Executive / Orkestrator",
        "room": "Ruang CEO",
        "color": "#6366f1",
        "gender": "male",
        "avatar": {"skin": "#eab68a", "hair": "#1f2937", "hairStyle": "executive", "outfit": "#312e81", "pants": "#1e293b", "accessory": "glasses"},
    },
    "tim-ngoding": {
        "name": "Raka",
        "fullTitle": "CTO · Tim Ngoding",
        "division": "Engineering & TDD",
        "room": "Divisi Engineering",
        "color": "#2563eb",
        "gender": "male",
        "avatar": {"skin": "#d99b72", "hair": "#111827", "hairStyle": "short_fade", "outfit": "#2563eb", "pants": "#1e293b", "accessory": "headset"},
    },
    "tim-desain": {
        "name": "Nadia",
        "fullTitle": "Head of Design · Tim Desain",
        "division": "UI/UX & Diagram",
        "room": "Studio Desain",
        "color": "#ec4899",
        "gender": "female",
        "avatar": {"skin": "#f1c29b", "hair": "#3b2314", "hairStyle": "bob", "outfit": "#db2777", "pants": "#334155", "accessory": "round_glasses"},
    },
    "tim-riset": {
        "name": "Sari",
        "fullTitle": "Lead Research · Tim Riset",
        "division": "Riset & Graph",
        "room": "Lab Riset",
        "color": "#0891b2",
        "gender": "female",
        "avatar": {"skin": "#e6b088", "hair": "#0f766e", "hairStyle": "hijab", "outfit": "#0d9488", "pants": "#1e293b", "accessory": "glasses"},
    },
    "tim-konten": {
        "name": "Dimas",
        "fullTitle": "Creative Lead · Tim Konten",
        "division": "Dokumen & Video",
        "room": "Studio Konten",
        "color": "#d97706",
        "gender": "male",
        "avatar": {"skin": "#c98b63", "hair": "#292524", "hairStyle": "pompadour", "outfit": "#d97706", "pants": "#292524", "accessory": "mic_headset"},
    },
    "tim-kantor": {
        "name": "Ayu",
        "fullTitle": "COO · Tim Kantor",
        "division": "Operasional & Memori",
        "room": "Divisi Operasional",
        "color": "#059669",
        "gender": "female",
        "avatar": {"skin": "#f3c7a4", "hair": "#1c1917", "hairStyle": "ponytail", "outfit": "#059669", "pants": "#1e293b", "accessory": "badge"},
    },
}

SUBAGENT_PERSONAS: list[dict[str, Any]] = [
    {"name": "Fajar", "gender": "male", "avatar": {"skin": "#e5b288", "hair": "#1e293b", "hairStyle": "short_fade", "outfit": "#0284c7", "pants": "#0f172a", "accessory": "headset"}},
    {"name": "Intan", "gender": "female", "avatar": {"skin": "#f0c39d", "hair": "#be123c", "hairStyle": "hijab", "outfit": "#7c3aed", "pants": "#1e293b", "accessory": "round_glasses"}},
    {"name": "Reza", "gender": "male", "avatar": {"skin": "#c88a64", "hair": "#18181b", "hairStyle": "pompadour", "outfit": "#0f766e", "pants": "#27272a", "accessory": "glasses"}},
    {"name": "Putri", "gender": "female", "avatar": {"skin": "#ebb890", "hair": "#451a03", "hairStyle": "ponytail", "outfit": "#e11d48", "pants": "#1e293b", "accessory": "badge"}},
    {"name": "Hendra", "gender": "male", "avatar": {"skin": "#dda277", "hair": "#27272a", "hairStyle": "executive", "outfit": "#4f46e5", "pants": "#1e293b", "accessory": "none"}},
    {"name": "Maya", "gender": "female", "avatar": {"skin": "#f2c6a5", "hair": "#292524", "hairStyle": "bob", "outfit": "#0891b2", "pants": "#334155", "accessory": "glasses"}},
]

# 30 Installed Skill Specialists (6 per division) -> Total 36+ employees in the office
SKILL_STAFF: list[dict[str, Any]] = [
    {"id": "skill:superpowers",      "team": "tim-ngoding", "name": "Bayu",   "role": "Superpowers",    "specialty": "TDD & Planning",         "gender": "male",   "avatar": {"skin": "#e5b288", "hair": "#1e293b", "hairStyle": "short_fade", "outfit": "#3b82f6", "pants": "#1e293b", "accessory": "glasses"}},
    {"id": "skill:gsd-core",         "team": "tim-ngoding", "name": "Dina",   "role": "GSD Core",       "specialty": "Phase Execution",        "gender": "female", "avatar": {"skin": "#f1c29b", "hair": "#451a03", "hairStyle": "ponytail",   "outfit": "#2563eb", "pants": "#334155", "accessory": "headset"}},
    {"id": "skill:gstack",           "team": "tim-ngoding", "name": "Eko",    "role": "GStack",         "specialty": "Eng Review & QA",        "gender": "male",   "avatar": {"skin": "#c98b63", "hair": "#111827", "hairStyle": "pompadour",  "outfit": "#1d4ed8", "pants": "#1e293b", "accessory": "none"}},
    {"id": "skill:bmad-method",      "team": "tim-ngoding", "name": "Gita",   "role": "BMAD",           "specialty": "Agile Specs & Arch",     "gender": "female", "avatar": {"skin": "#e6b088", "hair": "#1c1917", "hairStyle": "hijab",      "outfit": "#60a5fa", "pants": "#1e293b", "accessory": "round_glasses"}},
    {"id": "skill:mattpocock-skills","team": "tim-ngoding", "name": "Ilham",  "role": "MattPocock",     "specialty": "TypeScript & Types",     "gender": "male",   "avatar": {"skin": "#dda277", "hair": "#292524", "hairStyle": "executive",  "outfit": "#1e40af", "pants": "#0f172a", "accessory": "glasses"}},
    {"id": "skill:ponytail",         "team": "tim-ngoding", "name": "Laras",  "role": "Ponytail",       "specialty": "Skill Workflow",         "gender": "female", "avatar": {"skin": "#f3c7a4", "hair": "#3b2314", "hairStyle": "bob",        "outfit": "#38bdf8", "pants": "#1e293b", "accessory": "badge"}},
    {"id": "skill:ui-ux-pro-max",    "team": "tim-desain",  "name": "Clara",  "role": "UI/UX Pro",      "specialty": "Design System & UX",     "gender": "female", "avatar": {"skin": "#f2c6a5", "hair": "#be123c", "hairStyle": "bob",        "outfit": "#ec4899", "pants": "#334155", "accessory": "round_glasses"}},
    {"id": "skill:taste-skill",      "team": "tim-desain",  "name": "Damar",  "role": "Taste Skill",    "specialty": "Anti-Slop Frontend",     "gender": "male",   "avatar": {"skin": "#e5b288", "hair": "#18181b", "hairStyle": "pompadour",  "outfit": "#db2777", "pants": "#1e293b", "accessory": "glasses"}},
    {"id": "skill:impeccable",       "team": "tim-desain",  "name": "Nisa",   "role": "Impeccable",     "specialty": "Typography & Spacing",   "gender": "female", "avatar": {"skin": "#ebb890", "hair": "#4c1d95", "hairStyle": "hijab",      "outfit": "#f472b6", "pants": "#1e293b", "accessory": "none"}},
    {"id": "skill:archify",          "team": "tim-desain",  "name": "Kevin",  "role": "Archify",        "specialty": "Visual Arch Review",     "gender": "male",   "avatar": {"skin": "#d99b72", "hair": "#1f2937", "hairStyle": "short_fade", "outfit": "#be185d", "pants": "#1e293b", "accessory": "headset"}},
    {"id": "skill:diagram-design",   "team": "tim-desain",  "name": "Vina",   "role": "Diagram",        "specialty": "Flowchart & Topology",   "gender": "female", "avatar": {"skin": "#f0c39d", "hair": "#292524", "hairStyle": "ponytail",   "outfit": "#e11d48", "pants": "#334155", "accessory": "glasses"}},
    {"id": "skill:understand-anything","team":"tim-desain", "name": "Yogi",   "role": "Understand",     "specialty": "Project Dep Graph",      "gender": "male",   "avatar": {"skin": "#c88a64", "hair": "#111827", "hairStyle": "executive",  "outfit": "#9d174d", "pants": "#1e293b", "accessory": "none"}},
    {"id": "skill:graphify",         "team": "tim-riset",   "name": "Arif",   "role": "Graphify",       "specialty": "Codebase Knowledge",     "gender": "male",   "avatar": {"skin": "#d99b72", "hair": "#1e293b", "hairStyle": "short_fade", "outfit": "#0891b2", "pants": "#1e293b", "accessory": "glasses"}},
    {"id": "skill:agent-reach",      "team": "tim-riset",   "name": "Bella",  "role": "Agent Reach",    "specialty": "Cross-Platform Read",    "gender": "female", "avatar": {"skin": "#f1c29b", "hair": "#3b2314", "hairStyle": "ponytail",   "outfit": "#06b6d4", "pants": "#334155", "accessory": "headset"}},
    {"id": "skill:last30days",       "team": "tim-riset",   "name": "Candra", "role": "Last30Days",     "specialty": "Trend Intelligence",     "gender": "male",   "avatar": {"skin": "#e5b288", "hair": "#27272a", "hairStyle": "pompadour",  "outfit": "#0e7490", "pants": "#1e293b", "accessory": "round_glasses"}},
    {"id": "skill:headroom",         "team": "tim-riset",   "name": "Dewi",   "role": "Headroom",       "specialty": "Context Compression",    "gender": "female", "avatar": {"skin": "#e6b088", "hair": "#0f766e", "hairStyle": "hijab",      "outfit": "#14b8a6", "pants": "#1e293b", "accessory": "glasses"}},
    {"id": "skill:career-ops",       "team": "tim-riset",   "name": "Farhan", "role": "Career Ops",     "specialty": "Job & Offer Eval",       "gender": "male",   "avatar": {"skin": "#c98b63", "hair": "#18181b", "hairStyle": "executive",  "outfit": "#155e75", "pants": "#0f172a", "accessory": "badge"}},
    {"id": "skill:rea-agents",       "team": "tim-riset",   "name": "Hana",   "role": "REA Agents",     "specialty": "Research Pipeline",      "gender": "female", "avatar": {"skin": "#f3c7a4", "hair": "#292524", "hairStyle": "bob",        "outfit": "#22d3ee", "pants": "#1e293b", "accessory": "none"}},
    {"id": "skill:anthropic-skills", "team": "tim-konten",  "name": "Indra",  "role": "Docs Suite",     "specialty": "DOCX / PDF / XLSX",      "gender": "male",   "avatar": {"skin": "#e5b288", "hair": "#1e293b", "hairStyle": "short_fade", "outfit": "#d97706", "pants": "#292524", "accessory": "glasses"}},
    {"id": "skill:ppt-master",       "team": "tim-konten",  "name": "Kania",  "role": "PPT Master",     "specialty": "Deck & Slide Builder",   "gender": "female", "avatar": {"skin": "#f0c39d", "hair": "#451a03", "hairStyle": "bob",        "outfit": "#f59e0b", "pants": "#1e293b", "accessory": "round_glasses"}},
    {"id": "skill:openmontage",      "team": "tim-konten",  "name": "Luthfi", "role": "OpenMontage",    "specialty": "AI Video Pipeline",      "gender": "male",   "avatar": {"skin": "#c88a64", "hair": "#111827", "hairStyle": "pompadour",  "outfit": "#b45309", "pants": "#1e293b", "accessory": "mic_headset"}},
    {"id": "skill:hyperframes",      "team": "tim-konten",  "name": "Mega",   "role": "HyperFrames",    "specialty": "HTML-to-Video",          "gender": "female", "avatar": {"skin": "#ebb890", "hair": "#7c2d12", "hairStyle": "hijab",      "outfit": "#fbbf24", "pants": "#292524", "accessory": "none"}},
    {"id": "skill:marketing-skills", "team": "tim-konten",  "name": "Oki",    "role": "Marketing",      "specialty": "Copy, SEO & CRO",        "gender": "male",   "avatar": {"skin": "#dda277", "hair": "#27272a", "hairStyle": "executive",  "outfit": "#ea580c", "pants": "#1e293b", "accessory": "badge"}},
    {"id": "skill:humanizer",        "team": "tim-konten",  "name": "Rani",   "role": "Humanizer",      "specialty": "Natural Prose Polish",   "gender": "female", "avatar": {"skin": "#f2c6a5", "hair": "#1c1917", "hairStyle": "ponytail",   "outfit": "#fb923c", "pants": "#334155", "accessory": "glasses"}},
    {"id": "skill:ecc",              "team": "tim-kantor",  "name": "Bagas",  "role": "ECC Ops",        "specialty": "Security & Efficiency",  "gender": "male",   "avatar": {"skin": "#d99b72", "hair": "#111827", "hairStyle": "short_fade", "outfit": "#059669", "pants": "#1e293b", "accessory": "headset"}},
    {"id": "skill:claude-mem",       "team": "tim-kantor",  "name": "Citra",  "role": "Claude Mem",     "specialty": "Cross-Session Memory",   "gender": "female", "avatar": {"skin": "#f1c29b", "hair": "#1c1917", "hairStyle": "hijab",      "outfit": "#10b981", "pants": "#1e293b", "accessory": "round_glasses"}},
    {"id": "skill:karpathy-skills",  "team": "tim-kantor",  "name": "Doni",   "role": "Karpathy",       "specialty": "Surgical Code Hygiene",  "gender": "male",   "avatar": {"skin": "#e5b288", "hair": "#292524", "hairStyle": "executive",  "outfit": "#047857", "pants": "#0f172a", "accessory": "glasses"}},
    {"id": "skill:caveman",          "team": "tim-kantor",  "name": "Elsa",   "role": "Caveman",        "specialty": "Token-Saving Briefs",    "gender": "female", "avatar": {"skin": "#ebb890", "hair": "#3b2314", "hairStyle": "ponytail",   "outfit": "#34d399", "pants": "#1e293b", "accessory": "none"}},
    {"id": "skill:i-have-adhd",      "team": "tim-kantor",  "name": "Galih",  "role": "Focus Mode",     "specialty": "Action-First Pacing",    "gender": "male",   "avatar": {"skin": "#c98b63", "hair": "#18181b", "hairStyle": "pompadour",  "outfit": "#16a34a", "pants": "#1e293b", "accessory": "badge"}},
    {"id": "skill:agentskills-spec", "team": "tim-kantor",  "name": "Tari",   "role": "Skills Spec",    "specialty": "Portable SKILL.md",      "gender": "female", "avatar": {"skin": "#f3c7a4", "hair": "#292524", "hairStyle": "bob",        "outfit": "#22c55e", "pants": "#334155", "accessory": "glasses"}},
]

SKILL_PATH_RE = re.compile(r"/skills/([a-z0-9_-]+)/", re.I)


def _persona_for_subagent(sid: str, role: str) -> dict[str, Any]:
    h = sum(ord(ch) for ch in f"{sid}:{role}")
    return SUBAGENT_PERSONAS[h % len(SUBAGENT_PERSONAS)]

TEAM_PATTERNS: list[tuple[str, re.Pattern[str]]] = [
    ("tim-ngoding", re.compile(r"(?:plugins/tim-ngoding|\bTim Ngoding\b)", re.I)),
    ("tim-desain", re.compile(r"(?:plugins/tim-desain|\bTim Desain\b)", re.I)),
    ("tim-riset", re.compile(r"(?:plugins/tim-riset|\bTim Riset\b)", re.I)),
    ("tim-konten", re.compile(r"(?:plugins/tim-konten|\bTim Konten\b)", re.I)),
    ("tim-kantor", re.compile(r"(?:plugins/tim-kantor|\bTim Kantor\b)", re.I)),
]

SKILL_KEYWORD_PATTERNS: list[tuple[str, str, re.Pattern[str]]] = [
    ("bmad-method",         "tim-ngoding", re.compile(r"\b(?:bmad(?:-method)?|agile\s+spec|prd)\b", re.I)),
    ("ponytail",            "tim-ngoding", re.compile(r"\b(?:ponytail|run_workflow)\b", re.I)),
    ("diagram-design",      "tim-desain",  re.compile(r"\b(?:diagram(?:-design)?|mermaid|flowchart|architecture)\b", re.I)),
    ("understand-anything", "tim-desain",  re.compile(r"\b(?:understand-anything|dep(?:endency)?\s+graph)\b", re.I)),
    ("headroom",            "tim-riset",   re.compile(r"\b(?:headroom|compress\(\)|token\s+cost)\b", re.I)),
    ("career-ops",          "tim-riset",   re.compile(r"\b(?:career-ops|job\s+search|cv/pdf)\b", re.I)),
    ("ppt-master",          "tim-konten",  re.compile(r"\b(?:ppt(?:-master)?|pptx|slide\s+deck|presentasi)\b", re.I)),
    ("openmontage",         "tim-konten",  re.compile(r"\b(?:openmontage|video\s+ai)\b", re.I)),
    ("hyperframes",         "tim-konten",  re.compile(r"\b(?:hyperframes|html-to-video)\b", re.I)),
    ("marketing-skills",    "tim-konten",  re.compile(r"\b(?:marketing(?:-skills)?|seo|cro|copywriting)\b", re.I)),
    ("caveman",             "tim-kantor",  re.compile(r"\b(?:caveman|hemat\s+token)\b", re.I)),
    ("agentskills-spec",    "tim-kantor",  re.compile(r"\b(?:agentskills-spec|agentskills\.io|skill\.md)\b", re.I)),
]
SKILL_SLUGS_ALL = [sp["id"].split(":", 1)[1] for sp in SKILL_STAFF]
SKILL_TEAM_BY_SLUG = {sp["id"].split(":", 1)[1]: sp["team"] for sp in SKILL_STAFF}
SKILL_SLUG_RE = re.compile(r"\b(" + "|".join(re.escape(s) for s in SKILL_SLUGS_ALL) + r")\b", re.I)


def _infer_skills_from_text(text: str) -> list[str]:
    found: list[str] = []
    for m in SKILL_SLUG_RE.finditer(text):
        slug = m.group(1).lower()
        if slug not in found:
            found.append(slug)
    for slug, _team, pat in SKILL_KEYWORD_PATTERNS:
        if slug not in found and pat.search(text):
            found.append(slug)
    return found

SUBAGENT_ID_RE = re.compile(r'"conversationId"\s*:\s*"([0-9a-f-]{8,})"', re.I)
SYSTEM_SENDER_RE = re.compile(r"sender=([0-9a-f-]{8,})", re.I)
USER_REQ_RE = re.compile(r"<USER_REQUEST>\s*(.*?)\s*</USER_REQUEST>", re.S)
PATH_TEAM_RE = re.compile(r"/plugins/(tim-(?:ngoding|desain|riset|konten|kantor))/", re.I)

_PARSE_CACHE: dict[str, tuple[int, int, dict[str, Any]]] = {}
_CACHE_LOCK = threading.Lock()


def _clean_user_prompt(raw: str) -> str:
    m = USER_REQ_RE.search(raw)
    text = m.group(1) if m else raw
    text = " ".join(text.strip().split())
    if len(text) > 130:
        return text[:127] + "..."
    return text or "Percakapan Baru"


def _unquote(val: Any) -> str:
    s = str(val or "").strip()
    if len(s) >= 2 and s.startswith('"') and s.endswith('"'):
        try:
            return str(json.loads(s))
        except Exception:
            return s.strip('"')
    return s


def _summarize_tool(name: str, args: dict[str, Any] | None) -> tuple[str, str | None, list[str]]:
    """Return (Indonesian action label, inferred team id or None, contextual skill slugs)."""
    args = args or {}
    inferred_team: str | None = None
    for val in args.values():
        s_val = _unquote(val)
        m = PATH_TEAM_RE.search(s_val)
        if m:
            inferred_team = m.group(1).lower()
            break

    if name in ("read_file", "view_file"):
        path = _unquote(args.get("Path") or args.get("AbsolutePath"))
        parts = [p for p in Path(path).parts if p] if path else []
        label = "/".join(parts[-2:]) if len(parts) >= 2 and parts[-1] == "SKILL.md" else (parts[-1] if parts else "file")
        low = path.lower()
        if low.endswith((".css", ".html", ".svg", ".png", ".jpg", ".jpeg", ".webp")):
            return f"Membaca {label[:72]}", inferred_team or "tim-desain", ["ui-ux-pro-max", "archify"]
        if low.endswith((".md", ".txt", ".docx", ".pdf", ".pptx", ".xlsx")):
            return f"Membaca {label[:72]}", inferred_team or "tim-konten", ["anthropic-skills", "humanizer"]
        return f"Membaca {label[:72]}", inferred_team or "tim-riset", ["graphify", "rea-agents"]

    if name in ("edit_file", "write_file", "replace_file_content", "multi_replace_file_content"):
        path = _unquote(args.get("Path") or args.get("TargetFile"))
        base = os.path.basename(path) or "file"
        low = path.lower()
        if low.endswith((".md", ".txt", ".docx", ".pdf", ".pptx", ".xlsx")):
            return f"Menulis {base[:72]}", inferred_team or "tim-konten", ["anthropic-skills", "humanizer"]
        if low.endswith((".css", ".html", ".svg")):
            return f"Mendesain {base[:72]}", inferred_team or "tim-desain", ["ui-ux-pro-max", "taste-skill", "impeccable"]
        return f"Mengedit {base[:72]}", inferred_team or "tim-ngoding", ["superpowers", "gsd-core", "mattpocock-skills"]

    if name == "run_command":
        cmd = _unquote(args.get("CommandLine")).lower()
        summary = _unquote(args.get("toolSummary")) or "Menjalankan terminal"
        if any(tok in cmd for tok in ("git ", "gh ", "manage_task", "pkill", "kill ", "ls ", "mkdir ", "ps ", "lsof", "server.py")):
            return summary[:110], inferred_team or "tim-kantor", ["ecc", "karpathy-skills", "claude-mem"]
        if any(tok in cmd for tok in ("grep ", "rg ", "find ", "curl ", "cat ", "head ", "tail ")):
            return summary[:110], inferred_team or "tim-riset", ["graphify", "agent-reach", "rea-agents"]
        return summary[:110], inferred_team or "tim-ngoding", ["superpowers", "gstack", "gsd-core"]

    if name in ("search_web", "search_marketplace"):
        q = _unquote(args.get("query") or args.get("queries")) or "web"
        return f"Riset: {q[:90]}", "tim-riset", ["last30days", "agent-reach", "rea-agents"]
    if name == "invoke_subagent":
        role = _unquote(args.get("Role") or args.get("TypeName")) or "Subagent"
        return f"Delegasi ke {role[:72]}", None, []
    if name == "send_message":
        return "Koordinasi tugas dengan subagent", None, []
    if name == "swarm":
        act = _unquote(args.get("action")) or "status"
        who = _unquote(args.get("name"))
        return f"Swarm {act} {who}".strip(), "tim-kantor", ["ecc", "claude-mem"]
    if name in ("manage_task", "manage_subagents", "schedule", "ask_question", "update_steps", "update_focus"):
        focus = _unquote(args.get("focus") or args.get("Action") or args.get("toolSummary")) or name
        return focus[:100], "tim-kantor", ["i-have-adhd", "ecc", "claude-mem"]
    if name.startswith("browser") or "click" in name or "navigate" in name:
        return f"Aksi browser: {name}", "tim-riset", ["agent-reach", "rea-agents"]
    return f"Tool: {name}", inferred_team, []


def _infer_teams(text: str) -> list[str]:
    found: list[str] = []
    for team_id, pat in TEAM_PATTERNS:
        if pat.search(text):
            found.append(team_id)
    return found


def parse_transcript(conv_id: str, path: Path) -> dict[str, Any]:
    """Parse one transcript.jsonl file with mtime+size caching."""
    try:
        st = path.stat()
    except OSError:
        return {}

    with _CACHE_LOCK:
        cached = _PARSE_CACHE.get(conv_id)
        if cached and cached[0] == st.st_mtime_ns and cached[1] == st.st_size:
            return cached[2]

    title = conv_id[:8]
    first_prompt_seen = False
    last_ts = ""
    last_status = "DONE"
    last_model = ""
    total_input = 0
    total_cache = 0
    total_output = 0

    active_teams: dict[str, dict[str, Any]] = {}
    active_skills: set[str] = set()
    subagents: dict[str, dict[str, Any]] = {}
    pending_subagent_meta: dict[str, str] | None = None
    interactions: list[dict[str, Any]] = []
    replay_frames: list[dict[str, Any]] = []
    last_coord_bubble = "Siap menerima tugas"
    last_coord_tool = ""
    is_subagent_conv = False

    try:
        with path.open("r", encoding="utf-8", errors="ignore") as f:
            for idx, line in enumerate(f):
                line = line.strip()
                if not line:
                    continue
                try:
                    ev = json.loads(line)
                except json.JSONDecodeError:
                    continue

                ev_type = ev.get("type", "")
                status = ev.get("status", "DONE")
                ts = ev.get("created_at", "") or last_ts
                last_ts = ts
                last_status = status

                if idx == 0 and ev_type == "SYSTEM_MESSAGE":
                    is_subagent_conv = True

                if ev_type == "USER_INPUT":
                    # New user prompt resets transient team/skill highlights so only current-turn teams show as working
                    active_teams.clear()
                    active_skills.clear()
                    prompt_txt = _clean_user_prompt(str(ev.get("content", "")))
                    if not first_prompt_seen and prompt_txt and prompt_txt != "Percakapan Baru":
                        title = prompt_txt
                        first_prompt_seen = True
                    elif prompt_txt and prompt_txt != "Percakapan Baru":
                        last_coord_bubble = f"Prompt: {prompt_txt[:110]}"
                    for sk in _infer_skills_from_text(prompt_txt):
                        active_skills.add(sk)
                        tm = SKILL_TEAM_BY_SLUG.get(sk)
                        if tm and tm not in active_teams:
                            active_teams[tm] = {"team": tm, "ts": ts, "action": f"Prompt: {prompt_txt[:80]}"}
                    interactions.append({
                        "ts": ts,
                        "from": "user",
                        "to": "koordinator",
                        "type": "prompt",
                        "label": prompt_txt[:120],
                    })
                    replay_frames.append({
                        "ts": ts,
                        "actor": "koordinator",
                        "state": "chatting",
                        "bubble": f"Menerima tugas: {prompt_txt[:110]}",
                        "interaction": {"from": "user", "to": "koordinator", "label": prompt_txt[:120], "type": "prompt"},
                    })

                elif ev_type == "PLANNER_RESPONSE":
                    model = str(ev.get("model") or last_model)
                    if model:
                        last_model = model
                    total_input += int(ev.get("input_tokens") or 0)
                    total_cache += int(ev.get("cache_read_tokens") or 0)
                    total_output += int(ev.get("output_tokens") or 0)

                    thinking = str(ev.get("thinking") or "")
                    content_txt = str(ev.get("content") or "")
                    mentioned = _infer_teams(thinking + "\n" + content_txt[:500])
                    for tid in mentioned:
                        active_teams[tid] = {
                            "team": tid,
                            "ts": ts,
                            "action": "Koordinasi tim aktif",
                        }
                    for sk in _infer_skills_from_text(thinking[:600] + "\n" + content_txt[:500]):
                        active_skills.add(sk)
                        tm = SKILL_TEAM_BY_SLUG.get(sk)
                        if tm and tm not in active_teams:
                            active_teams[tm] = {"team": tm, "ts": ts, "action": "Koordinasi spesialis aktif"}

                    tool_calls = ev.get("tool_calls") or []
                    for tc in tool_calls:
                        tname = str(tc.get("name") or "")
                        targs = tc.get("args") if isinstance(tc.get("args"), dict) else {}
                        path_arg = str(targs.get("Path") or "")
                        sm = SKILL_PATH_RE.search(path_arg)
                        if sm:
                            active_skills.add(sm.group(1).lower())
                        label, inferred_team, ctx_skills = _summarize_tool(tname, targs)
                        for sk in ctx_skills:
                            active_skills.add(sk)
                        last_coord_tool = tname
                        last_coord_bubble = label

                        if inferred_team:
                            active_teams[inferred_team] = {
                                "team": inferred_team,
                                "ts": ts,
                                "action": label,
                            }
                            interactions.append({
                                "ts": ts,
                                "from": "koordinator",
                                "to": inferred_team,
                                "type": "tool",
                                "label": label,
                            })
                            replay_frames.append({
                                "ts": ts,
                                "actor": inferred_team,
                                "state": "working",
                                "bubble": label,
                                "interaction": {"from": "koordinator", "to": inferred_team, "label": label, "type": "tool"},
                            })

                        if tname == "invoke_subagent":
                            pending_subagent_meta = {
                                "role": str(targs.get("Role") or targs.get("TypeName") or "Subagent").strip('"'),
                                "typeName": str(targs.get("TypeName") or "subagent").strip('"'),
                                "model": str(targs.get("Model") or "inherit").strip('"'),
                                "ts": ts,
                            }
                        elif tname == "send_message":
                            rec = str(targs.get("Recipient") or "").strip('"')
                            if rec in subagents:
                                raw_msg = _unquote(targs.get("Message") or "")
                                clean_msg = " ".join(raw_msg.split())[:120]
                                subagents[rec]["state"] = "working"
                                subagents[rec]["lastAction"] = clean_msg or "Siap Bos, menerima instruksi lanjutan!"
                                subagents[rec]["ts"] = ts
                                interactions.append({
                                    "ts": ts,
                                    "from": "koordinator",
                                    "to": f"sub:{rec}",
                                    "type": "delegate",
                                    "label": clean_msg or "Tolong cek dan lanjutkan tugas ini ya",
                                })
                                replay_frames.append({
                                    "ts": ts,
                                    "actor": f"sub:{rec}",
                                    "state": "chatting",
                                    "bubble": clean_msg or "Siap Bos, lanjut kerjakan!",
                                    "interaction": {"from": "koordinator", "to": f"sub:{rec}", "label": clean_msg or "Instruksi lanjutan", "type": "delegate"},
                                })

                        if not inferred_team:
                            replay_frames.append({
                                "ts": ts,
                                "actor": "koordinator",
                                "state": "working",
                                "bubble": label,
                                "interaction": None,
                            })

                elif ev_type == "GENERIC":
                    c = str(ev.get("content") or "")
                    if "Created the following subagent" in c:
                        m = SUBAGENT_ID_RE.search(c)
                        if m:
                            sid = m.group(1)
                            meta = pending_subagent_meta or {"role": "Subagent", "typeName": "subagent", "model": "inherit", "ts": ts}
                            subagents[sid] = {
                                "id": sid,
                                "role": meta["role"],
                                "typeName": meta["typeName"],
                                "model": meta["model"],
                                "ts": ts,
                                "state": "working",
                                "lastAction": f"Siap Bos! Sedang menangani tugas {meta['role']}",
                            }
                            interactions.append({
                                "ts": ts,
                                "from": "koordinator",
                                "to": f"sub:{sid}",
                                "type": "delegate",
                                "label": f"Tolong bantu {meta['role']} ({meta['model']}) ya!",
                            })
                            replay_frames.append({
                                "ts": ts,
                                "actor": f"sub:{sid}",
                                "state": "working",
                                "bubble": f"Siap Bos! Mulai kerjakan {meta['role']}",
                                "interaction": {"from": "koordinator", "to": f"sub:{sid}", "label": f"Tolong bantu {meta['role']} ya!", "type": "delegate"},
                            })
                            pending_subagent_meta = None

                elif ev_type == "SYSTEM_MESSAGE":
                    c = str(ev.get("content") or "")
                    sm = SYSTEM_SENDER_RE.search(c)
                    if sm:
                        sid = sm.group(1)
                        if sid in subagents:
                            subagents[sid]["state"] = "idle"
                            subagents[sid]["lastAction"] = f"Siap Bos, hasil {subagents[sid]['role']} sudah selesai dicek!"
                            subagents[sid]["ts"] = ts
                            interactions.append({
                                "ts": ts,
                                "from": f"sub:{sid}",
                                "to": "koordinator",
                                "type": "reply",
                                "label": f"Bos, tugas {subagents[sid]['role']} sudah selesai dan aman ya!",
                            })
                            replay_frames.append({
                                "ts": ts,
                                "actor": f"sub:{sid}",
                                "state": "chatting",
                                "bubble": f"Bos, hasil {subagents[sid]['role']} sudah saya laporkan!",
                                "interaction": {"from": f"sub:{sid}", "to": "koordinator", "label": f"Hasil {subagents[sid]['role']} selesai!", "type": "reply"},
                            })

    except OSError:
        return {}

    summary = {
        "id": conv_id,
        "title": title,
        "mtime": st.st_mtime,
        "lastTs": last_ts,
        "lastStatus": last_status,
        "model": last_model or "gemini",
        "tokens": {
            "input": total_input,
            "cacheRead": total_cache,
            "output": total_output,
        },
        "lastCoordBubble": last_coord_bubble,
        "lastCoordTool": last_coord_tool,
        "activeTeams": active_teams,
        "activeSkills": sorted(active_skills),
        "subagents": subagents,
        "interactions": interactions[-30:],
        "replayFrames": replay_frames[-60:],
        "isSubagent": is_subagent_conv,
    }
    with _CACHE_LOCK:
        _PARSE_CACHE[conv_id] = (st.st_mtime_ns, st.st_size, summary)
    return summary


def list_all_transcripts() -> dict[str, dict[str, Any]]:
    pattern = str(BRAIN_DIR / "*" / ".system_generated" / "logs" / "transcript.jsonl")
    parsed: dict[str, dict[str, Any]] = {}
    for p_str in glob.glob(pattern):
        p = Path(p_str)
        conv_id = p.parts[-4]
        data = parse_transcript(conv_id, p)
        if data:
            parsed[conv_id] = data
    return parsed


def build_snapshot(selected_conv: str = "auto") -> dict[str, Any]:
    all_convs = list_all_transcripts()
    child_ids: set[str] = set()
    for c in all_convs.values():
        child_ids.update(c.get("subagents", {}).keys())

    # Top-level conversations sorted newest first
    top_convs = [
        c for cid, c in all_convs.items()
        if cid not in child_ids and not c.get("isSubagent")
    ]
    if not top_convs:
        top_convs = list(all_convs.values())
    top_convs.sort(key=lambda x: x.get("mtime", 0), reverse=True)

    now = time.time()
    target = None
    if selected_conv and selected_conv != "auto" and selected_conv in all_convs:
        target = all_convs[selected_conv]
    elif top_convs:
        target = top_convs[0]

    conv_list = [
        {
            "id": c["id"],
            "title": c["title"],
            "active": (now - c["mtime"]) < 25 or c["lastStatus"] != "DONE",
            "mtime": c["mtime"],
            "subagentCount": len(c.get("subagents", {})),
        }
        for c in top_convs[:12]
    ]

    if not target:
        return {
            "now": now,
            "conversations": [],
            "selected": None,
            "agents": [],
            "interactions": [],
            "stats": {"working": 0, "chatting": 0, "coffee": 0, "rest": 0, "gaming": 0, "walking": 0},
        }

    age = now - target["mtime"]
    is_live_running = age < 25 or target["lastStatus"] != "DONE"

    # Build office agents: 6 core divisions + dynamic subagents of selected conversation
    agents: list[dict[str, Any]] = []
    coord_state = "working" if is_live_running else "coffee"
    if is_live_running and target["lastCoordTool"] in ("invoke_subagent", "send_message", "swarm"):
        coord_state = "chatting"

    agents.append({
        "id": "koordinator",
        "name": TEAM_META["koordinator"]["name"],
        "fullTitle": TEAM_META["koordinator"]["fullTitle"],
        "division": TEAM_META["koordinator"]["division"],
        "room": TEAM_META["koordinator"]["room"],
        "color": TEAM_META["koordinator"]["color"],
        "gender": TEAM_META["koordinator"]["gender"],
        "avatar": TEAM_META["koordinator"]["avatar"],
        "reportsTo": None,
        "state": coord_state,
        "model": target["model"],
        "thoughtBubble": target["lastCoordBubble"] if is_live_running else "Menunggu instruksi baru",
        "tokens": target["tokens"],
        "isSubagent": False,
    })

    break_cycle = ["coffee", "rest"]
    gaming_slots_used = 0
    active_teams = target.get("activeTeams", {})
    for idx, team_id in enumerate(["tim-ngoding", "tim-desain", "tim-riset", "tim-konten", "tim-kantor"]):
        meta = TEAM_META[team_id]
        t_info = active_teams.get(team_id)
        if t_info and is_live_running:
            st = "working"
            bubble = t_info["action"]
        elif t_info and age < 180:
            st = break_cycle[idx % len(break_cycle)]
            bubble = f"Selesai: {t_info['action']}"
        else:
            st = break_cycle[idx % len(break_cycle)]
            bubble = "Standby di lounge"

        agents.append({
            "id": team_id,
            "name": meta["name"],
            "fullTitle": meta["fullTitle"],
            "division": meta["division"],
            "room": meta["room"],
            "color": meta["color"],
            "gender": meta["gender"],
            "avatar": meta["avatar"],
            "reportsTo": "koordinator",
            "state": st,
            "model": target["model"] if t_info else "standby",
            "thoughtBubble": bubble,
            "tokens": {"input": 0, "cacheRead": 0, "output": 0},
            "isSubagent": False,
        })

    # Attach 30 Skill Specialists: strictly only invoked/contextual active skills sit at desks
    active_skill_set = set(target.get("activeSkills", []))
    for idx, sp in enumerate(SKILL_STAFF):
        team_meta = TEAM_META[sp["team"]]
        t_info = active_teams.get(sp["team"])
        slug = sp["id"].split(":", 1)[1]
        if slug in active_skill_set and is_live_running:
            st = "working"
            bubble = f"Aktif: {sp['specialty']}"
        elif gaming_slots_used < 2 and idx in (5, 19):
            st = "gaming"
            gaming_slots_used += 1
            bubble = "Main PS5 berdua di Lt.1"
        else:
            st = break_cycle[idx % len(break_cycle)]
            bubble = "Ngopi di pantry" if st == "coffee" else "Santai di sofa"

        agents.append({
            "id": sp["id"],
            "name": sp["name"],
            "fullTitle": f"{sp['name']} · {sp['role']}",
            "division": team_meta["division"],
            "room": team_meta["room"],
            "color": team_meta["color"],
            "gender": sp["gender"],
            "avatar": sp["avatar"],
            "reportsTo": sp["team"],
            "state": st,
            "model": target["model"] if (slug in active_skill_set or (t_info and is_live_running)) else "skill",
            "thoughtBubble": bubble,
            "tokens": {"input": 0, "cacheRead": 0, "output": 0},
            "isSubagent": False,
            "isSpecialist": True,
        })

    # Attach subagents (check their own transcript if available!)
    sub_list = list(target.get("subagents", {}).values())
    for idx, sub in enumerate(sub_list[-6:]):
        sid = sub["id"]
        sub_conv = all_convs.get(sid)
        sub_bubble = sub["lastAction"]
        sub_model = sub["model"]
        sub_tokens = {"input": 0, "cacheRead": 0, "output": 0}
        sub_state = sub.get("state", "idle")

        parent_is_newer = bool(
            is_live_running
            and sub.get("state") == "working"
            and sub.get("ts")
            and sub_conv
            and sub_conv.get("lastTs")
            and sub["ts"] > sub_conv["lastTs"]
        )

        if sub_conv and not parent_is_newer:
            sub_age = now - sub_conv["mtime"]
            sub_running = sub_age < 20 or sub_conv["lastStatus"] != "DONE"
            sub_model = sub_conv["model"] or sub_model
            sub_tokens = sub_conv["tokens"]
            if sub_running:
                sub_state = "working"
                sub_bubble = sub_conv["lastCoordBubble"]
            elif sub_age < 60:
                sub_state = "chatting"
                sub_bubble = "Melapor hasil ke Budi (CEO)"
            else:
                sub_state = "rest"
                sub_bubble = "Tugas selesai"
        elif parent_is_newer:
            sub_state = "working"
            sub_bubble = sub["lastAction"]
        elif not is_live_running:
            sub_state = "rest"

        type_name = sub.get("typeName", "subagent")
        role_lbl = sub.get("role") or type_name
        persona = _persona_for_subagent(sid, role_lbl)
        color = "#0284c7" if type_name == "browser" else ("#0d9488" if type_name == "research" else "#7c3aed")
        room = "Pos Subagent & QA"
        agents.append({
            "id": f"sub:{sid}",
            "name": persona["name"],
            "fullTitle": f"{persona['name']} · {role_lbl[:18]}",
            "division": f"Subagent ({type_name})",
            "room": room,
            "color": color,
            "gender": persona["gender"],
            "avatar": persona["avatar"],
            "reportsTo": "koordinator",
            "state": sub_state,
            "model": sub_model,
            "thoughtBubble": sub_bubble,
            "tokens": sub_tokens,
            "isSubagent": True,
        })

    stats = {"working": 0, "chatting": 0, "coffee": 0, "rest": 0, "gaming": 0, "walking": 0}
    for ag in agents:
        s = ag["state"]
        stats[s] = stats.get(s, 0) + 1

    return {
        "now": now,
        "conversations": conv_list,
        "selected": {
            "id": target["id"],
            "title": target["title"],
            "isLive": is_live_running,
            "model": target["model"],
            "tokens": target["tokens"],
            "mtime": target["mtime"],
        },
        "agents": agents,
        "interactions": target.get("interactions", []),
        "stats": stats,
    }


def build_replay(selected_conv: str = "auto") -> dict[str, Any]:
    snap = build_snapshot(selected_conv)
    sel = snap.get("selected")
    if not sel:
        return {"frames": [], "title": ""}
    all_convs = list_all_transcripts()
    conv = all_convs.get(sel["id"], {})
    return {
        "id": sel["id"],
        "title": sel["title"],
        "frames": conv.get("replayFrames", []),
    }


class OfficeHandler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, format: str, *args: Any) -> None:
        return

    def _send_json(self, payload: dict[str, Any], status: int = HTTPStatus.OK) -> None:
        raw = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(raw)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(raw)

    def _serve_file(self, file_path: Path) -> None:
        if not file_path.is_file():
            self.send_error(HTTPStatus.NOT_FOUND)
            return
        mime, _ = mimetypes.guess_type(str(file_path))
        if file_path.suffix in (".js", ".mjs"):
            mime = "application/javascript; charset=utf-8"
        elif file_path.suffix == ".css":
            mime = "text/css; charset=utf-8"
        elif file_path.suffix == ".html":
            mime = "text/html; charset=utf-8"
        data = file_path.read_bytes()
        self.send_response(HTTPStatus.OK)
        self.send_header("Content-Type", mime or "application/octet-stream")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self) -> None:
        parsed = urlparse(self.path)
        qs = parse_qs(parsed.query)
        conv = qs.get("conv", ["auto"])[0]

        if parsed.path == "/":
            self._serve_file(STATIC_DIR / "index.html")
            return
        if parsed.path.startswith("/static/"):
            rel = parsed.path[len("/static/"):]
            candidate = (STATIC_DIR / rel).resolve()
            if STATIC_DIR.resolve() in candidate.parents:
                self._serve_file(candidate)
            else:
                self.send_error(HTTPStatus.FORBIDDEN)
            return
        if parsed.path == "/api/state":
            self._send_json(build_snapshot(conv))
            return
        if parsed.path == "/api/replay":
            self._send_json(build_replay(conv))
            return
        if parsed.path == "/api/events":
            self.send_response(HTTPStatus.OK)
            self.send_header("Content-Type", "text/event-stream; charset=utf-8")
            self.send_header("Cache-Control", "no-cache")
            self.send_header("Connection", "keep-alive")
            self.end_headers()

            last_sig = ""
            try:
                while True:
                    snap = build_snapshot(conv)
                    # Compact change-detection signature ignoring floating "now"
                    sig = json.dumps({
                        "sel": snap.get("selected"),
                        "agents": snap.get("agents"),
                        "interactions": snap.get("interactions"),
                    }, sort_keys=True)
                    if sig != last_sig:
                        last_sig = sig
                        msg = f"data: {json.dumps(snap, ensure_ascii=False)}\n\n".encode("utf-8")
                        self.wfile.write(msg)
                        self.wfile.flush()
                    else:
                        self.wfile.write(b": keepalive\n\n")
                        self.wfile.flush()
                    time.sleep(0.9)
            except (BrokenPipeError, ConnectionResetError, OSError):
                return

        self.send_error(HTTPStatus.NOT_FOUND)


def main() -> None:
    parser = argparse.ArgumentParser(description="Antigravity 3D AI Office server")
    parser.add_argument("--host", default="0.0.0.0", help="Bind host (default 0.0.0.0)")
    parser.add_argument("--port", type=int, default=8765, help="Bind port (default 8765)")
    args = parser.parse_args()

    mimetypes.init()
    ThreadingHTTPServer.allow_reuse_address = True
    server = ThreadingHTTPServer((args.host, args.port), OfficeHandler)

    def _stop(_sig: int, _frame: Any) -> None:
        threading.Thread(target=server.shutdown, daemon=True).start()

    signal.signal(signal.SIGINT, _stop)
    signal.signal(signal.SIGTERM, _stop)

    print(f"Antigravity 3D AI Office running at http://127.0.0.1:{args.port} (brain: {BRAIN_DIR})", flush=True)
    server.serve_forever()


if __name__ == "__main__":
    main()
