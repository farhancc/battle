"use client";
import { useState, useEffect, useCallback } from "react";

const C = {
  navy: "#1A3C5E",
  blue: "#2471A3",
  sky: "#D6EAF8",
  green: "#1E8449",
  greenBg: "#E9F7EF",
  amber: "#B7950B",
  amberBg: "#FEF9E7",
  red: "#C0392B",
  redBg: "#FDEDEC",
  gray: "#6c757d",
  light: "#f8f9fa",
  white: "#ffffff",
};
const DARK = "#1C1C1C";

const WEEKS = Array.from({ length: 16 }, (_, i) => {
  const phases = [
    { label: "Phase 1 — Foundations", weeks: [1, 2, 3, 4], color: "#2471A3" },
    {
      label: "Phase 2 — Depth & Project",
      weeks: [5, 6, 7, 8],
      color: "#1E8449",
    },
    {
      label: "Phase 3 — Interview Prep",
      weeks: [9, 10, 11, 12],
      color: "#B7950B",
    },
    { label: "Phase 4 — Campaign", weeks: [13, 14, 15, 16], color: "#C0392B" },
  ];
  const phase = phases.find((p) => p.weeks.includes(i + 1));
  const tasks = {
    1: {
      primary: "JS Depth: event loop, closures, hoisting",
      secondary: "Portfolio project setup + deploy empty app to Vercel",
    },
    2: {
      primary: "JS Depth: Promises, async/await, Promise.all",
      secondary: "DB schema designed, Supabase project created",
    },
    3: {
      primary: "React Depth: rendering model, useMemo, useCallback",
      secondary: "Authentication working end to end",
    },
    4: {
      primary: "React Depth: custom hooks, TanStack Query basics",
      secondary: "Core CRUD feature 1 complete",
    },
    5: {
      primary: "LeetCode: Arrays + Hash Maps — 8 problems",
      secondary: "Core CRUD feature 2 + Redis caching added",
    },
    6: {
      primary: "LeetCode: Two Pointers + Sliding Window — 8 problems",
      secondary: "Dashboard with charts, responsive UI",
    },
    7: {
      primary: "LeetCode: Trees BFS + DFS — 8 problems",
      secondary: "One technically interesting feature complete",
    },
    8: {
      primary: "Backend depth: Node.js, security, middleware",
      secondary: "Comprehensive README written",
    },
    9: {
      primary: "LeetCode: Binary Search + Strings — 8 problems",
      secondary: "Resume rewrite using impact formulas",
    },
    10: {
      primary: "System Design: caching, indexing, load balancing",
      secondary: "LinkedIn optimisation complete",
    },
    11: {
      primary: "LeetCode: Mixed review — timed sessions (25 min each)",
      secondary: "10 LinkedIn referral outreach messages sent",
    },
    12: {
      primary: "Behavioral stories: write and practice all 5",
      secondary: "First Pramp mock interview completed",
    },
    13: {
      primary: "Applications: 8-10 Tier 2 and 3 companies",
      secondary: "LeetCode: 5 new problems + Pramp mock #2",
    },
    14: {
      primary: "Applications: 8-10 Tier 1 companies via referrals",
      secondary: "Research each target company in depth",
    },
    15: {
      primary: "Interviews: execute every round with Section 10 frameworks",
      secondary: "Follow up on applications with no response",
    },
    16: {
      primary: "Negotiate: use Section 11 script, compare offers",
      secondary: "Sign offer at target CTC. Serve notice.",
    },
  };
  return {
    week: i + 1,
    phase: phase.label,
    phaseColor: phase.color,
    ...tasks[i + 1],
  };
});

const LC_PATTERNS = [
  { name: "Hash Map / Set", target: 10 },
  { name: "Two Pointers", target: 8 },
  { name: "Sliding Window", target: 8 },
  { name: "Trees BFS / DFS", target: 10 },
  { name: "Binary Search", target: 6 },
  { name: "String Manipulation", target: 6 },
];

const PROJECT_MILESTONES = [
  "Repo created + deployed to Vercel (live URL exists)",
  "Database schema designed + Supabase connected",
  "Authentication working (register + login + JWT)",
  "Core feature 1 complete (CRUD operational)",
  "Redis caching added + response time measured",
  "Dashboard with charts built",
  "Technically interesting feature added",
  "README complete with screenshots + decision explained",
  "Custom domain configured (yourproject.com)",
  "Project demoed to at least one person",
];

const TOPICS = [
  "JS: Event Loop & Async",
  "JS: Closures & Scope",
  "JS: Prototypes & this",
  "JS: Async Patterns",
  "React: Rendering Model",
  "React: useMemo / useCallback",
  "React: Custom Hooks",
  "React: TanStack Query",
  "Next.js: App Router",
  "Node.js: Streams & Errors",
  "Node.js: Security Middleware",
  "PostgreSQL: Schema Design",
  "PostgreSQL: Joins & Indexes",
  "Redis: Caching Patterns",
  "System Design: Caching",
  "System Design: Load Balancing",
  "System Design: Scaling",
];

const TARGET_COMPANIES = [
  { name: "Razorpay", tier: 1, range: "28-38 LPA" },
  { name: "CRED", tier: 1, range: "30-42 LPA" },
  { name: "Zerodha", tier: 1, range: "25-35 LPA" },
  { name: "Meesho", tier: 1, range: "24-34 LPA" },
  { name: "BrowserStack", tier: 1, range: "26-36 LPA" },
  { name: "Chargebee", tier: 1, range: "22-30 LPA" },
  { name: "Freshworks", tier: 2, range: "20-28 LPA" },
  { name: "Groww", tier: 2, range: "22-32 LPA" },
  { name: "PhonePe", tier: 2, range: "22-32 LPA" },
  { name: "Sprinto", tier: 2, range: "20-28 LPA" },
];

const DEFAULT_STATE = {
  currentWeek: 1,
  weeklyHours: {},
  weekStatus: {},
  lcPatterns: {},
  topics: {},
  projectMilestones: {},
  applications: [],
  notes: {},
};

const STORAGE_KEY = "learning-tracker-v1";

async function loadData() {
  try {
    const res = await window.storage.get(STORAGE_KEY);
    return res ? JSON.parse(res.value) : DEFAULT_STATE;
  } catch {
    return DEFAULT_STATE;
  }
}
async function saveData(data) {
  try {
    await window.storage.set(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.error(e);
  }
}

function ProgressBar({ value, max, color = C.blue, height = 10 }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <div
      style={{
        background: "#e9ecef",
        borderRadius: 999,
        height,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          width: `${pct}%`,
          background: color,
          height: "100%",
          borderRadius: 999,
          transition: "width 0.4s ease",
        }}
      />
    </div>
  );
}

function StatCard({ label, value, sub, color = C.blue, bg = C.sky }) {
  return (
    <div
      style={{
        background: bg,
        border: `1px solid ${color}22`,
        borderRadius: 12,
        padding: "16px 20px",
        flex: 1,
        minWidth: 120,
      }}
    >
      <div style={{ fontSize: 28, fontWeight: 800, color }}>{value}</div>
      <div style={{ fontSize: 13, fontWeight: 700, color, marginTop: 2 }}>
        {label}
      </div>
      {sub && (
        <div style={{ fontSize: 11, color: C.gray, marginTop: 4 }}>{sub}</div>
      )}
    </div>
  );
}

function Tab({ label, active, onClick, badge }) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: "10px 18px",
        border: "none",
        borderRadius: "8px 8px 0 0",
        cursor: "pointer",
        fontWeight: 600,
        fontSize: 13,
        background: active ? C.white : "transparent",
        color: active ? C.navy : C.gray,
        borderBottom: active ? `3px solid ${C.blue}` : "3px solid transparent",
      }}
    >
      {label}
      {badge > 0 && (
        <span
          style={{
            marginLeft: 6,
            background: C.blue,
            color: C.white,
            borderRadius: 999,
            padding: "1px 7px",
            fontSize: 10,
            fontWeight: 700,
          }}
        >
          {badge}
        </span>
      )}
    </button>
  );
}

export default function LearningTracker() {
  const [data, setData] = useState(null);
  const [tab, setTab] = useState("dashboard");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [appForm, setAppForm] = useState({
    company: "",
    date: "",
    tier: "1",
    status: "Applied",
    notes: "",
  });
  const [showAppForm, setShowAppForm] = useState(false);

  useEffect(() => {
    loadData().then(setData);
  }, []);

  useEffect(() => {
    if (!data) return;
    setSaving(true);
    const t = setTimeout(async () => {
      await saveData(data);
      setSaving(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 1500);
    }, 600);
    return () => clearTimeout(t);
  }, [data]);

  const update = useCallback(
    (fn) => setData((prev) => ({ ...prev, ...fn(prev) })),
    [],
  );

  if (!data)
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          height: 300,
          fontFamily: "Arial",
          color: C.gray,
        }}
      >
        Loading...
      </div>
    );

  const totalHours = Object.values(data.weeklyHours).reduce(
    (a, b) => a + (Number(b) || 0),
    0,
  );
  const targetHours = data.currentWeek * 11;
  const lcTotal = Object.values(data.lcPatterns).reduce(
    (a, b) => a + (Number(b) || 0),
    0,
  );
  const lcTarget = LC_PATTERNS.reduce((a, p) => a + p.target, 0);
  const topicsDone = Object.values(data.topics).filter(Boolean).length;
  const milestonesDone = Object.values(data.projectMilestones).filter(
    Boolean,
  ).length;
  const appsTotal = data.applications.length;
  const appsInterview = data.applications.filter((a) =>
    ["Phone Screen", "Technical", "Final Round", "Offer"].includes(a.status),
  ).length;
  const appsOffer = data.applications.filter(
    (a) => a.status === "Offer",
  ).length;
  const weeksCompleted = Object.values(data.weekStatus).filter(
    (s) => s === "done",
  ).length;

  const tabs = [
    { id: "dashboard", label: "Dashboard" },
    { id: "weeks", label: "16-Week Plan", badge: weeksCompleted },
    { id: "leetcode", label: "LeetCode", badge: lcTotal },
    { id: "project", label: "Project", badge: milestonesDone },
    { id: "topics", label: "Topics", badge: topicsDone },
    { id: "applications", label: "Applications", badge: appsTotal },
  ];

  const phaseColors = {
    "Phase 1 — Foundations": "#EBF5FB",
    "Phase 2 — Depth & Project": "#EAFAF1",
    "Phase 3 — Interview Prep": "#FEFBD8",
    "Phase 4 — Campaign": "#FDEDEC",
  };

  return (
    <div
      style={{
        fontFamily: "Arial,sans-serif",
        background: "#F0F4F8",
        minHeight: "100vh",
        paddingBottom: 40,
      }}
    >
      {/* Header */}
      <div
        style={{
          background: `linear-gradient(135deg,${C.navy} 0%,${C.blue} 100%)`,
          padding: "24px 28px 16px",
          color: C.white,
        }}
      >
        <div style={{ maxWidth: 900, margin: "0 auto" }}>
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "flex-start",
              flexWrap: "wrap",
              gap: 12,
            }}
          >
            <div>
              <div style={{ fontSize: 22, fontWeight: 800 }}>
                My Learning Tracker
              </div>
              <div style={{ fontSize: 13, opacity: 0.8, marginTop: 4 }}>
                From Outsourcing to Product Company — 16-Week Plan
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div
                style={{
                  background: "rgba(255,255,255,0.15)",
                  borderRadius: 8,
                  padding: "6px 14px",
                  fontSize: 13,
                }}
              >
                Week <strong>{data.currentWeek}</strong> / 16
              </div>
              <div style={{ fontSize: 12, opacity: 0.7 }}>
                {saving ? (
                  "Saving..."
                ) : saved ? (
                  <span style={{ color: "#a8e6cf" }}>✓ Saved</span>
                ) : (
                  "Auto-save on"
                )}
              </div>
            </div>
          </div>
          <div
            style={{
              marginTop: 14,
              background: "rgba(255,255,255,0.1)",
              borderRadius: 8,
              padding: "10px 14px",
              fontSize: 13,
            }}
          >
            <span style={{ opacity: 0.7 }}>Current focus: </span>
            <strong>{WEEKS[data.currentWeek - 1]?.primary}</strong>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div
        style={{
          background: C.white,
          borderBottom: "1px solid #dee2e6",
          padding: "0 28px",
        }}
      >
        <div
          style={{
            maxWidth: 900,
            margin: "0 auto",
            display: "flex",
            gap: 4,
            overflowX: "auto",
          }}
        >
          {tabs.map((t) => (
            <Tab
              key={t.id}
              label={t.label}
              active={tab === t.id}
              onClick={() => setTab(t.id)}
              badge={t.badge}
            />
          ))}
        </div>
      </div>

      <div style={{ maxWidth: 900, margin: "24px auto", padding: "0 16px" }}>
        {/* DASHBOARD */}
        {tab === "dashboard" && (
          <div>
            <div
              style={{
                background: C.white,
                borderRadius: 12,
                padding: 20,
                marginBottom: 20,
                boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
              }}
            >
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 700,
                  color: C.navy,
                  marginBottom: 10,
                }}
              >
                Set Current Week
              </div>
              <div
                style={{
                  display: "flex",
                  gap: 8,
                  alignItems: "center",
                  flexWrap: "wrap",
                }}
              >
                <input
                  type="range"
                  min={1}
                  max={16}
                  value={data.currentWeek}
                  onChange={(e) =>
                    update((p) => ({ currentWeek: Number(e.target.value) }))
                  }
                  style={{ flex: 1, minWidth: 200, accentColor: C.blue }}
                />
                <span
                  style={{
                    fontWeight: 800,
                    color: C.blue,
                    fontSize: 18,
                    minWidth: 70,
                  }}
                >
                  Week {data.currentWeek}
                </span>
                <span style={{ fontSize: 12, color: C.gray }}>
                  ({WEEKS[data.currentWeek - 1]?.phase})
                </span>
              </div>
            </div>

            <div
              style={{
                display: "flex",
                gap: 12,
                flexWrap: "wrap",
                marginBottom: 20,
              }}
            >
              <StatCard
                label="Hours Logged"
                value={totalHours}
                sub={`Target: ${targetHours} hrs`}
                color={C.blue}
                bg={C.sky}
              />
              <StatCard
                label="LC Problems"
                value={lcTotal}
                sub={`Target: ${lcTarget}`}
                color={C.green}
                bg={C.greenBg}
              />
              <StatCard
                label="Topics Done"
                value={topicsDone}
                sub={`of ${TOPICS.length}`}
                color={C.amber}
                bg={C.amberBg}
              />
              <StatCard
                label="Milestones"
                value={milestonesDone}
                sub={`of ${PROJECT_MILESTONES.length}`}
                color="#8E44AD"
                bg="#F5EEF8"
              />
              <StatCard
                label="Applications"
                value={appsTotal}
                sub={`${appsInterview} interviews · ${appsOffer} offers`}
                color={C.red}
                bg={C.redBg}
              />
            </div>

            <div
              style={{
                background: C.white,
                borderRadius: 12,
                padding: 20,
                marginBottom: 20,
                boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
              }}
            >
              <div
                style={{
                  fontSize: 14,
                  fontWeight: 700,
                  color: C.navy,
                  marginBottom: 16,
                }}
              >
                Overall Progress
              </div>
              {[
                {
                  label: "16-Week Plan",
                  value: weeksCompleted,
                  max: 16,
                  color: C.blue,
                },
                {
                  label: "Study Hours",
                  value: totalHours,
                  max: Math.max(targetHours, 1),
                  color: "#5DADE2",
                },
                {
                  label: "LeetCode",
                  value: lcTotal,
                  max: lcTarget,
                  color: C.green,
                },
                {
                  label: "Topics Studied",
                  value: topicsDone,
                  max: TOPICS.length,
                  color: C.amber,
                },
                {
                  label: "Project",
                  value: milestonesDone,
                  max: PROJECT_MILESTONES.length,
                  color: "#8E44AD",
                },
                {
                  label: "Applications",
                  value: appsTotal,
                  max: 40,
                  color: C.red,
                },
              ].map((r) => (
                <div key={r.label} style={{ marginBottom: 14 }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      marginBottom: 5,
                    }}
                  >
                    <span
                      style={{ fontSize: 13, fontWeight: 600, color: C.navy }}
                    >
                      {r.label}
                    </span>
                    <span style={{ fontSize: 12, color: C.gray }}>
                      {r.value} / {r.max} (
                      {r.max > 0 ? Math.round((r.value / r.max) * 100) : 0}%)
                    </span>
                  </div>
                  <ProgressBar
                    value={r.value}
                    max={r.max}
                    color={r.color}
                    height={12}
                  />
                </div>
              ))}
            </div>

            <div
              style={{
                background: C.white,
                borderRadius: 12,
                padding: 20,
                boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
              }}
            >
              <div
                style={{
                  fontSize: 14,
                  fontWeight: 700,
                  color: C.navy,
                  marginBottom: 12,
                }}
              >
                This Week — Week {data.currentWeek}
              </div>
              <div
                style={{
                  borderLeft: `4px solid ${WEEKS[data.currentWeek - 1]?.phaseColor}`,
                  paddingLeft: 14,
                  marginBottom: 12,
                }}
              >
                <div
                  style={{
                    fontSize: 12,
                    fontWeight: 700,
                    color: WEEKS[data.currentWeek - 1]?.phaseColor,
                    marginBottom: 4,
                  }}
                >
                  {WEEKS[data.currentWeek - 1]?.phase}
                </div>
                <div style={{ fontSize: 13, color: DARK, marginBottom: 6 }}>
                  <strong>Primary:</strong>{" "}
                  {WEEKS[data.currentWeek - 1]?.primary}
                </div>
                <div style={{ fontSize: 13, color: DARK }}>
                  <strong>Secondary:</strong>{" "}
                  {WEEKS[data.currentWeek - 1]?.secondary}
                </div>
              </div>
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                <div style={{ flex: 1, minWidth: 180 }}>
                  <label
                    style={{
                      fontSize: 12,
                      fontWeight: 700,
                      color: C.gray,
                      display: "block",
                      marginBottom: 5,
                    }}
                  >
                    Hours logged this week
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={20}
                    placeholder="0"
                    value={data.weeklyHours[data.currentWeek] || ""}
                    onChange={(e) =>
                      update((p) => ({
                        weeklyHours: {
                          ...p.weeklyHours,
                          [p.currentWeek]: Number(e.target.value),
                        },
                      }))
                    }
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: "1px solid #dee2e6",
                      borderRadius: 8,
                      fontSize: 15,
                      boxSizing: "border-box",
                    }}
                  />
                </div>
                <div style={{ flex: 1, minWidth: 180 }}>
                  <label
                    style={{
                      fontSize: 12,
                      fontWeight: 700,
                      color: C.gray,
                      display: "block",
                      marginBottom: 5,
                    }}
                  >
                    Week status
                  </label>
                  <select
                    value={data.weekStatus[data.currentWeek] || "not-started"}
                    onChange={(e) =>
                      update((p) => ({
                        weekStatus: {
                          ...p.weekStatus,
                          [p.currentWeek]: e.target.value,
                        },
                      }))
                    }
                    style={{
                      width: "100%",
                      padding: "8px 12px",
                      border: "1px solid #dee2e6",
                      borderRadius: 8,
                      fontSize: 13,
                      boxSizing: "border-box",
                    }}
                  >
                    <option value="not-started">Not started</option>
                    <option value="in-progress">In progress</option>
                    <option value="done">Done ✓</option>
                  </select>
                </div>
              </div>
              <div style={{ marginTop: 14 }}>
                <label
                  style={{
                    fontSize: 12,
                    fontWeight: 700,
                    color: C.gray,
                    display: "block",
                    marginBottom: 5,
                  }}
                >
                  Notes for this week
                </label>
                <textarea
                  placeholder="What did you learn? What was hard? What would you do differently?"
                  value={data.notes[data.currentWeek] || ""}
                  onChange={(e) =>
                    update((p) => ({
                      notes: { ...p.notes, [p.currentWeek]: e.target.value },
                    }))
                  }
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    border: "1px solid #dee2e6",
                    borderRadius: 8,
                    fontSize: 13,
                    minHeight: 80,
                    resize: "vertical",
                    boxSizing: "border-box",
                    fontFamily: "Arial",
                  }}
                />
              </div>
            </div>
          </div>
        )}

        {/* 16-WEEK PLAN */}
        {tab === "weeks" && (
          <div>
            <div style={{ fontSize: 13, color: C.gray, marginBottom: 16 }}>
              Log hours and mark each week as done as you complete it.
            </div>
            {[
              "Phase 1 — Foundations",
              "Phase 2 — Depth & Project",
              "Phase 3 — Interview Prep",
              "Phase 4 — Campaign",
            ].map((phase) => (
              <div key={phase} style={{ marginBottom: 24 }}>
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 800,
                    color: WEEKS.find((w) => w.phase === phase)?.phaseColor,
                    marginBottom: 10,
                    textTransform: "uppercase",
                    letterSpacing: 0.5,
                  }}
                >
                  {phase}
                </div>
                <div
                  style={{ display: "flex", flexDirection: "column", gap: 8 }}
                >
                  {WEEKS.filter((w) => w.phase === phase).map((w) => {
                    const status = data.weekStatus[w.week] || "not-started";
                    const hours = data.weeklyHours[w.week] || 0;
                    const isCurrent = w.week === data.currentWeek;
                    const sc = {
                      done: C.green,
                      "in-progress": C.amber,
                      "not-started": "#dee2e6",
                    };
                    return (
                      <div
                        key={w.week}
                        style={{
                          background: C.white,
                          borderRadius: 10,
                          padding: "14px 16px",
                          border: `2px solid ${isCurrent ? C.blue : sc[status]}`,
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            flexWrap: "wrap",
                            gap: 8,
                          }}
                        >
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: 10,
                            }}
                          >
                            <div
                              style={{
                                width: 36,
                                height: 36,
                                borderRadius: "50%",
                                background: sc[status],
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontWeight: 800,
                                fontSize: 14,
                                color:
                                  status === "not-started" ? C.gray : C.white,
                                flexShrink: 0,
                              }}
                            >
                              {status === "done" ? "✓" : w.week}
                            </div>
                            <div>
                              <div
                                style={{
                                  fontSize: 12,
                                  fontWeight: 700,
                                  color: C.navy,
                                }}
                              >
                                Week {w.week}{" "}
                                {isCurrent && (
                                  <span
                                    style={{
                                      background: C.blue,
                                      color: C.white,
                                      borderRadius: 99,
                                      padding: "1px 8px",
                                      fontSize: 10,
                                      marginLeft: 6,
                                    }}
                                  >
                                    Current
                                  </span>
                                )}
                              </div>
                              <div
                                style={{
                                  fontSize: 12,
                                  color: DARK,
                                  marginTop: 2,
                                }}
                              >
                                {w.primary}
                              </div>
                            </div>
                          </div>
                          <div
                            style={{
                              display: "flex",
                              gap: 8,
                              alignItems: "center",
                            }}
                          >
                            <input
                              type="number"
                              min={0}
                              max={20}
                              placeholder="hrs"
                              value={hours || ""}
                              onChange={(e) =>
                                update((p) => ({
                                  weeklyHours: {
                                    ...p.weeklyHours,
                                    [w.week]: Number(e.target.value),
                                  },
                                }))
                              }
                              style={{
                                width: 60,
                                padding: "5px 8px",
                                border: "1px solid #dee2e6",
                                borderRadius: 6,
                                fontSize: 13,
                                textAlign: "center",
                              }}
                            />
                            <select
                              value={status}
                              onChange={(e) =>
                                update((p) => ({
                                  weekStatus: {
                                    ...p.weekStatus,
                                    [w.week]: e.target.value,
                                  },
                                }))
                              }
                              style={{
                                padding: "5px 8px",
                                border: "1px solid #dee2e6",
                                borderRadius: 6,
                                fontSize: 12,
                              }}
                            >
                              <option value="not-started">Not started</option>
                              <option value="in-progress">In progress</option>
                              <option value="done">Done ✓</option>
                            </select>
                          </div>
                        </div>
                        {status !== "not-started" && (
                          <div
                            style={{
                              marginTop: 10,
                              fontSize: 12,
                              color: C.gray,
                              paddingLeft: 46,
                            }}
                          >
                            <span style={{ color: C.navy }}>Secondary: </span>
                            {w.secondary}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* LEETCODE */}
        {tab === "leetcode" && (
          <div>
            <div
              style={{
                background: C.white,
                borderRadius: 12,
                padding: 20,
                marginBottom: 20,
                boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 16,
                }}
              >
                <div style={{ fontSize: 14, fontWeight: 700, color: C.navy }}>
                  Problems by Pattern
                </div>
                <div style={{ fontSize: 22, fontWeight: 800, color: C.green }}>
                  {lcTotal}{" "}
                  <span
                    style={{ fontSize: 13, color: C.gray, fontWeight: 400 }}
                  >
                    / {lcTarget}
                  </span>
                </div>
              </div>
              <ProgressBar
                value={lcTotal}
                max={lcTarget}
                color={C.green}
                height={14}
              />
              <div style={{ fontSize: 12, color: C.gray, marginTop: 6 }}>
                {lcTarget - lcTotal} problems remaining
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {LC_PATTERNS.map((p) => {
                const done = Number(data.lcPatterns[p.name]) || 0;
                return (
                  <div
                    key={p.name}
                    style={{
                      background: C.white,
                      borderRadius: 10,
                      padding: "16px 18px",
                      boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: 8,
                      }}
                    >
                      <div
                        style={{ fontWeight: 700, fontSize: 14, color: C.navy }}
                      >
                        {p.name}
                      </div>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 10,
                        }}
                      >
                        <span style={{ fontSize: 12, color: C.gray }}>
                          {done}/{p.target}
                        </span>
                        <div style={{ display: "flex", gap: 4 }}>
                          <button
                            onClick={() =>
                              update((pr) => ({
                                lcPatterns: {
                                  ...pr.lcPatterns,
                                  [p.name]: Math.max(
                                    0,
                                    (Number(pr.lcPatterns[p.name]) || 0) - 1,
                                  ),
                                },
                              }))
                            }
                            style={{
                              width: 28,
                              height: 28,
                              border: "1px solid #dee2e6",
                              borderRadius: 6,
                              cursor: "pointer",
                              fontWeight: 700,
                              background: C.white,
                              fontSize: 16,
                            }}
                          >
                            −
                          </button>
                          <input
                            type="number"
                            min={0}
                            value={done}
                            onChange={(e) =>
                              update((pr) => ({
                                lcPatterns: {
                                  ...pr.lcPatterns,
                                  [p.name]: Math.max(0, Number(e.target.value)),
                                },
                              }))
                            }
                            style={{
                              width: 50,
                              padding: "4px 6px",
                              border: "1px solid #dee2e6",
                              borderRadius: 6,
                              textAlign: "center",
                              fontSize: 14,
                            }}
                          />
                          <button
                            onClick={() =>
                              update((pr) => ({
                                lcPatterns: {
                                  ...pr.lcPatterns,
                                  [p.name]:
                                    (Number(pr.lcPatterns[p.name]) || 0) + 1,
                                },
                              }))
                            }
                            style={{
                              width: 28,
                              height: 28,
                              border: "none",
                              borderRadius: 6,
                              cursor: "pointer",
                              fontWeight: 700,
                              background: done >= p.target ? C.green : C.blue,
                              color: C.white,
                              fontSize: 16,
                            }}
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                    <ProgressBar
                      value={done}
                      max={p.target}
                      color={done >= p.target ? C.green : C.blue}
                      height={8}
                    />
                    {done >= p.target && (
                      <div
                        style={{
                          fontSize: 11,
                          color: C.green,
                          marginTop: 5,
                          fontWeight: 700,
                        }}
                      >
                        ✓ Pattern complete!
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* PROJECT */}
        {tab === "project" && (
          <div>
            <div
              style={{
                background: C.white,
                borderRadius: 12,
                padding: 20,
                marginBottom: 20,
                boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 12,
                }}
              >
                <div style={{ fontSize: 14, fontWeight: 700, color: C.navy }}>
                  Portfolio Project Milestones
                </div>
                <div
                  style={{ fontSize: 20, fontWeight: 800, color: "#8E44AD" }}
                >
                  {milestonesDone}/{PROJECT_MILESTONES.length}
                </div>
              </div>
              <ProgressBar
                value={milestonesDone}
                max={PROJECT_MILESTONES.length}
                color="#8E44AD"
                height={12}
              />
              {milestonesDone === PROJECT_MILESTONES.length && (
                <div
                  style={{
                    marginTop: 12,
                    background: C.greenBg,
                    borderRadius: 8,
                    padding: "10px 14px",
                    fontSize: 13,
                    color: C.green,
                    fontWeight: 700,
                  }}
                >
                  🎉 All milestones complete! Your project is interview-ready.
                </div>
              )}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {PROJECT_MILESTONES.map((m, i) => {
                const done = data.projectMilestones[i];
                return (
                  <div
                    key={i}
                    onClick={() =>
                      update((p) => ({
                        projectMilestones: {
                          ...p.projectMilestones,
                          [i]: !p.projectMilestones[i],
                        },
                      }))
                    }
                    style={{
                      background: C.white,
                      borderRadius: 10,
                      padding: "14px 16px",
                      display: "flex",
                      alignItems: "center",
                      gap: 14,
                      cursor: "pointer",
                      border: `2px solid ${done ? "#8E44AD" : "#dee2e6"}`,
                    }}
                  >
                    <div
                      style={{
                        width: 26,
                        height: 26,
                        borderRadius: "50%",
                        background: done ? "#8E44AD" : "#dee2e6",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      {done && (
                        <span
                          style={{
                            color: C.white,
                            fontSize: 13,
                            fontWeight: 700,
                          }}
                        >
                          ✓
                        </span>
                      )}
                    </div>
                    <div
                      style={{
                        fontSize: 13,
                        color: done ? C.navy : C.gray,
                        fontWeight: done ? 600 : 400,
                      }}
                    >
                      {i + 1}. {m}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TOPICS */}
        {tab === "topics" && (
          <div>
            <div
              style={{
                background: C.white,
                borderRadius: 12,
                padding: 20,
                marginBottom: 20,
                boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 10,
                }}
              >
                <div style={{ fontSize: 14, fontWeight: 700, color: C.navy }}>
                  Topics Studied
                </div>
                <div style={{ fontSize: 20, fontWeight: 800, color: C.amber }}>
                  {topicsDone}/{TOPICS.length}
                </div>
              </div>
              <ProgressBar
                value={topicsDone}
                max={TOPICS.length}
                color={C.amber}
                height={12}
              />
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))",
                gap: 10,
              }}
            >
              {TOPICS.map((t) => {
                const done = data.topics[t];
                return (
                  <div
                    key={t}
                    onClick={() =>
                      update((p) => ({
                        topics: { ...p.topics, [t]: !p.topics[t] },
                      }))
                    }
                    style={{
                      background: C.white,
                      borderRadius: 10,
                      padding: "12px 14px",
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      cursor: "pointer",
                      border: `2px solid ${done ? C.amber : "#dee2e6"}`,
                    }}
                  >
                    <div
                      style={{
                        width: 22,
                        height: 22,
                        borderRadius: 6,
                        background: done ? C.amber : "#dee2e6",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                      }}
                    >
                      {done && (
                        <span
                          style={{
                            color: C.white,
                            fontSize: 11,
                            fontWeight: 800,
                          }}
                        >
                          ✓
                        </span>
                      )}
                    </div>
                    <span
                      style={{
                        fontSize: 13,
                        color: done ? C.navy : C.gray,
                        fontWeight: done ? 600 : 400,
                      }}
                    >
                      {t}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* APPLICATIONS */}
        {tab === "applications" && (
          <div>
            <div
              style={{
                display: "flex",
                gap: 12,
                flexWrap: "wrap",
                marginBottom: 20,
              }}
            >
              <StatCard
                label="Applied"
                value={appsTotal}
                color={C.blue}
                bg={C.sky}
              />
              <StatCard
                label="Interviews"
                value={appsInterview}
                color={C.amber}
                bg={C.amberBg}
              />
              <StatCard
                label="Offers"
                value={appsOffer}
                color={C.green}
                bg={C.greenBg}
              />
              <StatCard
                label="Tier 1 Apps"
                value={data.applications.filter((a) => a.tier === "1").length}
                color="#8E44AD"
                bg="#F5EEF8"
              />
            </div>

            <div
              style={{
                background: C.white,
                borderRadius: 12,
                padding: 20,
                marginBottom: 20,
                boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
              }}
            >
              <div
                style={{
                  fontSize: 14,
                  fontWeight: 700,
                  color: C.navy,
                  marginBottom: 12,
                }}
              >
                Target Companies
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {TARGET_COMPANIES.map((co) => {
                  const applied = data.applications.some(
                    (a) => a.company === co.name,
                  );
                  const hasOffer = data.applications.some(
                    (a) => a.company === co.name && a.status === "Offer",
                  );
                  return (
                    <div
                      key={co.name}
                      style={{
                        border: `2px solid ${hasOffer ? C.green : applied ? C.blue : "#dee2e6"}`,
                        borderRadius: 8,
                        padding: "6px 12px",
                        fontSize: 12,
                        fontWeight: 600,
                        color: hasOffer ? C.green : applied ? C.blue : C.gray,
                        background: hasOffer
                          ? C.greenBg
                          : applied
                            ? C.sky
                            : C.white,
                      }}
                    >
                      {co.name} {hasOffer && "🎉"}
                      {applied && !hasOffer && "✓"}
                      <div
                        style={{ fontSize: 10, fontWeight: 400, color: C.gray }}
                      >
                        T{co.tier} · {co.range}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div
              style={{
                background: C.white,
                borderRadius: 12,
                padding: 20,
                marginBottom: 20,
                boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: showAppForm ? 16 : 0,
                }}
              >
                <div style={{ fontSize: 14, fontWeight: 700, color: C.navy }}>
                  Log Application
                </div>
                <button
                  onClick={() => setShowAppForm((s) => !s)}
                  style={{
                    background: C.blue,
                    color: C.white,
                    border: "none",
                    borderRadius: 8,
                    padding: "8px 16px",
                    cursor: "pointer",
                    fontSize: 13,
                    fontWeight: 700,
                  }}
                >
                  {showAppForm ? "Cancel" : "+ Add Application"}
                </button>
              </div>
              {showAppForm && (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: 12,
                  }}
                >
                  {[
                    {
                      label: "Company Name",
                      key: "company",
                      type: "text",
                      placeholder: "e.g. Razorpay",
                    },
                    {
                      label: "Date Applied",
                      key: "date",
                      type: "date",
                      placeholder: "",
                    },
                  ].map((f) => (
                    <div key={f.key}>
                      <label
                        style={{
                          fontSize: 12,
                          fontWeight: 700,
                          color: C.gray,
                          display: "block",
                          marginBottom: 5,
                        }}
                      >
                        {f.label}
                      </label>
                      <input
                        type={f.type}
                        placeholder={f.placeholder}
                        value={appForm[f.key]}
                        onChange={(e) =>
                          setAppForm((p) => ({ ...p, [f.key]: e.target.value }))
                        }
                        style={{
                          width: "100%",
                          padding: "8px 12px",
                          border: "1px solid #dee2e6",
                          borderRadius: 8,
                          fontSize: 13,
                          boxSizing: "border-box",
                        }}
                      />
                    </div>
                  ))}
                  {[
                    {
                      label: "Tier",
                      key: "tier",
                      options: [
                        ["1", "Tier 1"],
                        ["2", "Tier 2"],
                        ["3", "Tier 3"],
                      ],
                    },
                    {
                      label: "Status",
                      key: "status",
                      options: [
                        ["Applied", "Applied"],
                        ["Phone Screen", "Phone Screen"],
                        ["Technical", "Technical Round"],
                        ["Final Round", "Final Round"],
                        ["Offer", "Offer 🎉"],
                        ["Rejected", "Rejected"],
                        ["Withdrawn", "Withdrawn"],
                      ],
                    },
                  ].map((f) => (
                    <div key={f.key}>
                      <label
                        style={{
                          fontSize: 12,
                          fontWeight: 700,
                          color: C.gray,
                          display: "block",
                          marginBottom: 5,
                        }}
                      >
                        {f.label}
                      </label>
                      <select
                        value={appForm[f.key]}
                        onChange={(e) =>
                          setAppForm((p) => ({ ...p, [f.key]: e.target.value }))
                        }
                        style={{
                          width: "100%",
                          padding: "8px 12px",
                          border: "1px solid #dee2e6",
                          borderRadius: 8,
                          fontSize: 13,
                          boxSizing: "border-box",
                        }}
                      >
                        {f.options.map(([v, l]) => (
                          <option key={v} value={v}>
                            {l}
                          </option>
                        ))}
                      </select>
                    </div>
                  ))}
                  <div style={{ gridColumn: "1 / -1" }}>
                    <label
                      style={{
                        fontSize: 12,
                        fontWeight: 700,
                        color: C.gray,
                        display: "block",
                        marginBottom: 5,
                      }}
                    >
                      Notes
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. OA completed, waiting for technical screen"
                      value={appForm.notes}
                      onChange={(e) =>
                        setAppForm((p) => ({ ...p, notes: e.target.value }))
                      }
                      style={{
                        width: "100%",
                        padding: "8px 12px",
                        border: "1px solid #dee2e6",
                        borderRadius: 8,
                        fontSize: 13,
                        boxSizing: "border-box",
                      }}
                    />
                  </div>
                  <div style={{ gridColumn: "1 / -1" }}>
                    <button
                      onClick={() => {
                        if (!appForm.company) return;
                        update((p) => ({
                          applications: [
                            ...p.applications,
                            { ...appForm, id: Date.now() },
                          ],
                        }));
                        setAppForm({
                          company: "",
                          date: "",
                          tier: "1",
                          status: "Applied",
                          notes: "",
                        });
                        setShowAppForm(false);
                      }}
                      style={{
                        background: C.green,
                        color: C.white,
                        border: "none",
                        borderRadius: 8,
                        padding: "10px 24px",
                        cursor: "pointer",
                        fontSize: 14,
                        fontWeight: 700,
                      }}
                    >
                      Save Application
                    </button>
                  </div>
                </div>
              )}
            </div>

            {data.applications.length > 0 && (
              <div
                style={{
                  background: C.white,
                  borderRadius: 12,
                  padding: 20,
                  boxShadow: "0 1px 4px rgba(0,0,0,0.06)",
                }}
              >
                <div
                  style={{
                    fontSize: 14,
                    fontWeight: 700,
                    color: C.navy,
                    marginBottom: 14,
                  }}
                >
                  All Applications ({data.applications.length})
                </div>
                <div
                  style={{ display: "flex", flexDirection: "column", gap: 8 }}
                >
                  {[...data.applications].reverse().map((app) => {
                    const sc = {
                      Applied: "#6c757d",
                      "Phone Screen": C.blue,
                      Technical: C.amber,
                      "Final Round": "#8E44AD",
                      Offer: C.green,
                      Rejected: C.red,
                      Withdrawn: "#adb5bd",
                    };
                    return (
                      <div
                        key={app.id}
                        style={{
                          border: "1px solid #dee2e6",
                          borderRadius: 10,
                          padding: "12px 14px",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "flex-start",
                          gap: 10,
                          flexWrap: "wrap",
                        }}
                      >
                        <div style={{ flex: 1 }}>
                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              gap: 8,
                              flexWrap: "wrap",
                            }}
                          >
                            <span
                              style={{
                                fontWeight: 700,
                                color: C.navy,
                                fontSize: 14,
                              }}
                            >
                              {app.company}
                            </span>
                            <span
                              style={{
                                background: `${sc[app.status]}22`,
                                color: sc[app.status],
                                borderRadius: 99,
                                padding: "2px 10px",
                                fontSize: 11,
                                fontWeight: 700,
                              }}
                            >
                              {app.status}
                            </span>
                            <span style={{ fontSize: 11, color: C.gray }}>
                              Tier {app.tier}
                            </span>
                            {app.date && (
                              <span style={{ fontSize: 11, color: C.gray }}>
                                {app.date}
                              </span>
                            )}
                          </div>
                          {app.notes && (
                            <div
                              style={{
                                fontSize: 12,
                                color: C.gray,
                                marginTop: 5,
                              }}
                            >
                              {app.notes}
                            </div>
                          )}
                        </div>
                        <div style={{ display: "flex", gap: 6 }}>
                          <select
                            value={app.status}
                            onChange={(e) =>
                              update((p) => ({
                                applications: p.applications.map((a) =>
                                  a.id === app.id
                                    ? { ...a, status: e.target.value }
                                    : a,
                                ),
                              }))
                            }
                            style={{
                              padding: "4px 8px",
                              border: "1px solid #dee2e6",
                              borderRadius: 6,
                              fontSize: 11,
                            }}
                          >
                            {[
                              "Applied",
                              "Phone Screen",
                              "Technical",
                              "Final Round",
                              "Offer",
                              "Rejected",
                              "Withdrawn",
                            ].map((s) => (
                              <option key={s}>{s}</option>
                            ))}
                          </select>
                          <button
                            onClick={() =>
                              update((p: { applications: any[] }) => ({
                                applications: p.applications.filter(
                                  (a) => a.id !== app.id,
                                ),
                              }))
                            }
                            style={{
                              background: "none",
                              border: "1px solid #dee2e6",
                              borderRadius: 6,
                              padding: "4px 8px",
                              cursor: "pointer",
                              color: C.red,
                              fontSize: 12,
                            }}
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      <div style={{ maxWidth: 900, margin: "0 auto", padding: "0 16px" }}>
        <div
          style={{
            fontSize: 12,
            color: C.gray,
            textAlign: "center",
            marginTop: 8,
          }}
        >
          Data saves automatically between sessions. Download the spreadsheet
          for an offline backup.
        </div>
      </div>
    </div>
  );
}
