import React, { useState, useEffect, useRef } from "react";
import {
  LineChart, Line, AreaChart, Area, PieChart, Pie, Cell, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart,
  Radar, PolarGrid, PolarAngleAxis,
} from "recharts";
import {
  LayoutGrid, GraduationCap, Users, School, Building2, Landmark, Wrench,
  Factory, Sparkles, FileText, Shield, Settings, ChevronRight, ArrowUpRight,
  TrendingUp, Award, Target, MapPin, Clock, DollarSign, CheckCircle2,
  AlertTriangle, Zap, BookOpen, Send, Download, Calendar, BadgeCheck,
  ArrowLeft, Circle, Search, Bell, Bot, FileBarChart, Presentation,
  ScrollText, Layers, ChevronDown, Flame, Compass, X,
} from "lucide-react";

/* ─────────────────────────── design tokens ─────────────────────────── */

const T = {
  ink: "#151329",
  slate: "#5A5670",
  faint: "#8B87A0",
  line: "#EAE8F2",
  bg: "#F7F6FB",
  card: "#FFFFFF",
  violet: "#6D28D9",
  violetSoft: "#F1EBFD",
  violetMid: "#8B5CF6",
  indigo: "#4338CA",
  gold: "#B45309",
  goldSoft: "#FEF3E2",
  green: "#15803D",
  greenDeep: "#14532D",
  greenSoft: "#EAF6EE",
  yellow: "#CA8A04",
  yellowSoft: "#FEF9E7",
  orange: "#EA580C",
  orangeSoft: "#FEF0E6",
  red: "#DC2626",
  redSoft: "#FDEBEB",
  sky: "#0369A1",
};

const FONT = `
@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600;9..144,700&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&family=DM+Mono:wght@400;500&display=swap');
* { box-sizing: border-box; }
body { margin: 0; }
.wy-root { font-family: 'DM Sans', -apple-system, sans-serif; color: ${T.ink}; -webkit-font-smoothing: antialiased; }
.display { font-family: 'Fraunces', serif; }
.mono { font-family: 'DM Mono', monospace; }
.card { background: ${T.card}; border: 1px solid ${T.line}; border-radius: 20px; }
.clickable { cursor: pointer; transition: transform .18s ease, box-shadow .18s ease, border-color .18s ease; }
.clickable:hover { transform: translateY(-2px); box-shadow: 0 12px 32px -12px rgba(60,40,140,.18); border-color: #D8D2EE; }
.navitem { transition: background .15s ease, color .15s ease; border-radius: 10px; }
.navitem:hover { background: rgba(109,40,217,.06); }
.fadein { animation: fadein .5s ease both; }
@keyframes fadein { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
.ringdraw { transition: stroke-dashoffset 1.2s cubic-bezier(.22,1,.36,1); }
.rise { animation: rise .6s cubic-bezier(.22,1,.36,1) both; }
@keyframes rise { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
.pulse { animation: pulse 2.4s ease-in-out infinite; }
@keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: .55; } }
.county { transition: filter .15s ease, opacity .15s ease; cursor: pointer; }
.county:hover { filter: brightness(1.08) saturate(1.15); }
@media (prefers-reduced-motion: reduce) { .fadein,.rise,.pulse,.ringdraw { animation: none; transition: none; } }
::-webkit-scrollbar { width: 10px; height: 10px; }
::-webkit-scrollbar-thumb { background: #DDD9EC; border-radius: 8px; border: 3px solid ${T.bg}; }
::-webkit-scrollbar-track { background: transparent; }
`;

/* ─────────────────────────── demo data ─────────────────────────── */

const trend12 = (base, vol = 3, drift = 0.9) =>
  Array.from({ length: 12 }, (_, i) => ({
    m: ["Aug", "Sep", "Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul"][i],
    v: Math.round(base + i * drift + Math.sin(i * 1.7) * vol),
  }));

const bandFor = (s) =>
  s >= 82 ? { label: "Excellent", color: T.greenDeep, soft: "#DDF0E2" } :
  s >= 76 ? { label: "Good", color: "#3F9C5C", soft: T.greenSoft } :
  s >= 70 ? { label: "Moderate", color: T.yellow, soft: T.yellowSoft } :
  s >= 63 ? { label: "Needs attention", color: T.orange, soft: T.orangeSoft } :
            { label: "Critical", color: T.red, soft: T.redSoft };

/* 23 Wyoming counties on a geographic tile grid (col,row) */
const COUNTIES = [
  { n: "Park", s: 79, c: 0, r: 0, w: 1.4, students: 2870, educators: 244, schools: 16, growth: 6 },
  { n: "Big Horn", s: 72, c: 1.4, r: 0, students: 1490, educators: 138, schools: 10, growth: 5 },
  { n: "Sheridan", s: 84, c: 2.4, r: 0, students: 3980, educators: 322, schools: 18, growth: 9 },
  { n: "Campbell", s: 76, c: 3.4, r: 0, students: 5210, educators: 401, schools: 22, growth: 7 },
  { n: "Crook", s: 74, c: 4.4, r: 0, students: 1080, educators: 96, schools: 8, growth: 4 },
  { n: "Teton", s: 87, c: 0, r: 1, students: 2410, educators: 218, schools: 11, growth: 11 },
  { n: "Hot Springs", s: 69, c: 1.4, r: 1, w: 0.7, students: 620, educators: 61, schools: 4, growth: 3 },
  { n: "Washakie", s: 71, c: 2.1, r: 1, w: 0.7, students: 1130, educators: 104, schools: 6, growth: 5 },
  { n: "Johnson", s: 77, c: 2.8, r: 1, w: 0.6, students: 1010, educators: 92, schools: 6, growth: 6 },
  { n: "Weston", s: 66, c: 3.4, r: 1, students: 940, educators: 88, schools: 6, growth: 2 },
  { n: "Niobrara", s: 61, c: 4.4, r: 1, students: 410, educators: 44, schools: 3, growth: 1 },
  { n: "Sublette", s: 75, c: 0, r: 2, students: 1240, educators: 112, schools: 7, growth: 6 },
  { n: "Fremont", s: 68, c: 1, r: 2, w: 1.4, students: 6120, educators: 486, schools: 28, growth: 4 },
  { n: "Natrona", s: 74, c: 2.4, r: 2, students: 11840, educators: 878, schools: 34, growth: 8 },
  { n: "Converse", s: 73, c: 3.4, r: 2, students: 2260, educators: 189, schools: 10, growth: 5 },
  { n: "Platte", s: 70, c: 4.4, r: 2, w: 0.7, students: 1310, educators: 118, schools: 7, growth: 4 },
  { n: "Lincoln", s: 78, c: 0, r: 3, students: 2980, educators: 246, schools: 13, growth: 7 },
  { n: "Sweetwater", s: 78, c: 1, r: 3, w: 1.4, students: 6870, educators: 512, schools: 24, growth: 6 },
  { n: "Carbon", s: 72, c: 2.4, r: 3, students: 2140, educators: 186, schools: 12, growth: 5 },
  { n: "Albany", s: 83, c: 3.4, r: 3, students: 3890, educators: 301, schools: 14, growth: 10 },
  { n: "Goshen", s: 71, c: 4.4, r: 3, w: 0.7, students: 1720, educators: 148, schools: 8, growth: 4 },
  { n: "Uinta", s: 75, c: 0, r: 4, students: 3480, educators: 274, schools: 12, growth: 6 },
  { n: "Laramie", s: 81, c: 3.4, r: 4, w: 1.7, students: 14980, educators: 1042, schools: 41, growth: 9 },
];

const DISTRICTS = [
  { n: "Laramie County School District #1", county: "Laramie", s: 81, growth: 9, edu: 83, cert: 74, risk: "Low", action: "Scale prompt-engineering electives to all high schools" },
  { n: "Natrona County School District", county: "Natrona", s: 74, growth: 8, edu: 76, cert: 61, risk: "Moderate", action: "Certify remaining 190 educators in AI Literacy L1" },
  { n: "Sweetwater County School District #1", county: "Sweetwater", s: 78, growth: 6, edu: 79, cert: 68, risk: "Low", action: "Launch CTE AI-in-Energy pathway with Western Wyoming CC" },
  { n: "Albany County School District #1", county: "Albany", s: 83, growth: 10, edu: 86, cert: 79, risk: "Low", action: "Pilot UW dual-enrollment AI certification" },
  { n: "Sheridan County School District #2", county: "Sheridan", s: 79, growth: 9, edu: 81, cert: 71, risk: "Low", action: "Expand educator PD to elementary grades" },
  { n: "Campbell County School District #1", county: "Campbell", s: 76, growth: 7, edu: 74, cert: 63, risk: "Moderate", action: "Close AI-tool adoption gap in grades 6–8" },
  { n: "Teton County School District #1", county: "Teton", s: 87, growth: 11, edu: 89, cert: 84, risk: "Low", action: "Document model program for statewide replication" },
  { n: "Fremont County School District #25", county: "Fremont", s: 68, growth: 4, edu: 65, cert: 44, risk: "High", action: "Priority: full educator certification sprint (see Action Center)" },
  { n: "Carbon County School District #1", county: "Carbon", s: 72, growth: 5, edu: 73, cert: 57, risk: "Moderate", action: "Adopt district AI use policy and parent communication kit" },
];

const COLLEGES = [
  { n: "Laramie County Community College", s: 86, students: 5300, certs: 1280, city: "Cheyenne" },
  { n: "Casper College", s: 84, students: 4700, certs: 1020, city: "Casper" },
  { n: "Central Wyoming College", s: 78, students: 1900, certs: 412, city: "Riverton" },
  { n: "Northwest College", s: 82, students: 1500, certs: 365, city: "Powell" },
  { n: "Sheridan College", s: 80, students: 2100, certs: 498, city: "Sheridan" },
  { n: "Gillette College", s: 77, students: 1300, certs: 295, city: "Gillette" },
  { n: "Western Wyoming Community College", s: 79, students: 2400, certs: 540, city: "Rock Springs" },
  { n: "Eastern Wyoming College", s: 74, students: 1200, certs: 211, city: "Torrington" },
];

const UW_COLLEGES = [
  { n: "Engineering & Physical Sciences", s: 91, depts: ["Computer Science 94", "Electrical Engineering 92", "Mechanical Engineering 89", "Civil Engineering 87"] },
  { n: "Business", s: 88, depts: ["Analytics & Info Mgmt 93", "Finance 88", "Management & Marketing 86", "Accounting 84"] },
  { n: "Education", s: 85, depts: ["Learning Design & Technology 90", "Curriculum & Instruction 85", "Educational Leadership 82"] },
  { n: "Agriculture & Natural Resources", s: 83, depts: ["Precision Agriculture 89", "Ag Economics 84", "Ecosystem Science 79"] },
  { n: "Health Sciences", s: 80, depts: ["Nursing Informatics 84", "Pharmacy 81", "Kinesiology 76"] },
  { n: "Arts & Sciences", s: 77, depts: ["Statistics & Data Science 88", "Communication 78", "English 71", "History 69"] },
];

const INDUSTRIES = [
  { n: "Cybersecurity", s: 88, demand: "1,240 openings by 2028", gap: "Threat-analysis automation talent", certs: ["AI for Security Operations", "Applied Prompt Engineering"], comp: ["AI-assisted threat detection", "Model risk evaluation", "Automation judgment"] },
  { n: "Agriculture", s: 83, demand: "980 openings by 2028", gap: "Precision-ag data specialists", certs: ["AI in Precision Agriculture", "AI Data Literacy"], comp: ["Sensor data interpretation", "Yield-model evaluation", "Field automation oversight"] },
  { n: "Business", s: 82, demand: "3,400 openings by 2028", gap: "AI-fluent operations analysts", certs: ["AI Essentials for Business", "Workflow Automation"], comp: ["Process automation", "AI-assisted analysis", "Vendor evaluation"] },
  { n: "Healthcare", s: 81, demand: "2,150 openings by 2028", gap: "Clinical AI oversight roles", certs: ["AI in Healthcare Operations", "AI Ethics & Compliance"], comp: ["Documentation automation", "Decision-support judgment", "Patient-data ethics"] },
  { n: "Education", s: 79, demand: "1,600 openings by 2028", gap: "AI-certified instructional staff", certs: ["AI Literacy Level 1–2", "AI for Instruction"], comp: ["AI-assisted lesson design", "Academic-integrity policy", "Tool evaluation"] },
  { n: "Manufacturing", s: 78, demand: "1,150 openings by 2028", gap: "Quality + predictive-maintenance techs", certs: ["Advanced AI for Manufacturing", "Safety Monitoring with AI"], comp: ["Alert triage — AI alerts, humans decide", "Quality-control review", "Process optimization"] },
  { n: "Energy", s: 74, demand: "1,890 openings by 2028", gap: "Grid & extraction AI operations", certs: ["AI in Energy Operations", "Industrial Data Literacy"], comp: ["Predictive-maintenance review", "Load-forecast evaluation", "Compliance documentation"] },
  { n: "Government", s: 71, demand: "740 openings by 2028", gap: "Public-sector AI policy capacity", certs: ["Responsible AI for Public Service", "AI Records & Privacy"], comp: ["Policy drafting", "Procurement evaluation", "Constituent-data stewardship"] },
];

const RECS = [
  {
    id: "fremont", icon: "🚨", title: "Increase AI Readiness in Fremont County",
    priority: "High", impact: "+12%", students: 2184, schools: 6, teachers: 184,
    days: 90, confidence: 94, status: "Not started", progress: 0,
    summary: "Student AI readiness in Fremont County is 9 points below the Wyoming average.",
    why: [
      "Student AI readiness is 9 points below the Wyoming average.",
      "Educator AI confidence is significantly below benchmark.",
      "AI certification completion rates are among the lowest in the state.",
      "Prompt-engineering proficiency is weak across grades 10–12.",
      "First-generation college students demonstrate lower AI confidence than peers.",
      "AI tool adoption among educators is below the statewide average.",
    ],
  },
  {
    id: "energy", icon: "⚡", title: "Close the Energy-Sector AI Talent Gap",
    priority: "High", impact: "+9%", students: 3120, schools: 12, teachers: 96,
    days: 120, confidence: 91, status: "Not started", progress: 0,
    summary: "Energy readiness (74) trails projected demand — 1,890 AI-adjacent openings by 2028.",
    why: [
      "Energy industry readiness is the second-lowest of tracked sectors.",
      "CTE AI-in-Energy pathway enrollment covers only 18% of projected demand.",
      "Sweetwater and Campbell counties show the largest certification shortfalls.",
      "Employers report predictive-maintenance judgment as the top missing skill.",
    ],
  },
  {
    id: "educators", icon: "🎓", title: "Certify 900 Remaining K-12 Educators Statewide",
    priority: "Medium", impact: "+6%", students: 18400, schools: 88, teachers: 902,
    days: 75, confidence: 89, status: "In progress", progress: 34,
    summary: "76% of educators hold AI Literacy L1; closing the last 24% lifts every downstream metric.",
    why: [
      "Educator readiness is the strongest single predictor of student growth in platform data.",
      "902 educators across 48 districts have not completed AI Literacy Level 1.",
      "Districts above 90% educator certification show 2.3× student readiness growth.",
    ],
  },
  {
    id: "firstgen", icon: "🧭", title: "Boost AI Confidence for First-Generation Students",
    priority: "Medium", impact: "+7%", students: 4870, schools: 31, teachers: 240,
    days: 60, confidence: 87, status: "Not started", progress: 0,
    summary: "First-gen students trail peers by 11 points on AI confidence despite equal skill scores.",
    why: [
      "Confidence gap of 11 points persists across all grade bands.",
      "Skill assessments show no significant gap — this is a confidence problem, not ability.",
      "TRIO-aligned mentoring cohorts closed 70% of the gap in pilot sites.",
    ],
  },
  {
    id: "policy", icon: "📋", title: "Adopt Model AI Policy in 14 Remaining Districts",
    priority: "Low", impact: "+3%", students: 9200, schools: 42, teachers: 610,
    days: 30, confidence: 96, status: "In progress", progress: 62,
    summary: "Districts without a formal AI use policy show 40% lower educator tool adoption.",
    why: [
      "14 of 48 districts have no board-adopted AI policy.",
      "Policy adoption correlates with a 40% increase in sanctioned educator tool use.",
      "The state model policy has been adopted unmodified by 22 districts.",
    ],
  },
];

const REC_ACTIONS = {
  fremont: [
    { t: "Certify all educators in AI Literacy Level 1", owner: "District Professional Development Coordinator", timeline: "6 weeks", lift: "+8%", cost: "$0 (grant-funded)", metric: "90% completion", btn: "Assign training", icon: GraduationCap },
    { t: "Launch student AI literacy bootcamp", owner: "Grades 9–12 · 542 students", timeline: "2 weeks", lift: "+11%", cost: "$4,200", metric: "80% attendance", btn: "Launch program", icon: Zap },
    { t: "Host prompt-engineering workshop", owner: "Teachers · 90 minutes · slides, facilitator guide, exercises", timeline: "1 session", lift: "+3%", cost: "$0", metric: "120 attendees", btn: "Schedule workshop", icon: Presentation },
    { t: "Update district AI policy", owner: "Technology Director", timeline: "30 days", lift: "+2%", cost: "$0", metric: "Board adoption", btn: "Generate draft policy", icon: ScrollText },
    { t: "Parent AI information night", owner: "Families · est. 300 attendees", timeline: "3 weeks", lift: "+1%", cost: "$800", metric: "250 sign-ins", btn: "Generate presentation", icon: Users },
  ],
  default: [
    { t: "Assign targeted certification cohort", owner: "Program Coordinator", timeline: "6 weeks", lift: "+5%", cost: "$0 (grant-funded)", metric: "85% completion", btn: "Assign training", icon: GraduationCap },
    { t: "Schedule leadership implementation briefing", owner: "Superintendent / President", timeline: "1 week", lift: "—", cost: "$0", metric: "Plan approved", btn: "Schedule briefing", icon: Presentation },
    { t: "Deploy progress monitoring dashboard", owner: "Data Coordinator", timeline: "2 weeks", lift: "—", cost: "$0", metric: "Weekly review cadence", btn: "Enable monitoring", icon: Target },
  ],
};

const DRILL = [
  { level: "State", value: "Wyoming", metric: "73 statewide" },
  { level: "County", value: "Fremont County", metric: "68 · 9 pts below average" },
  { level: "District", value: "Fremont County SD #25", metric: "68 · high risk" },
  { level: "School", value: "Riverton High School", metric: "64 · 1,140 students" },
  { level: "Grade level", value: "Grade 11", metric: "61 · weakest band" },
  { level: "Department", value: "English Department", metric: "58 · lowest adoption" },
  { level: "Teacher", value: "Mrs. Sarah Smith", metric: "AI readiness 62" },
  { level: "Student group", value: "43 students below benchmark", metric: "avg 54" },
];

const EMMA = {
  name: "Emma Johnson", role: "Community College Student", org: "Central Wyoming College",
  score: 76, strengths: ["Prompt Engineering", "Research", "AI Ethics"],
  needs: ["Critical Thinking", "Data Analysis", "Career Applications"],
  radar: [
    { k: "Prompting", v: 88 }, { k: "Research", v: 84 }, { k: "Ethics", v: 82 },
    { k: "Critical thinking", v: 61 }, { k: "Data analysis", v: 58 }, { k: "Career apps", v: 63 },
  ],
  timeline: [
    { m: "Sep", v: 52 }, { m: "Oct", v: 58 }, { m: "Nov", v: 61 }, { m: "Dec", v: 63 },
    { m: "Jan", v: 66 }, { m: "Feb", v: 69 }, { m: "Mar", v: 71 }, { m: "Apr", v: 74 }, { m: "May", v: 76 },
  ],
  certs: ["AI Literacy Level 1", "AI Literacy Level 2", "Applied Prompt Engineering"],
  badges: ["Ethics Champion", "Research Pro", "First Cohort", "Growth +24"],
  history: [
    { d: "May 12", t: "Completed Applied Prompt Engineering certification", type: "cert" },
    { d: "Apr 28", t: "Scored 91% on AI Ethics capstone simulation", type: "assess" },
    { d: "Apr 03", t: "Started Data Analysis with AI pathway", type: "course" },
    { d: "Mar 15", t: "Completed AI Literacy Level 2", type: "cert" },
    { d: "Feb 02", t: "Joined healthcare-track cohort at Central Wyoming College", type: "course" },
  ],
};

const TOOLS = [
  { n: "ChatGPT", pct: 84 }, { n: "Microsoft Copilot", pct: 71 }, { n: "Claude", pct: 63 },
  { n: "NotebookLM", pct: 44 }, { n: "Gemini", pct: 41 }, { n: "Canva Magic Studio", pct: 38 },
];

const REPORTS = [
  { n: "Executive Briefing", d: "Two-page readiness summary for the Governor's office", icon: FileText },
  { n: "Legislative Report", d: "Appropriations-ready outcomes by county and program", icon: Landmark },
  { n: "School Board Report", d: "District performance, growth, and planned actions", icon: School },
  { n: "District Report", d: "Full district drill-down with school-level detail", icon: Building2 },
  { n: "Institution Report", d: "College and university readiness with department detail", icon: GraduationCap },
  { n: "Grant Progress Report", d: "Deliverables, spend-down, and outcome evidence", icon: BadgeCheck },
  { n: "AI Readiness Growth Report", d: "Longitudinal growth across all cohorts", icon: TrendingUp },
  { n: "Federal Compliance Report", d: "Perkins V and WIOA aligned outcome reporting", icon: Shield },
  { n: "Presentation Deck", d: "Board-ready slides generated from live data", icon: Presentation },
];

const STATE_TREND = trend12(62, 2, 1.05);
const CERT_TREND = trend12(640, 60, 96).map((d) => ({ ...d, v: d.v * 1.4 | 0 }));
const DONUT = [
  { name: "Workforce ready", value: 67, color: T.violet },
  { name: "Approaching", value: 21, color: T.violetMid },
  { name: "Developing", value: 12, color: "#DDD3F6" },
];

/* ─────────────────────────── primitives ─────────────────────────── */

const Pill = ({ children, color = T.violet, soft = T.violetSoft }) => (
  <span className="mono" style={{ background: soft, color, fontSize: 11, fontWeight: 500, padding: "3px 10px", borderRadius: 999, whiteSpace: "nowrap", letterSpacing: ".02em" }}>{children}</span>
);

const Delta = ({ v, suffix = "" }) => (
  <span className="mono" style={{ color: v >= 0 ? T.green : T.red, fontSize: 12, fontWeight: 500, display: "inline-flex", alignItems: "center", gap: 3 }}>
    <TrendingUp size={12} style={{ transform: v < 0 ? "scaleY(-1)" : "none" }} />
    {v >= 0 ? "+" : ""}{v}{suffix}
  </span>
);

const Ring = ({ score, size = 190, stroke = 13, label = "AI Readiness" }) => {
  const [off, setOff] = useState(1);
  const r = (size - stroke) / 2, C2 = 2 * Math.PI * r;
  useEffect(() => { const t = setTimeout(() => setOff(1 - score / 100), 120); return () => clearTimeout(t); }, [score]);
  return (
    <div style={{ position: "relative", width: size, height: size }}>
      <svg width={size} height={size}>
        <defs>
          <linearGradient id="ringgrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={T.violetMid} /><stop offset="100%" stopColor={T.indigo} />
          </linearGradient>
        </defs>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={T.violetSoft} strokeWidth={stroke} />
        <circle className="ringdraw" cx={size/2} cy={size/2} r={r} fill="none" stroke="url(#ringgrad)" strokeWidth={stroke}
          strokeLinecap="round" strokeDasharray={C2} strokeDashoffset={C2 * off} transform={`rotate(-90 ${size/2} ${size/2})`} />
      </svg>
      <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
        <div className="display" style={{ fontSize: size * 0.26, fontWeight: 600, lineHeight: 1 }}>{score}</div>
        <div style={{ fontSize: 11, color: T.faint, marginTop: 4, textTransform: "uppercase", letterSpacing: ".12em" }}>{label}</div>
      </div>
    </div>
  );
};

const Spark = ({ data, color = T.violet, h = 34 }) => (
  <ResponsiveContainer width="100%" height={h}>
    <AreaChart data={data} margin={{ top: 2, bottom: 0, left: 0, right: 0 }}>
      <defs><linearGradient id={"sg" + color.slice(1)} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor={color} stopOpacity={0.25} /><stop offset="100%" stopColor={color} stopOpacity={0} />
      </linearGradient></defs>
      <Area type="monotone" dataKey="v" stroke={color} strokeWidth={2} fill={"url(#sg" + color.slice(1) + ")"} dot={false} isAnimationActive={false} />
    </AreaChart>
  </ResponsiveContainer>
);

const ChartTip = ({ active, payload, label }) => !active || !payload?.length ? null : (
  <div style={{ background: "rgba(21,19,41,.92)", color: "#fff", borderRadius: 12, padding: "8px 12px", fontSize: 12, backdropFilter: "blur(8px)" }}>
    <div style={{ opacity: .65, marginBottom: 2 }}>{label}</div>
    {payload.map((p, i) => <div key={i} className="mono" style={{ fontWeight: 500 }}>{p.value.toLocaleString()}</div>)}
  </div>
);

const Kpi = ({ label, value, delta, spark, color = T.violet, onClick, i = 0 }) => (
  <div className="card clickable rise" onClick={onClick} style={{ padding: "18px 20px 12px", animationDelay: `${i * 50}ms`, minWidth: 0 }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
      <div style={{ fontSize: 12.5, color: T.slate, fontWeight: 500 }}>{label}</div>
      <ArrowUpRight size={14} color={T.faint} />
    </div>
    <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginTop: 6 }}>
      <div className="display" style={{ fontSize: 30, fontWeight: 600, lineHeight: 1 }}>{value}</div>
      {delta !== undefined && <Delta v={delta} suffix="%" />}
    </div>
    <div style={{ marginTop: 8, marginLeft: -4, marginRight: -4 }}>{spark && <Spark data={spark} color={color} />}</div>
  </div>
);

const Section = ({ title, sub, right, children, style }) => (
  <div className="fadein" style={{ marginBottom: 28, ...style }}>
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 14, gap: 12, flexWrap: "wrap" }}>
      <div>
        <div className="display" style={{ fontSize: 19, fontWeight: 600 }}>{title}</div>
        {sub && <div style={{ fontSize: 13, color: T.slate, marginTop: 3 }}>{sub}</div>}
      </div>
      {right}
    </div>
    {children}
  </div>
);

const Btn = ({ children, primary, small, onClick, icon: Ic }) => (
  <button onClick={onClick} className="clickable" style={{
    display: "inline-flex", alignItems: "center", gap: 7, border: primary ? "none" : `1px solid ${T.line}`,
    background: primary ? `linear-gradient(135deg, ${T.violet}, ${T.indigo})` : "#fff",
    color: primary ? "#fff" : T.ink, fontFamily: "'DM Sans', sans-serif", fontWeight: 600,
    fontSize: small ? 12.5 : 13.5, padding: small ? "7px 14px" : "10px 18px", borderRadius: 12,
    boxShadow: primary ? "0 6px 18px -6px rgba(88,42,205,.45)" : "none",
  }}>{Ic && <Ic size={small ? 13 : 15} />}{children}</button>
);

const Crumbs = ({ trail, go }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12.5, color: T.faint, marginBottom: 18, flexWrap: "wrap" }}>
    {trail.map((t, i) => (
      <React.Fragment key={i}>
        {i > 0 && <ChevronRight size={13} />}
        <span onClick={t.to ? () => go(t.to) : undefined}
          style={{ cursor: t.to ? "pointer" : "default", color: i === trail.length - 1 ? T.ink : T.faint, fontWeight: i === trail.length - 1 ? 600 : 400 }}>
          {t.label}
        </span>
      </React.Fragment>
    ))}
  </div>
);

/* ─────────────────────────── Wyoming tile map ─────────────────────────── */

const WyMap = ({ go }) => {
  const [hover, setHover] = useState(null);
  const U = 104, GAP = 7, H = 84;
  return (
    <div style={{ position: "relative" }}>
      <svg viewBox={`0 0 ${5.4 * U + 20} ${5 * (H + GAP) + 10}`} style={{ width: "100%", display: "block" }}>
        {COUNTIES.map((c) => {
          const b = bandFor(c.s);
          const x = 8 + c.c * U, y = 6 + c.r * (H + GAP), w = (c.w || 1) * U - GAP;
          return (
            <g key={c.n} className="county" onMouseEnter={() => setHover(c)} onMouseLeave={() => setHover(null)} onClick={() => go({ p: "county", county: c.n })}>
              <rect x={x} y={y} width={w} height={H} rx={14} fill={b.color} opacity={hover && hover.n !== c.n ? 0.45 : 0.92} />
              <text x={x + 12} y={y + 24} fill="#fff" fontSize={12} fontWeight={600} fontFamily="'DM Sans',sans-serif">{c.n}</text>
              <text x={x + 12} y={y + 52} fill="#fff" fontSize={24} fontWeight={600} fontFamily="'Fraunces',serif">{c.s}</text>
            </g>
          );
        })}
      </svg>
      {hover && (
        <div className="card fadein" style={{ position: "absolute", top: 10, right: 10, width: 250, padding: 16, boxShadow: "0 18px 40px -14px rgba(40,25,100,.28)", zIndex: 5, pointerEvents: "none" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontWeight: 700, fontSize: 14 }}>{hover.n} County</div>
            <Pill color={bandFor(hover.s).color} soft={bandFor(hover.s).soft}>{bandFor(hover.s).label}</Pill>
          </div>
          <div className="display" style={{ fontSize: 34, fontWeight: 600, margin: "6px 0 2px" }}>{hover.s}</div>
          <div style={{ fontSize: 11.5, color: T.faint, marginBottom: 10 }}>County AI readiness · <Delta v={hover.growth} suffix=" pts" /></div>
          {[["Students", hover.students.toLocaleString()], ["Educators", hover.educators.toLocaleString()], ["Schools", hover.schools]].map(([k, v]) => (
            <div key={k} style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, padding: "4px 0", borderTop: `1px solid ${T.line}` }}>
              <span style={{ color: T.slate }}>{k}</span><span className="mono" style={{ fontWeight: 500 }}>{v}</span>
            </div>
          ))}
          <div style={{ fontSize: 11.5, color: T.violet, fontWeight: 600, marginTop: 8 }}>Click to open county dashboard →</div>
        </div>
      )}
      <div style={{ display: "flex", gap: 14, marginTop: 12, flexWrap: "wrap" }}>
        {[["Excellent", T.greenDeep], ["Good", "#3F9C5C"], ["Moderate", T.yellow], ["Needs attention", T.orange], ["Critical", T.red]].map(([l, c]) => (
          <span key={l} style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 11.5, color: T.slate }}>
            <span style={{ width: 10, height: 10, borderRadius: 3, background: c, display: "inline-block" }} />{l}
          </span>
        ))}
      </div>
    </div>
  );
};

/* ─────────────────────────── score bar ─────────────────────────── */

const ScoreBar = ({ v, color }) => (
  <div style={{ height: 6, borderRadius: 999, background: T.line, overflow: "hidden", width: "100%" }}>
    <div style={{ width: `${v}%`, height: "100%", borderRadius: 999, background: color || `linear-gradient(90deg, ${T.violetMid}, ${T.violet})`, transition: "width .8s cubic-bezier(.22,1,.36,1)" }} />
  </div>
);

/* ─────────────────────────── pages: overview ─────────────────────────── */

const Overview = ({ go }) => (
  <>
    <div className="card rise" style={{ padding: 28, marginBottom: 24, background: `linear-gradient(120deg, #FFFFFF 55%, ${T.violetSoft})`, display: "flex", gap: 32, alignItems: "center", flexWrap: "wrap" }}>
      <Ring score={73} />
      <div style={{ flex: 1, minWidth: 260 }}>
        <Pill>Statewide assessment · Spring 2026</Pill>
        <div className="display" style={{ fontSize: 30, fontWeight: 600, margin: "10px 0 4px" }}>Wyoming AI Readiness</div>
        <div style={{ fontSize: 14, color: T.slate, maxWidth: 520, lineHeight: 1.55 }}>
          Composite readiness across 41,286 students, 3,814 educators, and 369 institutions.
          Wyoming has gained <b style={{ color: T.green }}>+8 points</b> since the previous assessment — the fastest
          semester-over-semester growth on record.
        </div>
        <div style={{ display: "flex", gap: 10, marginTop: 16, flexWrap: "wrap" }}>
          <Btn primary icon={Sparkles} onClick={() => go({ p: "actions" })}>Open AI Action Center</Btn>
          <Btn icon={FileText} onClick={() => go({ p: "reports" })}>Generate executive briefing</Btn>
        </div>
      </div>
      <div style={{ minWidth: 220, flex: "0 0 260px" }}>
        <div style={{ fontSize: 12, color: T.faint, marginBottom: 6 }}>Statewide trend · 12 months</div>
        <ResponsiveContainer width="100%" height={110}>
          <AreaChart data={STATE_TREND}>
            <defs><linearGradient id="hero" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={T.violet} stopOpacity={.3} /><stop offset="100%" stopColor={T.violet} stopOpacity={0} />
            </linearGradient></defs>
            <XAxis dataKey="m" tick={{ fontSize: 10, fill: T.faint }} axisLine={false} tickLine={false} interval={2} />
            <Tooltip content={<ChartTip />} />
            <Area type="monotone" dataKey="v" stroke={T.violet} strokeWidth={2.5} fill="url(#hero)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>

    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 14, marginBottom: 28 }}>
      <Kpi i={0} label="Students assessed" value="41,286" delta={12} spark={trend12(60, 4, 1.4)} onClick={() => go({ p: "students" })} />
      <Kpi i={1} label="Educators" value="3,814" delta={6} spark={trend12(50, 3, 1)} color={T.indigo} onClick={() => go({ p: "educators" })} />
      <Kpi i={2} label="Schools" value="312" delta={2} spark={trend12(40, 1, .4)} color={T.sky} onClick={() => go({ p: "districts" })} />
      <Kpi i={3} label="Districts participating" value="48" delta={4} spark={trend12(44, 1, .3)} color={T.sky} onClick={() => go({ p: "districts" })} />
      <Kpi i={4} label="Community colleges" value="8" spark={trend12(30, 1, .2)} color={T.gold} onClick={() => go({ p: "colleges" })} />
      <Kpi i={5} label="Universities" value="1" spark={trend12(30, 0, .1)} color={T.gold} onClick={() => go({ p: "university" })} />
      <Kpi i={6} label="Industry certifications earned" value="12,846" delta={31} spark={CERT_TREND} onClick={() => go({ p: "workforce" })} />
      <Kpi i={7} label="AI literacy growth" value="+19%" delta={19} spark={trend12(45, 3, 1.6)} color={T.green} onClick={() => go({ p: "students" })} />
      <Kpi i={8} label="Avg educator readiness" value="74%" delta={7} spark={trend12(58, 2, 1.2)} color={T.indigo} onClick={() => go({ p: "educators" })} />
      <Kpi i={9} label="Students workforce ready" value="67%" delta={9} spark={trend12(50, 2, 1.3)} onClick={() => go({ p: "workforce" })} />
      <Kpi i={10} label="District participation" value="96%" delta={4} spark={trend12(80, 1, .8)} color={T.green} onClick={() => go({ p: "districts" })} />
    </div>

    <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.7fr) minmax(0, 1fr)", gap: 20, marginBottom: 28 }}>
      <Section title="County readiness map" sub="Hover for detail · click any county to drill in" style={{ marginBottom: 0 }}>
        <div className="card" style={{ padding: 20 }}><WyMap go={go} /></div>
      </Section>
      <Section title="Workforce readiness mix" sub="Share of assessed students" style={{ marginBottom: 0 }}>
        <div className="card" style={{ padding: 20 }}>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={DONUT} innerRadius={62} outerRadius={88} paddingAngle={3} dataKey="value" strokeWidth={0}>
                {DONUT.map((d, i) => <Cell key={i} fill={d.color} />)}
              </Pie>
              <Tooltip content={<ChartTip />} />
            </PieChart>
          </ResponsiveContainer>
          {DONUT.map((d) => (
            <div key={d.name} style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, padding: "6px 2px", borderTop: `1px solid ${T.line}` }}>
              <span style={{ display: "flex", alignItems: "center", gap: 8, color: T.slate }}>
                <span style={{ width: 9, height: 9, borderRadius: 3, background: d.color }} />{d.name}
              </span>
              <span className="mono" style={{ fontWeight: 500 }}>{d.value}%</span>
            </div>
          ))}
          <div style={{ marginTop: 14 }}>
            <div style={{ fontSize: 12, color: T.faint, marginBottom: 6 }}>Certifications earned · monthly</div>
            <ResponsiveContainer width="100%" height={90}>
              <BarChart data={CERT_TREND}><Tooltip content={<ChartTip />} />
                <Bar dataKey="v" fill={T.violetMid} radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </Section>
    </div>

    <Section title="Top opportunities" sub="Generated by the recommendation engine — deterministic, explainable, rule-versioned"
      right={<Btn small icon={Sparkles} onClick={() => go({ p: "actions" })}>View all recommendations</Btn>}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 14 }}>
        {RECS.slice(0, 3).map((r, i) => <RecCard key={r.id} r={r} i={i} go={go} />)}
      </div>
    </Section>
  </>
);

/* ─────────────────────────── recommendation card ─────────────────────────── */

const RecCard = ({ r, i, go }) => {
  const pc = r.priority === "High" ? T.red : r.priority === "Medium" ? T.orange : T.slate;
  const ps = r.priority === "High" ? T.redSoft : r.priority === "Medium" ? T.orangeSoft : "#F1F0F6";
  return (
    <div className="card clickable rise" onClick={() => go({ p: "rec", rec: r.id })} style={{ padding: 20, animationDelay: `${i * 60}ms`, display: "flex", flexDirection: "column", gap: 12 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
        <div style={{ fontSize: 22 }}>{r.icon}</div>
        <div style={{ display: "flex", gap: 6 }}>
          <Pill color={pc} soft={ps}>{r.priority} priority</Pill>
          <Pill color={T.green} soft={T.greenSoft}>{r.impact} impact</Pill>
        </div>
      </div>
      <div style={{ fontWeight: 700, fontSize: 15.5, lineHeight: 1.35 }}>{r.title}</div>
      <div style={{ fontSize: 12.5, color: T.slate, lineHeight: 1.5 }}>{r.summary}</div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, fontSize: 11.5 }}>
        {[["Students", r.students.toLocaleString()], ["Schools", r.schools], ["Teachers", r.teachers],
          ["Timeline", r.days + " days"], ["Confidence", r.confidence + "%"], ["Status", r.status]].map(([k, v]) => (
          <div key={k}><div style={{ color: T.faint }}>{k}</div><div className="mono" style={{ fontWeight: 500, marginTop: 1 }}>{v}</div></div>
        ))}
      </div>
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: T.faint, marginBottom: 5 }}>
          <span>Progress</span><span className="mono">{r.progress}%</span>
        </div>
        <ScoreBar v={Math.max(r.progress, 2)} />
      </div>
      <div style={{ fontSize: 12.5, color: T.violet, fontWeight: 600, display: "flex", alignItems: "center", gap: 4 }}>
        Open action plan <ChevronRight size={14} />
      </div>
    </div>
  );
};

/* ─────────────────────────── county page ─────────────────────────── */

const CountyPage = ({ county, go }) => {
  const c = COUNTIES.find((x) => x.n === county) || COUNTIES[12];
  const b = bandFor(c.s);
  const dists = DISTRICTS.filter((d) => d.county === c.n);
  return (
    <>
      <Crumbs go={go} trail={[{ label: "Overview", to: { p: "overview" } }, { label: "Counties" }, { label: c.n + " County" }]} />
      <div className="card rise" style={{ padding: 26, marginBottom: 22, display: "flex", gap: 30, alignItems: "center", flexWrap: "wrap" }}>
        <Ring score={c.s} size={150} label="County readiness" />
        <div style={{ flex: 1, minWidth: 240 }}>
          <Pill color={b.color} soft={b.soft}>{b.label}</Pill>
          <div className="display" style={{ fontSize: 26, fontWeight: 600, margin: "8px 0 4px" }}>{c.n} County</div>
          <div style={{ fontSize: 13.5, color: T.slate }}>
            {c.students.toLocaleString()} students · {c.educators} educators · {c.schools} schools · <Delta v={c.growth} suffix=" pts this year" />
          </div>
          {c.n === "Fremont" && (
            <div className="clickable" onClick={() => go({ p: "rec", rec: "fremont" })} style={{ marginTop: 14, background: T.redSoft, border: `1px solid #F5C9C9`, borderRadius: 14, padding: "12px 16px", display: "flex", gap: 10, alignItems: "center", cursor: "pointer" }}>
              <AlertTriangle size={18} color={T.red} />
              <div style={{ fontSize: 13 }}><b>Active high-priority recommendation:</b> Increase AI readiness in Fremont County — projected +12% impact. <span style={{ color: T.violet, fontWeight: 600 }}>Open plan →</span></div>
            </div>
          )}
        </div>
        <div style={{ flex: "0 0 240px", minWidth: 200 }}>
          <div style={{ fontSize: 12, color: T.faint, marginBottom: 6 }}>Readiness trend</div>
          <Spark data={trend12(c.s - 9, 2, .85)} h={80} />
        </div>
      </div>
      <Section title="Districts in this county" sub={dists.length ? "Click a district to drill in" : "District-level demo data focuses on the nine largest districts"}>
        {dists.length ? (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 14 }}>
            {dists.map((d, i) => <DistrictCard key={d.n} d={d} i={i} go={go} />)}
          </div>
        ) : (
          <div className="card" style={{ padding: 22, fontSize: 13.5, color: T.slate }}>
            {c.n} County districts report through the statewide roll-up. <span style={{ color: T.violet, fontWeight: 600, cursor: "pointer" }} onClick={() => go({ p: "districts" })}>Browse all districts →</span>
          </div>
        )}
      </Section>
      <Section title="Recommended next steps">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 14 }}>
          {(c.s < 72 ? RECS.slice(0, 3) : RECS.slice(2, 5)).map((r, i) => <RecCard key={r.id} r={r} i={i} go={go} />)}
        </div>
      </Section>
    </>
  );
};

/* ─────────────────────────── districts ─────────────────────────── */

const DistrictCard = ({ d, i, go }) => {
  const b = bandFor(d.s);
  const riskC = d.risk === "High" ? T.red : d.risk === "Moderate" ? T.orange : T.green;
  const riskS = d.risk === "High" ? T.redSoft : d.risk === "Moderate" ? T.orangeSoft : T.greenSoft;
  return (
    <div className="card clickable rise" style={{ padding: 20, animationDelay: `${i * 45}ms` }} onClick={() => go({ p: "district", district: d.n })}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 10, alignItems: "flex-start" }}>
        <div style={{ fontWeight: 700, fontSize: 14.5, lineHeight: 1.35 }}>{d.n}</div>
        <div className="display" style={{ fontSize: 30, fontWeight: 600, color: b.color }}>{d.s}</div>
      </div>
      <div style={{ display: "flex", gap: 6, margin: "8px 0 14px" }}>
        <Pill color={b.color} soft={b.soft}>{b.label}</Pill>
        <Pill color={riskC} soft={riskS}>{d.risk} risk</Pill>
      </div>
      {[["Student growth", d.growth, "+" + d.growth + " pts"], ["Educator readiness", d.edu, d.edu + "%"], ["Certification completion", d.cert, d.cert + "%"]].map(([k, v, lab]) => (
        <div key={k} style={{ marginBottom: 9 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11.5, marginBottom: 4 }}>
            <span style={{ color: T.slate }}>{k}</span><span className="mono" style={{ fontWeight: 500 }}>{lab}</span>
          </div>
          <ScoreBar v={Math.min(v * (k === "Student growth" ? 8 : 1), 100)} />
        </div>
      ))}
      <div style={{ fontSize: 12, color: T.slate, background: T.bg, borderRadius: 10, padding: "9px 12px", marginTop: 4, lineHeight: 1.45 }}>
        <b style={{ color: T.violet }}>Recommended:</b> {d.action}
      </div>
    </div>
  );
};

const Districts = ({ go }) => (
  <>
    <Crumbs go={go} trail={[{ label: "Overview", to: { p: "overview" } }, { label: "Districts" }]} />
    <Section title="School districts" sub="48 districts participating · 96% of Wyoming enrollment · click any district for the full dashboard">
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(330px, 1fr))", gap: 14 }}>
        {DISTRICTS.map((d, i) => <DistrictCard key={d.n} d={d} i={i} go={go} />)}
      </div>
    </Section>
  </>
);

const DistrictPage = ({ district, go }) => {
  const d = DISTRICTS.find((x) => x.n === district) || DISTRICTS[0];
  const b = bandFor(d.s);
  return (
    <>
      <Crumbs go={go} trail={[{ label: "Overview", to: { p: "overview" } }, { label: "Districts", to: { p: "districts" } }, { label: d.n }]} />
      <div className="card rise" style={{ padding: 26, marginBottom: 22, display: "flex", gap: 30, alignItems: "center", flexWrap: "wrap" }}>
        <Ring score={d.s} size={150} label="District readiness" />
        <div style={{ flex: 1, minWidth: 260 }}>
          <div style={{ display: "flex", gap: 6 }}><Pill color={b.color} soft={b.soft}>{b.label}</Pill><Pill>{d.county} County</Pill></div>
          <div className="display" style={{ fontSize: 24, fontWeight: 600, margin: "8px 0 4px" }}>{d.n}</div>
          <div style={{ fontSize: 13.5, color: T.slate, lineHeight: 1.5 }}>
            Educator readiness {d.edu}% · certification completion {d.cert}% · <Delta v={d.growth} suffix=" pts student growth" />
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 14, flexWrap: "wrap" }}>
            <Btn primary small icon={Sparkles} onClick={() => go({ p: "rec", rec: d.risk === "High" ? "fremont" : "educators" })}>View recommended plan</Btn>
            <Btn small icon={FileText} onClick={() => go({ p: "reports" })}>School board report</Btn>
          </div>
        </div>
        <div style={{ flex: "0 0 280px", minWidth: 220 }}>
          <div style={{ fontSize: 12, color: T.faint, marginBottom: 6 }}>Readiness by grade band</div>
          <ResponsiveContainer width="100%" height={130}>
            <BarChart data={[{ m: "K-5", v: d.s - 4 }, { m: "6-8", v: d.s - 7 }, { m: "9-10", v: d.s + 1 }, { m: "11-12", v: d.s + 5 }]}>
              <XAxis dataKey="m" tick={{ fontSize: 11, fill: T.faint }} axisLine={false} tickLine={false} />
              <Tooltip content={<ChartTip />} />
              <Bar dataKey="v" fill={T.violetMid} radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 14 }}>
        {(d.risk === "High" ? RECS.slice(0, 3) : RECS.slice(1, 4)).map((r, i) => <RecCard key={r.id} r={r} i={i} go={go} />)}
      </div>
    </>
  );
};

/* ─────────────────────────── colleges & university ─────────────────────────── */

const Colleges = ({ go }) => (
  <>
    <Crumbs go={go} trail={[{ label: "Overview", to: { p: "overview" } }, { label: "Community Colleges" }]} />
    <Section title="Community colleges" sub="All eight Wyoming community colleges · click for institution drill-down">
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 14 }}>
        {COLLEGES.map((c, i) => {
          const b = bandFor(c.s);
          return (
            <div key={c.n} className="card clickable rise" style={{ padding: 20, animationDelay: `${i * 45}ms` }} onClick={() => go({ p: "college", college: c.n })}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: 14.5, lineHeight: 1.35 }}>{c.n}</div>
                  <div style={{ fontSize: 12, color: T.faint, marginTop: 3, display: "flex", alignItems: "center", gap: 4 }}><MapPin size={11} />{c.city}</div>
                </div>
                <div className="display" style={{ fontSize: 30, fontWeight: 600, color: b.color }}>{c.s}</div>
              </div>
              <div style={{ margin: "12px 0" }}><ScoreBar v={c.s} /></div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5 }}>
                <span style={{ color: T.slate }}>Students</span><span className="mono" style={{ fontWeight: 500 }}>{c.students.toLocaleString()}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, marginTop: 5 }}>
                <span style={{ color: T.slate }}>AI certifications</span><span className="mono" style={{ fontWeight: 500 }}>{c.certs.toLocaleString()}</span>
              </div>
            </div>
          );
        })}
      </div>
    </Section>
  </>
);

const CollegePage = ({ college, go }) => {
  const c = COLLEGES.find((x) => x.n === college) || COLLEGES[0];
  const programs = [
    { n: "Healthcare & Nursing", s: c.s + 3 }, { n: "Business & Entrepreneurship", s: c.s + 1 },
    { n: "Energy & Industrial Tech", s: c.s - 2 }, { n: "Information Technology", s: c.s + 5 },
    { n: "Agriculture", s: c.s - 1 }, { n: "General Studies / Transfer", s: c.s - 6 },
  ];
  return (
    <>
      <Crumbs go={go} trail={[{ label: "Overview", to: { p: "overview" } }, { label: "Community Colleges", to: { p: "colleges" } }, { label: c.n }]} />
      <div className="card rise" style={{ padding: 26, marginBottom: 22, display: "flex", gap: 30, alignItems: "center", flexWrap: "wrap" }}>
        <Ring score={c.s} size={150} label="Institution readiness" />
        <div style={{ flex: 1, minWidth: 260 }}>
          <Pill>{c.city}, Wyoming</Pill>
          <div className="display" style={{ fontSize: 24, fontWeight: 600, margin: "8px 0 4px" }}>{c.n}</div>
          <div style={{ fontSize: 13.5, color: T.slate }}>{c.students.toLocaleString()} students · {c.certs.toLocaleString()} AI certifications earned · <Delta v={6} suffix=" pts this year" /></div>
          <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
            <Btn primary small icon={Sparkles} onClick={() => go({ p: "rec", rec: "firstgen" })}>View recommendations</Btn>
            <Btn small icon={Users} onClick={() => go({ p: "students" })}>Sample student profile</Btn>
          </div>
        </div>
      </div>
      <Section title="Readiness by program area" sub="Click any program to view its student cohort">
        <div className="card" style={{ padding: 8 }}>
          {programs.map((p, i) => (
            <div key={p.n} className="navitem" onClick={() => go({ p: "students" })} style={{ display: "flex", alignItems: "center", gap: 16, padding: "14px 16px", cursor: "pointer", borderTop: i ? `1px solid ${T.line}` : "none" }}>
              <div style={{ flex: "0 0 240px", fontWeight: 600, fontSize: 13.5 }}>{p.n}</div>
              <div style={{ flex: 1 }}><ScoreBar v={p.s} /></div>
              <div className="mono" style={{ fontWeight: 500, fontSize: 14, width: 34, textAlign: "right" }}>{p.s}</div>
              <ChevronRight size={15} color={T.faint} />
            </div>
          ))}
        </div>
      </Section>
    </>
  );
};

const University = ({ go }) => {
  const [open, setOpen] = useState("Engineering & Physical Sciences");
  return (
    <>
      <Crumbs go={go} trail={[{ label: "Overview", to: { p: "overview" } }, { label: "University of Wyoming" }]} />
      <div className="card rise" style={{ padding: 26, marginBottom: 22, display: "flex", gap: 30, alignItems: "center", flexWrap: "wrap", background: `linear-gradient(120deg, #fff 60%, ${T.goldSoft})` }}>
        <Ring score={82} size={150} label="UW readiness" />
        <div style={{ flex: 1, minWidth: 260 }}>
          <Pill color={T.gold} soft={T.goldSoft}>Laramie · Land-grant flagship</Pill>
          <div className="display" style={{ fontSize: 24, fontWeight: 600, margin: "8px 0 4px" }}>University of Wyoming</div>
          <div style={{ display: "flex", gap: 22, marginTop: 10, flexWrap: "wrap" }}>
            {[["Students", "11,850"], ["Faculty", "720"], ["Staff", "1,340"], ["AI certifications", "4,812"]].map(([k, v]) => (
              <div key={k}><div style={{ fontSize: 11.5, color: T.faint }}>{k}</div><div className="display" style={{ fontSize: 21, fontWeight: 600 }}>{v}</div></div>
            ))}
          </div>
        </div>
      </div>
      <Section title="Readiness by college" sub="Click a college to expand its departments">
        <div className="card" style={{ padding: 8 }}>
          {UW_COLLEGES.map((c, i) => (
            <div key={c.n} style={{ borderTop: i ? `1px solid ${T.line}` : "none" }}>
              <div className="navitem" onClick={() => setOpen(open === c.n ? null : c.n)} style={{ display: "flex", alignItems: "center", gap: 16, padding: "15px 16px", cursor: "pointer" }}>
                <ChevronDown size={15} color={T.faint} style={{ transform: open === c.n ? "none" : "rotate(-90deg)", transition: "transform .18s" }} />
                <div style={{ flex: "0 0 280px", fontWeight: 600, fontSize: 13.5 }}>{c.n}</div>
                <div style={{ flex: 1 }}><ScoreBar v={c.s} /></div>
                <div className="mono" style={{ fontWeight: 500, fontSize: 15, width: 34, textAlign: "right" }}>{c.s}</div>
              </div>
              {open === c.n && (
                <div className="fadein" style={{ padding: "2px 16px 14px 47px", display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(230px, 1fr))", gap: 8 }}>
                  {c.depts.map((d) => {
                    const parts = d.split(" "); const score = parts.pop(); const name = parts.join(" ");
                    return (
                      <div key={d} className="clickable" onClick={() => go({ p: "students" })} style={{ background: T.bg, borderRadius: 12, padding: "10px 14px", display: "flex", justifyContent: "space-between", fontSize: 12.5, cursor: "pointer" }}>
                        <span>{name}</span><span className="mono" style={{ fontWeight: 600, color: T.violet }}>{score}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      </Section>
    </>
  );
};

/* ─────────────────────────── students & educators ─────────────────────────── */

const Students = ({ go }) => (
  <>
    <Crumbs go={go} trail={[{ label: "Overview", to: { p: "overview" } }, { label: "Students" }, { label: EMMA.name }]} />
    <div className="card rise" style={{ padding: 26, marginBottom: 22, display: "flex", gap: 30, flexWrap: "wrap", alignItems: "center" }}>
      <div style={{ width: 84, height: 84, borderRadius: 26, background: `linear-gradient(135deg, ${T.violet}, ${T.indigo})`, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 28, fontWeight: 700, fontFamily: "'Fraunces',serif" }}>EJ</div>
      <div style={{ flex: 1, minWidth: 240 }}>
        <Pill>{EMMA.role}</Pill>
        <div className="display" style={{ fontSize: 24, fontWeight: 600, margin: "8px 0 2px" }}>{EMMA.name}</div>
        <div style={{ fontSize: 13, color: T.slate }}>{EMMA.org} · Healthcare track · <Delta v={24} suffix=" pts since September" /></div>
        <div style={{ display: "flex", gap: 7, marginTop: 12, flexWrap: "wrap" }}>
          {EMMA.badges.map((b) => <Pill key={b} color={T.gold} soft={T.goldSoft}>🏅 {b}</Pill>)}
        </div>
      </div>
      <Ring score={EMMA.score} size={140} label="Overall readiness" />
    </div>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(310px, 1fr))", gap: 20 }}>
      <Section title="Competency profile" style={{ marginBottom: 0 }}>
        <div className="card" style={{ padding: 16 }}>
          <ResponsiveContainer width="100%" height={230}>
            <RadarChart data={EMMA.radar} outerRadius={85}>
              <PolarGrid stroke={T.line} />
              <PolarAngleAxis dataKey="k" tick={{ fontSize: 10.5, fill: T.slate }} />
              <Radar dataKey="v" stroke={T.violet} fill={T.violetMid} fillOpacity={0.25} strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
          <div style={{ display: "flex", gap: 18, padding: "4px 8px 6px", flexWrap: "wrap" }}>
            <div style={{ flex: 1, minWidth: 130 }}>
              <div style={{ fontSize: 11.5, color: T.green, fontWeight: 700, marginBottom: 6 }}>STRENGTHS</div>
              {EMMA.strengths.map((s) => <div key={s} style={{ fontSize: 12.5, padding: "3px 0", display: "flex", gap: 6, alignItems: "center" }}><CheckCircle2 size={13} color={T.green} />{s}</div>)}
            </div>
            <div style={{ flex: 1, minWidth: 130 }}>
              <div style={{ fontSize: 11.5, color: T.orange, fontWeight: 700, marginBottom: 6 }}>NEEDS IMPROVEMENT</div>
              {EMMA.needs.map((s) => <div key={s} style={{ fontSize: 12.5, padding: "3px 0", display: "flex", gap: 6, alignItems: "center" }}><Target size={13} color={T.orange} />{s}</div>)}
            </div>
          </div>
        </div>
      </Section>
      <Section title="Growth timeline" sub="Nine assessments since September" style={{ marginBottom: 0 }}>
        <div className="card" style={{ padding: 16 }}>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={EMMA.timeline}>
              <defs><linearGradient id="emma" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={T.violet} stopOpacity={.3} /><stop offset="100%" stopColor={T.violet} stopOpacity={0} />
              </linearGradient></defs>
              <XAxis dataKey="m" tick={{ fontSize: 10.5, fill: T.faint }} axisLine={false} tickLine={false} />
              <YAxis domain={[40, 90]} hide /><Tooltip content={<ChartTip />} />
              <Area type="monotone" dataKey="v" stroke={T.violet} strokeWidth={2.5} fill="url(#emma)" />
            </AreaChart>
          </ResponsiveContainer>
          <div style={{ borderTop: `1px solid ${T.line}`, marginTop: 8, paddingTop: 10 }}>
            <div style={{ fontSize: 11.5, color: T.faint, marginBottom: 8, fontWeight: 700 }}>CERTIFICATIONS EARNED</div>
            {EMMA.certs.map((c) => (
              <div key={c} style={{ display: "flex", gap: 8, alignItems: "center", fontSize: 12.5, padding: "4px 0" }}>
                <BadgeCheck size={14} color={T.violet} />{c}
              </div>
            ))}
          </div>
        </div>
      </Section>
      <Section title="Recommended learning path" sub="Generated from competency gaps" style={{ marginBottom: 0 }}>
        <div className="card" style={{ padding: 16 }}>
          {[["Critical Thinking with AI", "3 weeks · closes largest gap", "+6 pts projected"],
            ["Data Analysis Foundations", "4 weeks · healthcare-track aligned", "+5 pts projected"],
            ["AI in Healthcare Careers capstone", "2 weeks · workforce-signal cert", "+4 pts projected"]].map(([t, d, l], i) => (
            <div key={t} style={{ display: "flex", gap: 12, padding: "11px 4px", borderTop: i ? `1px solid ${T.line}` : "none", alignItems: "center" }}>
              <div style={{ width: 30, height: 30, borderRadius: 10, background: T.violetSoft, color: T.violet, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 13 }}>{i + 1}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: 13 }}>{t}</div>
                <div style={{ fontSize: 11.5, color: T.faint }}>{d}</div>
              </div>
              <Pill color={T.green} soft={T.greenSoft}>{l}</Pill>
            </div>
          ))}
          <div style={{ marginTop: 12 }}><Btn primary small icon={Send} onClick={() => go({ p: "confirm", msg: "Certification pathway assigned to Emma Johnson", back: { p: "students" } })}>Assign certification</Btn></div>
        </div>
      </Section>
      <Section title="Learning history" style={{ marginBottom: 0 }}>
        <div className="card" style={{ padding: 16 }}>
          {EMMA.history.map((h, i) => (
            <div key={i} style={{ display: "flex", gap: 12, padding: "9px 2px", borderTop: i ? `1px solid ${T.line}` : "none" }}>
              <div className="mono" style={{ fontSize: 11, color: T.faint, width: 46, paddingTop: 2 }}>{h.d}</div>
              <div style={{ width: 8, height: 8, borderRadius: 99, marginTop: 5, background: h.type === "cert" ? T.violet : h.type === "assess" ? T.green : T.sky }} />
              <div style={{ fontSize: 12.5, flex: 1 }}>{h.t}</div>
            </div>
          ))}
        </div>
      </Section>
    </div>
  </>
);

const Educators = ({ go }) => (
  <>
    <Crumbs go={go} trail={[{ label: "Overview", to: { p: "overview" } }, { label: "Educators" }]} />
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))", gap: 14, marginBottom: 24 }}>
      <Kpi i={0} label="Teacher readiness" value="81" delta={7} spark={trend12(66, 2, 1.2)} color={T.indigo} onClick={() => go({ p: "teacher" })} />
      <Kpi i={1} label="Avg time saved with AI" value="3.8 hrs/wk" delta={12} spark={trend12(40, 3, 1.5)} color={T.green} onClick={() => go({ p: "teacher" })} />
      <Kpi i={2} label="AI Literacy L1 certified" value="76%" delta={9} spark={trend12(52, 2, 1.8)} onClick={() => go({ p: "rec", rec: "educators" })} />
      <Kpi i={3} label="PD hours completed" value="28,410" delta={22} spark={trend12(50, 4, 2)} color={T.gold} onClick={() => go({ p: "teacher" })} />
    </div>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))", gap: 20 }}>
      <Section title="Top AI tools in classrooms" sub="Share of educators using weekly" style={{ marginBottom: 0 }}>
        <div className="card" style={{ padding: 18 }}>
          {TOOLS.map((t, i) => (
            <div key={t.n} style={{ padding: "9px 2px", borderTop: i ? `1px solid ${T.line}` : "none" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, marginBottom: 5 }}>
                <span style={{ fontWeight: 600 }}>{t.n}</span><span className="mono" style={{ color: T.slate }}>{t.pct}%</span>
              </div>
              <ScoreBar v={t.pct} />
            </div>
          ))}
        </div>
      </Section>
      <Section title="Certification progress" sub="Statewide professional development pipeline" style={{ marginBottom: 0 }}>
        <div className="card" style={{ padding: 18 }}>
          {[["AI Literacy Level 1", 76, "2,899 of 3,814 educators"], ["AI Literacy Level 2", 41, "1,564 educators"],
            ["AI for Instruction", 28, "1,068 educators"], ["Applied Prompt Engineering", 19, "725 educators"]].map(([n, v, d], i) => (
            <div key={n} style={{ padding: "10px 2px", borderTop: i ? `1px solid ${T.line}` : "none" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, marginBottom: 5 }}>
                <span style={{ fontWeight: 600 }}>{n}</span><span className="mono" style={{ color: T.slate }}>{v}%</span>
              </div>
              <ScoreBar v={v} />
              <div style={{ fontSize: 11, color: T.faint, marginTop: 4 }}>{d}</div>
            </div>
          ))}
          <div style={{ marginTop: 14, background: T.violetSoft, borderRadius: 12, padding: "12px 14px", fontSize: 12.5, lineHeight: 1.5 }}>
            <b>Recommended next:</b> AI Literacy Level 2 cohort for the 902 educators finishing L1 this term.
            <div style={{ marginTop: 8 }}><Btn primary small icon={Send} onClick={() => go({ p: "rec", rec: "educators" })}>Open certification plan</Btn></div>
          </div>
        </div>
      </Section>
    </div>
  </>
);

/* ─────────────────────────── workforce & CTE ─────────────────────────── */

const Workforce = ({ go }) => {
  const [open, setOpen] = useState("Energy");
  return (
    <>
      <Crumbs go={go} trail={[{ label: "Overview", to: { p: "overview" } }, { label: "Industry Readiness" }]} />
      <Section title="Industry readiness" sub="AI readiness of Wyoming's talent pipeline by sector · click to expand competencies, certifications, and demand">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(330px, 1fr))", gap: 14 }}>
          {INDUSTRIES.map((ind, i) => {
            const b = bandFor(ind.s);
            const isOpen = open === ind.n;
            return (
              <div key={ind.n} className="card clickable rise" style={{ padding: 20, animationDelay: `${i * 40}ms`, gridColumn: isOpen ? "1 / -1" : "auto" }} onClick={() => setOpen(isOpen ? null : ind.n)}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
                  <div style={{ fontWeight: 700, fontSize: 15 }}>{ind.n}</div>
                  <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                    <Pill color={b.color} soft={b.soft}>{b.label}</Pill>
                    <div className="display" style={{ fontSize: 28, fontWeight: 600, color: b.color }}>{ind.s}</div>
                  </div>
                </div>
                <div style={{ margin: "10px 0 4px" }}><ScoreBar v={ind.s} /></div>
                <div style={{ fontSize: 11.5, color: T.faint }}>{ind.demand}</div>
                {isOpen && (
                  <div className="fadein" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 16, marginTop: 16, borderTop: `1px solid ${T.line}`, paddingTop: 16 }}>
                    <div>
                      <div style={{ fontSize: 11.5, fontWeight: 700, color: T.violet, marginBottom: 8 }}>REQUIRED COMPETENCIES</div>
                      {ind.comp.map((c) => <div key={c} style={{ fontSize: 12.5, padding: "3px 0", display: "flex", gap: 6 }}><CheckCircle2 size={13} color={T.violet} style={{ flexShrink: 0, marginTop: 2 }} />{c}</div>)}
                    </div>
                    <div>
                      <div style={{ fontSize: 11.5, fontWeight: 700, color: T.gold, marginBottom: 8 }}>RECOMMENDED CERTIFICATIONS</div>
                      {ind.certs.map((c) => <div key={c} style={{ fontSize: 12.5, padding: "3px 0", display: "flex", gap: 6 }}><Award size={13} color={T.gold} style={{ flexShrink: 0, marginTop: 2 }} />{c}</div>)}
                    </div>
                    <div>
                      <div style={{ fontSize: 11.5, fontWeight: 700, color: T.orange, marginBottom: 8 }}>TALENT GAP</div>
                      <div style={{ fontSize: 12.5, lineHeight: 1.5 }}>{ind.gap}</div>
                      <div style={{ marginTop: 10 }}>
                        <Btn small primary icon={Sparkles} onClick={(e) => { e.stopPropagation(); go({ p: "rec", rec: ind.n === "Energy" ? "energy" : "educators" }); }}>View closing plan</Btn>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Section>
    </>
  );
};

const CTE = ({ go }) => (
  <>
    <Crumbs go={go} trail={[{ label: "Overview", to: { p: "overview" } }, { label: "Career & Technical Education" }]} />
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(210px, 1fr))", gap: 14, marginBottom: 24 }}>
      <Kpi i={0} label="CTE students in AI pathways" value="6,842" delta={28} spark={trend12(40, 3, 2.2)} onClick={() => go({ p: "workforce" })} />
      <Kpi i={1} label="Perkins-aligned AI courses" value="94" delta={31} spark={trend12(40, 2, 2)} color={T.gold} onClick={() => go({ p: "workforce" })} />
      <Kpi i={2} label="Dual-enrollment AI certs" value="1,918" delta={44} spark={trend12(30, 4, 2.6)} color={T.green} onClick={() => go({ p: "colleges" })} />
      <Kpi i={3} label="Industry partner sites" value="127" delta={18} spark={trend12(40, 2, 1.4)} color={T.sky} onClick={() => go({ p: "workforce" })} />
    </div>
    <Section title="AI-integrated CTE pathways" sub="Simulation-based certification programs aligned to Wyoming priority sectors">
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 14 }}>
        {[["AI in Healthcare", "Clinic operations simulation · 1,240 students", 82, GraduationCap],
          ["Advanced AI for Manufacturing", "Alert triage & quality control · 890 students", 78, Factory],
          ["AI in Energy Operations", "Predictive maintenance · 1,110 students", 74, Zap],
          ["AI for Business", "Workflow automation · 1,610 students", 81, Building2],
          ["Advanced AI for IT", "Sentinel security simulation · 980 students", 85, Shield],
          ["AI in Agriculture", "Precision-ag data · 1,012 students", 80, Compass]].map(([t, d, s, Ic], i) => (
          <div key={t} className="card clickable rise" style={{ padding: 20, animationDelay: `${i * 40}ms` }} onClick={() => go({ p: "workforce" })}>
            <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 10 }}>
              <div style={{ width: 40, height: 40, borderRadius: 13, background: T.violetSoft, display: "flex", alignItems: "center", justifyContent: "center" }}><Ic size={19} color={T.violet} /></div>
              <div>
                <div style={{ fontWeight: 700, fontSize: 14 }}>{t}</div>
                <div style={{ fontSize: 11.5, color: T.faint }}>{d}</div>
              </div>
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ flex: 1 }}><ScoreBar v={s} /></div>
              <span className="mono" style={{ fontWeight: 600, fontSize: 13 }}>{s}</span>
            </div>
          </div>
        ))}
      </div>
    </Section>
  </>
);

/* ─────────────────────────── AI Action Center ─────────────────────────── */

const ActionCenter = ({ go }) => (
  <>
    <Crumbs go={go} trail={[{ label: "Overview", to: { p: "overview" } }, { label: "AI Action Center" }]} />
    <div className="card rise" style={{ padding: 24, marginBottom: 22, background: `linear-gradient(120deg, ${T.ink}, #2A2350)`, color: "#fff", display: "flex", gap: 20, alignItems: "center", flexWrap: "wrap" }}>
      <div style={{ width: 52, height: 52, borderRadius: 16, background: "rgba(255,255,255,.12)", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Sparkles size={24} color="#C4B5FD" />
      </div>
      <div style={{ flex: 1, minWidth: 260 }}>
        <div className="display" style={{ fontSize: 22, fontWeight: 600 }}>AI Action Center</div>
        <div style={{ fontSize: 13, opacity: .75, marginTop: 3, maxWidth: 640, lineHeight: 1.5 }}>
          Every recommendation is generated by a deterministic rule engine, references the exact rule and evidence that produced it,
          and converts directly into an owned, monitored action plan. Measure → Analyze → Recommend → Act → Monitor → Improve.
        </div>
      </div>
      <div style={{ display: "flex", gap: 24 }}>
        {[["Active", "5"], ["In progress", "2"], ["Projected lift", "+12 pts"]].map(([k, v]) => (
          <div key={k}><div style={{ fontSize: 11, opacity: .6 }}>{k}</div><div className="display" style={{ fontSize: 22, fontWeight: 600 }}>{v}</div></div>
        ))}
      </div>
    </div>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(330px, 1fr))", gap: 14 }}>
      {RECS.map((r, i) => <RecCard key={r.id} r={r} i={i} go={go} />)}
    </div>
  </>
);

/* ─────────────────────────── Advisor panel ─────────────────────────── */

const Advisor = ({ go, rec }) => {
  const [msgs, setMsgs] = useState([{
    ai: true,
    t: rec.id === "fremont"
      ? "Fremont County has improved 4% this semester. The largest opportunity is educator certification. If 90% of educators complete AI Literacy Level 1, projected readiness increases from 68 to 77. Would you like me to generate an implementation plan?"
      : `This plan projects ${rec.impact} readiness improvement across ${rec.students.toLocaleString()} students. The highest-leverage first step is the certification action below. Want me to draft the implementation sequence?`,
  }]);
  const acts = ["Generate implementation plan", "Assign training", "Compare similar districts", "Estimate funding",
    "Generate board report", "Create superintendent briefing", "Generate parent communication", "Export student lists",
    "Schedule professional development", "Generate grant narrative"];
  const reply = (a) => {
    setMsgs((m) => [...m, { ai: false, t: a }, {
      ai: true,
      t: a === "Estimate funding"
        ? "Estimated total cost is $5,000, with educator certification fully grant-funded under your current Perkins V allocation. I can generate the budget justification for the board packet."
        : a === "Compare similar districts"
        ? "Three rural districts with similar profiles (Carbon #1, Platte #1, Goshen #1) ran this playbook last year and averaged +9.4 points in one semester. Educator certification completion was the strongest predictor."
        : `Done — I've drafted the ${a.toLowerCase().replace("generate ", "").replace("create ", "")} and queued it in Reports. It cites the six evidence sources behind this recommendation and is ready for review.`,
    }]);
  };
  return (
    <div className="card" style={{ padding: 0, overflow: "hidden", display: "flex", flexDirection: "column", height: "100%", minHeight: 420 }}>
      <div style={{ padding: "14px 18px", borderBottom: `1px solid ${T.line}`, display: "flex", gap: 10, alignItems: "center", background: T.violetSoft }}>
        <div style={{ width: 34, height: 34, borderRadius: 11, background: `linear-gradient(135deg, ${T.violet}, ${T.indigo})`, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Bot size={17} color="#fff" />
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: 13.5 }}>AI Readiness Advisor</div>
          <div style={{ fontSize: 11, color: T.violet, display: "flex", alignItems: "center", gap: 5 }}>
            <span className="pulse" style={{ width: 7, height: 7, borderRadius: 99, background: T.green, display: "inline-block" }} />Grounded in this recommendation's evidence
          </div>
        </div>
      </div>
      <div style={{ flex: 1, overflowY: "auto", padding: 16, display: "flex", flexDirection: "column", gap: 10, maxHeight: 320 }}>
        {msgs.map((m, i) => (
          <div key={i} className="fadein" style={{
            alignSelf: m.ai ? "flex-start" : "flex-end", maxWidth: "88%",
            background: m.ai ? T.bg : `linear-gradient(135deg, ${T.violet}, ${T.indigo})`,
            color: m.ai ? T.ink : "#fff", borderRadius: m.ai ? "4px 16px 16px 16px" : "16px 4px 16px 16px",
            padding: "10px 14px", fontSize: 12.5, lineHeight: 1.55,
          }}>{m.t}</div>
        ))}
      </div>
      <div style={{ padding: "12px 14px", borderTop: `1px solid ${T.line}`, display: "flex", gap: 7, flexWrap: "wrap" }}>
        {acts.map((a) => (
          <button key={a} onClick={() => reply(a)} className="clickable" style={{
            border: `1px solid ${T.line}`, background: "#fff", borderRadius: 999, padding: "6px 12px",
            fontSize: 11.5, fontWeight: 600, color: T.violet, fontFamily: "'DM Sans',sans-serif",
          }}>{a}</button>
        ))}
      </div>
    </div>
  );
};

/* ─────────────────────────── Recommendation detail ─────────────────────────── */

const RecDetail = ({ recId, go }) => {
  const r = RECS.find((x) => x.id === recId) || RECS[0];
  const actions = REC_ACTIONS[r.id] || REC_ACTIONS.default;
  const [done, setDone] = useState([]);
  const [openAct, setOpenAct] = useState(0);
  const pc = r.priority === "High" ? T.red : r.priority === "Medium" ? T.orange : T.slate;
  const ps = r.priority === "High" ? T.redSoft : r.priority === "Medium" ? T.orangeSoft : "#F1F0F6";
  return (
    <>
      <Crumbs go={go} trail={[{ label: "Overview", to: { p: "overview" } }, { label: "AI Action Center", to: { p: "actions" } }, { label: r.title }]} />

      {/* Executive summary */}
      <div className="card rise" style={{ padding: 26, marginBottom: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 14, flexWrap: "wrap", alignItems: "flex-start" }}>
          <div style={{ maxWidth: 700 }}>
            <div style={{ display: "flex", gap: 7, marginBottom: 10, flexWrap: "wrap" }}>
              <Pill color={pc} soft={ps}>{r.priority} priority</Pill>
              <Pill color={T.green} soft={T.greenSoft}>Impact {r.impact}</Pill>
              <Pill>Confidence {r.confidence}%</Pill>
              <Pill color={T.slate} soft="#F1F0F6">{r.status}</Pill>
            </div>
            <div className="display" style={{ fontSize: 25, fontWeight: 600, lineHeight: 1.25 }}>{r.icon} {r.title}</div>
          </div>
          <div style={{ display: "flex", gap: 9 }}>
            <Btn small icon={FileText} onClick={() => go({ p: "reports" })}>Board report</Btn>
            <Btn primary small icon={Zap} onClick={() => go({ p: "confirm", msg: "Implementation plan activated — owners notified and monitoring enabled", back: { p: "rec", rec: r.id } })}>Activate plan</Btn>
          </div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: 14, marginTop: 20 }}>
          {[["Issue", r.summary],
            ["Why it matters", "Students are entering college and the workforce without sufficient AI literacy and applied AI skills."],
            ["Who is affected", `${r.students.toLocaleString()} students · ${r.teachers} educators · ${r.schools} schools`],
            ["Expected outcome", `A projected ${r.impact.replace("+", "").replace("%", "")}–${parseInt(r.impact.replace(/\D/g, "")) + 2} point readiness increase within ${r.days} days.`]].map(([k, v]) => (
            <div key={k} style={{ background: T.bg, borderRadius: 14, padding: "13px 16px" }}>
              <div style={{ fontSize: 10.5, fontWeight: 700, color: T.violet, letterSpacing: ".08em", marginBottom: 5 }}>{k.toUpperCase()}</div>
              <div style={{ fontSize: 12.5, lineHeight: 1.5 }}>{v}</div>
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.6fr) minmax(0, 1fr)", gap: 20, alignItems: "start" }}>
        <div>
          {/* Why generated */}
          <Section title="Why was this recommendation generated?" sub={`Rule engine v3.2 · evaluated against the ${new Date().toLocaleString("en-US", { month: "long" })} snapshot`}>
            <div className="card" style={{ padding: 20 }}>
              <div style={{ fontSize: 12.5, color: T.slate, marginBottom: 12 }}>The platform detected:</div>
              {r.why.map((w, i) => (
                <div key={i} className="fadein" style={{ display: "flex", gap: 10, padding: "7px 0", fontSize: 13, lineHeight: 1.5, animationDelay: `${i * 60}ms` }}>
                  <Flame size={14} color={T.orange} style={{ flexShrink: 0, marginTop: 3 }} />{w}
                </div>
              ))}
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 14, paddingTop: 14, borderTop: `1px solid ${T.line}` }}>
                <span style={{ fontSize: 11.5, color: T.faint, fontWeight: 700, marginRight: 4, alignSelf: "center" }}>EVIDENCE SOURCES</span>
                {["Assessment results", "Certification data", "Educator surveys", "Usage analytics", "Benchmark comparisons", "Historical trends"].map((e) => (
                  <Pill key={e} color={T.sky} soft="#EAF4FA">{e}</Pill>
                ))}
              </div>
            </div>
          </Section>

          {/* Actions */}
          <Section title="Recommended actions" sub="Expand each action for owner, timeline, cost, and success metric">
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {actions.map((a, i) => {
                const isDone = done.includes(i);
                const isOpen = openAct === i;
                return (
                  <div key={a.t} className="card rise" style={{ padding: 0, overflow: "hidden", animationDelay: `${i * 50}ms`, borderColor: isDone ? "#BFE3CB" : undefined }}>
                    <div onClick={() => setOpenAct(isOpen ? -1 : i)} style={{ display: "flex", gap: 14, alignItems: "center", padding: "15px 18px", cursor: "pointer" }}>
                      <div onClick={(e) => { e.stopPropagation(); setDone(isDone ? done.filter((x) => x !== i) : [...done, i]); }}
                        style={{ width: 22, height: 22, borderRadius: 7, border: `2px solid ${isDone ? T.green : "#CFCAE2"}`, background: isDone ? T.green : "#fff", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, transition: "all .15s" }}>
                        {isDone && <CheckCircle2 size={14} color="#fff" />}
                      </div>
                      <a.icon size={17} color={T.violet} style={{ flexShrink: 0 }} />
                      <div style={{ flex: 1, fontWeight: 600, fontSize: 13.5, textDecoration: isDone ? "line-through" : "none", color: isDone ? T.faint : T.ink }}>{a.t}</div>
                      <Pill color={T.green} soft={T.greenSoft}>{a.lift}</Pill>
                      <ChevronDown size={15} color={T.faint} style={{ transform: isOpen ? "none" : "rotate(-90deg)", transition: "transform .18s" }} />
                    </div>
                    {isOpen && (
                      <div className="fadein" style={{ padding: "0 18px 16px 54px" }}>
                        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 10, marginBottom: 12 }}>
                          {[["Owner", a.owner, Users], ["Timeline", a.timeline, Clock], ["Estimated cost", a.cost, DollarSign], ["Success metric", a.metric, Target]].map(([k, v, Ic]) => (
                            <div key={k} style={{ background: T.bg, borderRadius: 11, padding: "9px 12px" }}>
                              <div style={{ fontSize: 10, color: T.faint, fontWeight: 700, display: "flex", gap: 4, alignItems: "center" }}><Ic size={10} />{k.toUpperCase()}</div>
                              <div style={{ fontSize: 12, fontWeight: 600, marginTop: 3, lineHeight: 1.4 }}>{v}</div>
                            </div>
                          ))}
                        </div>
                        <Btn primary small icon={Send} onClick={() => go({ p: "confirm", msg: `"${a.btn}" launched — owner notified: ${a.owner.split("·")[0].trim()}`, back: { p: "rec", rec: r.id } })}>{a.btn}</Btn>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </Section>

          {/* Drill path */}
          <Section title="Exactly where action should occur" sub="The intervention path — every level is clickable">
            <div className="card" style={{ padding: "18px 22px" }}>
              {DRILL.map((d, i) => (
                <div key={d.level} style={{ display: "flex", gap: 16 }}>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                    <div style={{ width: 30, height: 30, borderRadius: 10, background: i >= 6 ? `linear-gradient(135deg, ${T.violet}, ${T.indigo})` : T.violetSoft, color: i >= 6 ? "#fff" : T.violet, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                      {i === 0 ? <Landmark size={14} /> : i <= 2 ? <MapPin size={14} /> : i === 3 ? <School size={14} /> : i <= 5 ? <Layers size={14} /> : i === 6 ? <Users size={14} /> : <GraduationCap size={14} />}
                    </div>
                    {i < DRILL.length - 1 && <div style={{ width: 2, flex: 1, minHeight: 18, background: T.line }} />}
                  </div>
                  <div className="navitem" onClick={() => go(i === 6 ? { p: "teacher" } : i === 7 ? { p: "intervention" } : { p: "county", county: "Fremont" })}
                    style={{ flex: 1, cursor: "pointer", padding: "4px 10px 16px", borderRadius: 10 }}>
                    <div style={{ fontSize: 10.5, color: T.faint, fontWeight: 700, letterSpacing: ".06em" }}>{d.level.toUpperCase()}</div>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "center" }}>
                      <span style={{ fontWeight: 600, fontSize: 13.5 }}>{d.value}</span>
                      <span className="mono" style={{ fontSize: 11.5, color: T.slate }}>{d.metric}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Section>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 20, position: "sticky", top: 20 }}>
          <Advisor go={go} rec={r} />
          <div className="card" style={{ padding: 18 }}>
            <div style={{ fontWeight: 700, fontSize: 13.5, marginBottom: 12 }}>Projected impact</div>
            <ResponsiveContainer width="100%" height={140}>
              <AreaChart data={[{ m: "Now", v: 68 }, { m: "30d", v: 70 }, { m: "60d", v: 73 }, { m: "90d", v: 77 }, { m: "120d", v: 79 }]}>
                <defs><linearGradient id="proj" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={T.green} stopOpacity={.3} /><stop offset="100%" stopColor={T.green} stopOpacity={0} />
                </linearGradient></defs>
                <XAxis dataKey="m" tick={{ fontSize: 10.5, fill: T.faint }} axisLine={false} tickLine={false} />
                <YAxis domain={[60, 85]} hide /><Tooltip content={<ChartTip />} />
                <Area type="monotone" dataKey="v" stroke={T.green} strokeWidth={2.5} fill="url(#proj)" strokeDasharray="0" />
              </AreaChart>
            </ResponsiveContainer>
            <div style={{ fontSize: 12, color: T.slate, lineHeight: 1.5, marginTop: 8 }}>
              If all five actions complete on schedule, readiness reaches <b style={{ color: T.green }}>77 within 90 days</b> — closing the gap to the state average.
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

/* ─────────────────────────── teacher & intervention views ─────────────────────────── */

const TeacherView = ({ go }) => (
  <>
    <Crumbs go={go} trail={[{ label: "AI Action Center", to: { p: "actions" } }, { label: "Fremont County plan", to: { p: "rec", rec: "fremont" } }, { label: "Mrs. Sarah Smith" }]} />
    <div className="card rise" style={{ padding: 26, marginBottom: 22, display: "flex", gap: 28, alignItems: "center", flexWrap: "wrap" }}>
      <div style={{ width: 80, height: 80, borderRadius: 24, background: `linear-gradient(135deg, ${T.gold}, #D97706)`, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 26, fontWeight: 700, fontFamily: "'Fraunces',serif" }}>SS</div>
      <div style={{ flex: 1, minWidth: 240 }}>
        <Pill color={T.gold} soft={T.goldSoft}>English Department · Riverton High School</Pill>
        <div className="display" style={{ fontSize: 24, fontWeight: 600, margin: "8px 0 2px" }}>Mrs. Sarah Smith</div>
        <div style={{ fontSize: 13, color: T.slate }}>Grade 11 English · 128 students · 14 years teaching</div>
      </div>
      <Ring score={62} size={130} label="AI readiness" />
      <div style={{ minWidth: 200 }}>
        {[["Students needing support", "43"], ["Certification completion", "1 of 3"], ["AI tools in use", "ChatGPT, Canva"]].map(([k, v]) => (
          <div key={k} style={{ display: "flex", justifyContent: "space-between", gap: 14, fontSize: 12.5, padding: "6px 0", borderBottom: `1px solid ${T.line}` }}>
            <span style={{ color: T.slate }}>{k}</span><span className="mono" style={{ fontWeight: 600 }}>{v}</span>
          </div>
        ))}
        <div style={{ marginTop: 12 }}>
          <Btn primary small icon={Send} onClick={() => go({ p: "confirm", msg: "Professional learning assigned to Mrs. Sarah Smith — AI Literacy Level 1, 6-week cohort", back: { p: "teacher" } })}>Assign professional learning</Btn>
        </div>
      </div>
    </div>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 20 }}>
      <Section title="Professional development history" style={{ marginBottom: 0 }}>
        <div className="card" style={{ padding: 18 }}>
          {[["Feb 2026", "Completed: Introduction to Classroom AI (2 hrs)", true],
            ["Nov 2025", "Attended: District AI policy briefing", true],
            ["Pending", "AI Literacy Level 1 certification", false],
            ["Pending", "Prompt-engineering workshop", false]].map(([d, t, doneFlag], i) => (
            <div key={i} style={{ display: "flex", gap: 12, padding: "9px 2px", borderTop: i ? `1px solid ${T.line}` : "none", alignItems: "flex-start" }}>
              {doneFlag ? <CheckCircle2 size={15} color={T.green} style={{ marginTop: 2 }} /> : <Circle size={15} color={T.faint} style={{ marginTop: 2 }} />}
              <div>
                <div style={{ fontSize: 12.5, fontWeight: 600 }}>{t}</div>
                <div className="mono" style={{ fontSize: 11, color: T.faint }}>{d}</div>
              </div>
            </div>
          ))}
        </div>
      </Section>
      <Section title="Suggested lessons for her students" sub="Aligned to the 43 students below benchmark" style={{ marginBottom: 0 }}>
        <div className="card" style={{ padding: 18 }}>
          {[["Evaluating AI-generated writing", "Critical thinking · 2 class periods"],
            ["Prompt engineering for research", "Prompting · 1 class period"],
            ["Spotting AI hallucinations", "AI judgment · 1 class period"],
            ["AI ethics case discussion", "Ethics · 2 class periods"]].map(([t, d], i) => (
            <div key={t} className="navitem" onClick={() => go({ p: "intervention" })} style={{ display: "flex", gap: 12, padding: "10px 8px", cursor: "pointer", borderTop: i ? `1px solid ${T.line}` : "none", alignItems: "center" }}>
              <BookOpen size={15} color={T.violet} />
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12.5, fontWeight: 600 }}>{t}</div>
                <div style={{ fontSize: 11, color: T.faint }}>{d}</div>
              </div>
              <ChevronRight size={14} color={T.faint} />
            </div>
          ))}
          <div style={{ marginTop: 10, fontSize: 12, color: T.slate, background: T.bg, borderRadius: 10, padding: "10px 12px" }}>
            <b style={{ color: T.violet }}>Next:</b> view the 43-student intervention group →{" "}
            <span style={{ color: T.violet, fontWeight: 700, cursor: "pointer" }} onClick={() => go({ p: "intervention" })}>Open student list</span>
          </div>
        </div>
      </Section>
    </div>
  </>
);

const Intervention = ({ go }) => {
  const students = [
    { n: "Emma Johnson", s: 76, str: "Prompting, Ethics", need: "Critical thinking", path: "Critical Thinking with AI", done: "3 wks", badges: 4 },
    { n: "Tyler Redcloud", s: 58, str: "Research", need: "Data analysis", path: "AI Data Foundations", done: "4 wks", badges: 2 },
    { n: "Maya Ortiz", s: 54, str: "Creativity", need: "Prompting basics", path: "AI Literacy Level 1", done: "2 wks", badges: 1 },
    { n: "Jacob Whitfield", s: 61, str: "Ethics", need: "Career applications", path: "AI Careers Explorer", done: "3 wks", badges: 3 },
    { n: "Lily Bearclaw", s: 49, str: "Collaboration", need: "AI fundamentals", path: "AI Literacy Level 1", done: "2 wks", badges: 1 },
    { n: "Noah Petersen", s: 57, str: "Writing", need: "Evaluating outputs", path: "AI Judgment Skills", done: "3 wks", badges: 2 },
  ];
  return (
    <>
      <Crumbs go={go} trail={[{ label: "Fremont County plan", to: { p: "rec", rec: "fremont" } }, { label: "Mrs. Sarah Smith", to: { p: "teacher" } }, { label: "Student intervention group" }]} />
      <Section title="Student intervention group" sub="43 students below benchmark · showing 6 · each row opens a full profile"
        right={<Btn primary small icon={Send} onClick={() => go({ p: "confirm", msg: "Certifications assigned to all 43 students — families notified, progress monitoring enabled", back: { p: "intervention" } })}>Assign certification to all</Btn>}>
        <div className="card" style={{ padding: 8, overflowX: "auto" }}>
          <div style={{ minWidth: 760 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1.4fr .6fr 1fr 1fr 1.2fr .7fr .6fr .9fr", gap: 10, padding: "10px 14px", fontSize: 10.5, fontWeight: 700, color: T.faint, letterSpacing: ".05em" }}>
              <div>STUDENT</div><div>SCORE</div><div>STRENGTHS</div><div>NEEDS</div><div>RECOMMENDED PATH</div><div>EST.</div><div>BADGES</div><div></div>
            </div>
            {students.map((s, i) => (
              <div key={s.n} className="navitem" onClick={() => go({ p: "students" })} style={{ display: "grid", gridTemplateColumns: "1.4fr .6fr 1fr 1fr 1.2fr .7fr .6fr .9fr", gap: 10, padding: "12px 14px", fontSize: 12.5, alignItems: "center", borderTop: `1px solid ${T.line}`, cursor: "pointer" }}>
                <div style={{ fontWeight: 600 }}>{s.n}</div>
                <div className="mono" style={{ fontWeight: 600, color: bandFor(s.s + 10).color }}>{s.s}</div>
                <div style={{ color: T.slate }}>{s.str}</div>
                <div style={{ color: T.orange }}>{s.need}</div>
                <div>{s.path}</div>
                <div className="mono" style={{ color: T.faint }}>{s.done}</div>
                <div>{"🏅".repeat(Math.min(s.badges, 3))}</div>
                <Btn small onClick={(e) => { e.stopPropagation(); go({ p: "confirm", msg: `Certification assigned to ${s.n} — ${s.path}`, back: { p: "intervention" } }); }}>Assign</Btn>
              </div>
            ))}
          </div>
        </div>
      </Section>
    </>
  );
};

/* ─────────────────────────── reports, admin, confirm ─────────────────────────── */

const Reports = ({ go }) => {
  const [preview, setPreview] = useState(null);
  return (
    <>
      <Crumbs go={go} trail={[{ label: "Overview", to: { p: "overview" } }, { label: "Reports" }]} />
      <Section title="One-click reports" sub="Every report is generated from live platform data with a polished preview before export">
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 14 }}>
          {REPORTS.map((r, i) => (
            <div key={r.n} className="card clickable rise" style={{ padding: 20, animationDelay: `${i * 40}ms` }} onClick={() => setPreview(r)}>
              <div style={{ width: 40, height: 40, borderRadius: 13, background: T.violetSoft, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 12 }}>
                <r.icon size={19} color={T.violet} />
              </div>
              <div style={{ fontWeight: 700, fontSize: 14.5 }}>{r.n}</div>
              <div style={{ fontSize: 12, color: T.slate, marginTop: 4, lineHeight: 1.5 }}>{r.d}</div>
              <div style={{ fontSize: 12, color: T.violet, fontWeight: 600, marginTop: 10, display: "flex", gap: 4, alignItems: "center" }}>Preview & generate <ChevronRight size={13} /></div>
            </div>
          ))}
        </div>
      </Section>
      {preview && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(21,19,41,.5)", backdropFilter: "blur(6px)", zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }} onClick={() => setPreview(null)}>
          <div className="card fadein" style={{ width: 560, maxWidth: "100%", maxHeight: "88vh", overflowY: "auto", padding: 0 }} onClick={(e) => e.stopPropagation()}>
            <div style={{ padding: "16px 22px", borderBottom: `1px solid ${T.line}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div style={{ fontWeight: 700, fontSize: 15 }}>{preview.n} — preview</div>
              <X size={17} style={{ cursor: "pointer" }} color={T.faint} onClick={() => setPreview(null)} />
            </div>
            <div style={{ padding: 26, background: T.bg }}>
              <div style={{ background: "#fff", borderRadius: 12, padding: 28, boxShadow: "0 8px 30px -12px rgba(40,25,100,.2)", fontSize: 12.5, lineHeight: 1.7 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
                  <div className="display" style={{ fontWeight: 700, fontSize: 16 }}>Wyoming AI Readiness Platform</div>
                  <div className="mono" style={{ fontSize: 10, color: T.faint }}>SPRING 2026</div>
                </div>
                <div className="display" style={{ fontSize: 20, fontWeight: 600, marginBottom: 12 }}>{preview.n}</div>
                <p style={{ margin: "0 0 10px" }}>Wyoming's composite AI readiness reached <b>73</b> this assessment period, a gain of <b>+8 points</b> — the fastest semester-over-semester growth on record. 41,286 students and 3,814 educators participated across 48 districts (96% participation).</p>
                <p style={{ margin: "0 0 10px" }}>Industry certifications earned rose 31% to <b>12,846</b>, with 67% of assessed students now meeting workforce-ready thresholds. Educator readiness averaged 74%, with AI Literacy Level 1 completion at 76% statewide.</p>
                <p style={{ margin: 0 }}>Five active recommendations project a further <b>+12 point</b> statewide lift, led by the Fremont County readiness initiative (94% confidence, 90-day timeline).</p>
                <div style={{ marginTop: 16, paddingTop: 12, borderTop: `1px solid ${T.line}`, display: "flex", gap: 8 }}>
                  {[41286, 3814, 12846].map((v, i) => (
                    <div key={i} style={{ flex: 1, background: T.violetSoft, borderRadius: 8, padding: "8px 10px" }}>
                      <div className="display" style={{ fontWeight: 700, fontSize: 15 }}>{v.toLocaleString()}</div>
                      <div style={{ fontSize: 9.5, color: T.slate }}>{["Students assessed", "Educators", "Certifications"][i]}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div style={{ padding: "14px 22px", borderTop: `1px solid ${T.line}`, display: "flex", gap: 10, justifyContent: "flex-end" }}>
              <Btn small onClick={() => setPreview(null)}>Close</Btn>
              <Btn primary small icon={Download} onClick={() => { setPreview(null); go({ p: "confirm", msg: `${preview.n} exported — a polished PDF is ready to share`, back: { p: "reports" } }); }}>Export PDF</Btn>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

const Admin = ({ go, isSettings }) => (
  <>
    <Crumbs go={go} trail={[{ label: "Overview", to: { p: "overview" } }, { label: isSettings ? "Settings" : "Administration" }]} />
    <Section title={isSettings ? "Settings" : "Administration"} sub={isSettings ? "Workspace preferences" : "Roles, organizations, and data governance"}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 14 }}>
        {(isSettings
          ? [["Notifications", "Weekly digest to superintendents · alert thresholds", Bell], ["Appearance", "Light theme · density · language", Settings], ["Assessment windows", "Fall & spring statewide windows", Calendar]]
          : [["Roles & permissions", "7-role hierarchy · state → district → school scoping", Shield], ["Organizations", "48 districts · 8 colleges · 1 university on the ltree hierarchy", Building2], ["Data governance", "FERPA small-cell suppression · append-only audit log", FileBarChart]]
        ).map(([t, d, Ic], i) => (
          <div key={t} className="card clickable rise" style={{ padding: 20, animationDelay: `${i * 40}ms` }}>
            <div style={{ width: 40, height: 40, borderRadius: 13, background: T.violetSoft, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 12 }}><Ic size={19} color={T.violet} /></div>
            <div style={{ fontWeight: 700, fontSize: 14.5 }}>{t}</div>
            <div style={{ fontSize: 12, color: T.slate, marginTop: 4, lineHeight: 1.5 }}>{d}</div>
          </div>
        ))}
      </div>
    </Section>
  </>
);

const Confirm = ({ msg, back, go }) => (
  <div className="fadein" style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", minHeight: "60vh", textAlign: "center", padding: 20 }}>
    <div className="rise" style={{ width: 76, height: 76, borderRadius: 24, background: T.greenSoft, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 20 }}>
      <CheckCircle2 size={36} color={T.green} />
    </div>
    <div className="display" style={{ fontSize: 22, fontWeight: 600, maxWidth: 480, lineHeight: 1.4 }}>{msg}</div>
    <div style={{ fontSize: 13, color: T.slate, marginTop: 10, maxWidth: 420, lineHeight: 1.55 }}>
      Owners have been notified, the action is now tracked in its plan, and progress will appear in monitoring within 24 hours.
    </div>
    <div style={{ display: "flex", gap: 10, marginTop: 22 }}>
      <Btn onClick={() => go(back || { p: "actions" })} icon={ArrowLeft}>Back to plan</Btn>
      <Btn primary icon={Sparkles} onClick={() => go({ p: "actions" })}>AI Action Center</Btn>
    </div>
  </div>
);

/* ─────────────────────────── shell ─────────────────────────── */

const NAV = [
  { p: "overview", label: "Overview", icon: LayoutGrid },
  { p: "students", label: "Students", icon: GraduationCap },
  { p: "educators", label: "Educators", icon: Users },
  { p: "districts", label: "Schools & Districts", icon: School },
  { p: "colleges", label: "Community Colleges", icon: Building2 },
  { p: "university", label: "University of Wyoming", icon: Landmark },
  { p: "cte", label: "Career & Technical Ed", icon: Wrench },
  { p: "workforce", label: "Industry Readiness", icon: Factory },
  { p: "actions", label: "AI Recommendations", icon: Sparkles, hot: true },
  { p: "reports", label: "Reports", icon: FileText },
  { p: "admin", label: "Administration", icon: Shield },
  { p: "settings", label: "Settings", icon: Settings },
];

export default function App() {
  const [page, setPage] = useState({ p: "overview" });
  const mainRef = useRef(null);
  const go = (next) => { setPage(next); mainRef.current?.scrollTo({ top: 0, behavior: "instant" }); };
  const active = ["county"].includes(page.p) ? "overview"
    : ["district"].includes(page.p) ? "districts"
    : ["college"].includes(page.p) ? "colleges"
    : ["rec", "teacher", "intervention", "confirm"].includes(page.p) ? "actions"
    : page.p;

  return (
    <div className="wy-root" style={{ display: "flex", height: "100vh", background: T.bg, overflow: "hidden" }}>
      <style>{FONT}</style>

      {/* sidebar */}
      <aside style={{ width: 248, flexShrink: 0, background: "#fff", borderRight: `1px solid ${T.line}`, display: "flex", flexDirection: "column", padding: "20px 14px" }}>
        <div style={{ display: "flex", gap: 11, alignItems: "center", padding: "0 8px", marginBottom: 6 }}>
          <div style={{ width: 38, height: 38, borderRadius: 12, background: `linear-gradient(135deg, ${T.violet}, ${T.indigo})`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 6px 16px -6px rgba(88,42,205,.5)" }}>
            <Compass size={19} color="#fff" />
          </div>
          <div>
            <div className="display" style={{ fontWeight: 700, fontSize: 14.5, lineHeight: 1.15 }}>Wyoming AI<br />Readiness Platform</div>
          </div>
        </div>
        <div style={{ fontSize: 10, color: T.faint, padding: "0 8px", marginBottom: 16, lineHeight: 1.5 }}>
          Preparing every Wyoming student, educator, and institution for the AI economy
        </div>
        <nav style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: 2 }}>
          {NAV.map((n) => {
            const isActive = active === n.p;
            return (
              <div key={n.p} className="navitem" onClick={() => go({ p: n.p })} style={{
                display: "flex", alignItems: "center", gap: 11, padding: "9px 12px", cursor: "pointer",
                background: isActive ? T.violetSoft : "transparent", color: isActive ? T.violet : T.slate,
                fontWeight: isActive ? 700 : 500, fontSize: 13,
              }}>
                <n.icon size={16} />
                <span style={{ flex: 1 }}>{n.label}</span>
                {n.hot && <span className="pulse" style={{ width: 7, height: 7, borderRadius: 99, background: T.violet }} />}
              </div>
            );
          })}
        </nav>
        <div style={{ borderTop: `1px solid ${T.line}`, paddingTop: 14, display: "flex", gap: 10, alignItems: "center", padding: "14px 8px 0" }}>
          <div style={{ width: 32, height: 32, borderRadius: 10, background: T.goldSoft, color: T.gold, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 12 }}>GW</div>
          <div>
            <div style={{ fontSize: 12, fontWeight: 700 }}>Governor's Office</div>
            <div style={{ fontSize: 10.5, color: T.faint }}>State administrator</div>
          </div>
        </div>
      </aside>

      {/* main */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        <header style={{ height: 58, flexShrink: 0, background: "rgba(255,255,255,.8)", backdropFilter: "blur(12px)", borderBottom: `1px solid ${T.line}`, display: "flex", alignItems: "center", gap: 14, padding: "0 24px", zIndex: 10 }}>
          <div style={{ flex: 1, maxWidth: 420, display: "flex", alignItems: "center", gap: 9, background: T.bg, borderRadius: 12, padding: "8px 14px", fontSize: 12.5, color: T.faint }}>
            <Search size={14} /> Search students, schools, districts, recommendations…
          </div>
          <div style={{ flex: 1 }} />
          <Pill color={T.green} soft={T.greenSoft}>● Live data · Spring 2026</Pill>
          <Bell size={17} color={T.slate} style={{ cursor: "pointer" }} />
        </header>
        <main ref={mainRef} style={{ flex: 1, overflowY: "auto", padding: "26px 28px 60px" }}>
          <div style={{ maxWidth: 1240, margin: "0 auto" }}>
            {page.p === "overview" && <Overview go={go} />}
            {page.p === "county" && <CountyPage county={page.county} go={go} />}
            {page.p === "districts" && <Districts go={go} />}
            {page.p === "district" && <DistrictPage district={page.district} go={go} />}
            {page.p === "colleges" && <Colleges go={go} />}
            {page.p === "college" && <CollegePage college={page.college} go={go} />}
            {page.p === "university" && <University go={go} />}
            {page.p === "students" && <Students go={go} />}
            {page.p === "educators" && <Educators go={go} />}
            {page.p === "workforce" && <Workforce go={go} />}
            {page.p === "cte" && <CTE go={go} />}
            {page.p === "actions" && <ActionCenter go={go} />}
            {page.p === "rec" && <RecDetail recId={page.rec} go={go} />}
            {page.p === "teacher" && <TeacherView go={go} />}
            {page.p === "intervention" && <Intervention go={go} />}
            {page.p === "reports" && <Reports go={go} />}
            {page.p === "admin" && <Admin go={go} />}
            {page.p === "settings" && <Admin go={go} isSettings />}
            {page.p === "confirm" && <Confirm msg={page.msg} back={page.back} go={go} />}
          </div>
        </main>
      </div>
    </div>
  );
}
