import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Play,
  RefreshCw,
  Shield,
  Trash2,
  Wrench,
  FileText,
  Palette,
} from 'lucide-react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { ResilientImage } from '../components/ResilientImage';
import { useAuth } from '../context/AuthContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { AI_AGENTS, AgentId, STUDIO_IMAGES } from '../lib/studioData';

type Severity = 'nominal' | 'low' | 'medium' | 'high' | 'critical';

interface AgentFinding {
  title: string;
  severity: Severity;
  detail: string;
  fix: string;
}

interface AgentReport {
  headline: string;
  severity: Severity;
  summary: string;
  findings: AgentFinding[];
  patchOrDraft: string;
  recommendedPackage?: string;
}

interface HealthCheckItem {
  id: string;
  label: string;
  category: string;
  status: 'pass' | 'warn' | 'fail';
  detail: string;
  remediation: string;
}

interface HealthResponse {
  checkedAt: string;
  uptimeSeconds: number;
  passedCount: number;
  totalCount: number;
  checks: HealthCheckItem[];
}

interface SavedLog {
  id: string;
  agentId: AgentId;
  agentName: string;
  taskType: string;
  targetInput: string;
  severity: Severity;
  status: 'open' | 'resolved';
  summary: string;
  createdAtLabel: string;
}

const SEVERITY_TEXT: Record<Severity, { label: string; className: string }> = {
  nominal: { label: 'Nominal', className: 'text-emerald-300' },
  low: { label: 'Low Risk', className: 'text-cyan-300' },
  medium: { label: 'Medium Risk', className: 'text-amber-300' },
  high: { label: 'High Risk', className: 'text-orange-300' },
  critical: { label: 'Critical', className: 'text-rose-300' },
};

function AgentIcon({ id, className }: { id: AgentId; className?: string }) {
  if (id === 'aretha') return <Shield className={className} />;
  if (id === 'vex') return <Wrench className={className} />;
  if (id === 'nova') return <FileText className={className} />;
  return <Palette className={className} />;
}

export function AgentsPage() {
  const { user, authReady, isAdmin, signingIn, signInWithGmail } = useAuth();
  const [viewMode, setViewMode] = useState<'agents' | 'diagnostics' | 'logs'>('agents');
  const [selectedAgentId, setSelectedAgentId] = useState<AgentId>('aretha');
  const [selectedTask, setSelectedTask] = useState(AI_AGENTS[0].tasks[0]);
  const [targetUrl, setTargetUrl] = useState('');
  const [prompt, setPrompt] = useState('');

  const [running, setRunning] = useState(false);
  const [runError, setRunError] = useState<string | null>(null);
  const [report, setReport] = useState<{
    agentId: AgentId;
    agentName: string;
    taskType: string;
    executedAt: string;
    data: AgentReport;
  } | null>(null);
  const [copiedPatch, setCopiedPatch] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [loadingHealth, setLoadingHealth] = useState(false);
  const [healthError, setHealthError] = useState<string | null>(null);

  const [logs, setLogs] = useState<SavedLog[]>([]);
  const [loadingLogs, setLoadingLogs] = useState(false);

  const activeAgent = AI_AGENTS.find((a) => a.id === selectedAgentId) || AI_AGENTS[0];

  const selectAgent = (id: AgentId) => {
    setSelectedAgentId(id);
    const next = AI_AGENTS.find((a) => a.id === id);
    if (next) setSelectedTask(next.tasks[0]);
    setRunError(null);
    setSavedNotice(null);
  };

  const fetchDiagnostics = async () => {
    setLoadingHealth(true);
    setHealthError(null);
    try {
      const resp = await fetch('/api/health');
      const data = await resp.json();
      if (!resp.ok || !data.ok) {
        throw new Error(data.error || 'Unable to run live diagnostics.');
      }
      setHealth(data as HealthResponse);
    } catch (error) {
      setHealthError(error instanceof Error ? error.message : 'Diagnostics error.');
    } finally {
      setLoadingHealth(false);
    }
  };

  useEffect(() => {
    void fetchDiagnostics();
  }, []);

  const uid = user?.uid;
  useEffect(() => {
    if (!authReady || !uid || !user?.emailVerified) {
      setLogs([]);
      return;
    }
    setLoadingLogs(true);
    const colRef = collection(db, 'agentLogs');
    const q = isAdmin
      ? query(colRef, limit(50))
      : query(colRef, where('ownerId', '==', uid), limit(30));

    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        const rows: SavedLog[] = snap.docs.map((d) => {
          const data = d.data();
          const ts = data.createdAt?.toDate ? data.createdAt.toDate() : null;
          return {
            id: d.id,
            agentId: (data.agentId as AgentId) || 'aretha',
            agentName: String(data.agentName || ''),
            taskType: String(data.taskType || ''),
            targetInput: String(data.targetInput || ''),
            severity: (data.severity as Severity) || 'nominal',
            status: data.status === 'resolved' ? 'resolved' : 'open',
            summary: String(data.summary || ''),
            createdAtLabel: ts ? ts.toLocaleString() : 'Just now',
          };
        });
        setLogs(rows);
        setLoadingLogs(false);
      },
      (error) => {
        setLoadingLogs(false);
        try {
          handleFirestoreError(error, OperationType.LIST, 'agentLogs');
        } catch {
          // Structured error logged
        }
      },
    );
    return unsubscribe;
  }, [authReady, uid, user?.emailVerified, isAdmin]);

  const persistLog = async (
    agentId: AgentId,
    agentName: string,
    taskType: string,
    inputText: string,
    data: AgentReport,
  ) => {
    if (!user || !user.emailVerified) return false;
    try {
      const combinedSummary = `${data.headline}\n\n${data.summary}${
        data.findings.length
          ? '\n\nKey actions:\n' +
            data.findings.map((f, i) => `${i + 1}. ${f.title}: ${f.fix}`).join('\n')
          : ''
      }`.slice(0, 5000);

      await addDoc(collection(db, 'agentLogs'), {
        ownerId: user.uid,
        agentId,
        agentName: agentName.slice(0, 80),
        taskType: taskType.slice(0, 80),
        targetInput: inputText.slice(0, 2000),
        severity: data.severity,
        status: 'open',
        summary: combinedSummary,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return true;
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.CREATE, 'agentLogs');
      } catch {
        // Logged
      }
      return false;
    }
  };

  const handleRunAgent = async (e: React.FormEvent) => {
    e.preventDefault();
    setRunError(null);
    setSavedNotice(null);

    const trimmedPrompt = prompt.trim();
    if (trimmedPrompt.length < 3) {
      setRunError('Enter a task, error message, code snippet, or URL description first.');
      return;
    }

    setRunning(true);
    try {
      const resp = await fetch('/api/agents/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          agentId: activeAgent.id,
          taskType: selectedTask,
          targetUrl: activeAgent.supportsUrlProbe ? targetUrl.trim() : '',
          prompt: trimmedPrompt,
        }),
      });
      const json = await resp.json();
      if (!resp.ok || !json.ok) {
        throw new Error(json.error || 'AI agent request failed.');
      }

      const nextReport = {
        agentId: activeAgent.id,
        agentName: activeAgent.name,
        taskType: selectedTask,
        executedAt: json.executedAt || new Date().toISOString(),
        data: json.report as AgentReport,
      };
      setReport(nextReport);

      if (user && user.emailVerified) {
        const inputSummary = targetUrl.trim()
          ? `${targetUrl.trim()} — ${trimmedPrompt}`
          : trimmedPrompt;
        const ok = await persistLog(
          activeAgent.id,
          activeAgent.name,
          selectedTask,
          inputSummary,
          nextReport.data,
        );
        if (ok) {
          setSavedNotice('Report automatically saved to your Audit & Task Log.');
        }
      }
    } catch (error) {
      setRunError(error instanceof Error ? error.message : 'Unable to reach AI agent.');
    } finally {
      setRunning(false);
    }
  };

  const handleCopyPatch = async () => {
    if (!report?.data.patchOrDraft) return;
    try {
      await navigator.clipboard.writeText(report.data.patchOrDraft);
      setCopiedPatch(true);
      setTimeout(() => setCopiedPatch(false), 2000);
    } catch {
      setCopiedPatch(false);
    }
  };

  const handleResolveLog = async (logId: string) => {
    try {
      await updateDoc(doc(db, 'agentLogs', logId), {
        status: 'resolved',
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.UPDATE, `agentLogs/${logId}`);
      } catch {
        // Logged
      }
    }
  };

  const handleDeleteLog = async (logId: string) => {
    try {
      await deleteDoc(doc(db, 'agentLogs', logId));
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.DELETE, `agentLogs/${logId}`);
      } catch {
        // Logged
      }
    }
  };

  const sendDiagnosticsToAretha = () => {
    if (!health) return;
    const summaryText = health.checks
      .map((c) => `[${c.status.toUpperCase()}] ${c.label}: ${c.detail}`)
      .join('\n');
    setSelectedAgentId('aretha');
    setSelectedTask('Website Header & TLS Audit');
    setPrompt(
      `Review our live GlobalWeb Studio diagnostic report and advise on any hardening improvements:\n\n${summaryText}`,
    );
    setViewMode('agents');
  };

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-12 lg:py-16">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-white/[0.08]">
        <div>
          <p className="text-xs font-medium text-cyan-300">
            AI Operations &amp; Cyber Security Desk
          </p>
          <h1 className="mt-2 text-3xl lg:text-4xl font-bold tracking-tight text-white">
            GlobalWeb Studio AI Agents
          </h1>
          <p className="mt-3 text-sm text-slate-300 max-w-2xl leading-relaxed">
            Run live AI specialists led by <span className="text-white font-medium">Cyber Aretha</span>{' '}
            to audit security, inspect anything going wrong on a website and fix it, generate client
            quotations, and architect cyberpunk or corporate websites.
          </p>
        </div>

        {/* Workspace View Switcher (below header per Top Bar Contract) */}
        <div className="inline-flex items-center gap-1 p-1 bg-[#0D111A] border border-white/[0.08] rounded-lg self-start lg:self-auto shrink-0">
          <button
            type="button"
            onClick={() => setViewMode('agents')}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              viewMode === 'agents'
                ? 'bg-cyan-400 text-[#07090E]'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Agent Workspace
          </button>
          <button
            type="button"
            onClick={() => setViewMode('diagnostics')}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              viewMode === 'diagnostics'
                ? 'bg-cyan-400 text-[#07090E]'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Site Diagnostics
            {health ? ` (${health.passedCount}/${health.totalCount})` : ''}
          </button>
          <button
            type="button"
            onClick={() => setViewMode('logs')}
            className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              viewMode === 'logs'
                ? 'bg-cyan-400 text-[#07090E]'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            Audit Logs{user ? ` (${logs.length})` : ''}
          </button>
        </div>
      </div>

      {/* Mode 1: Interactive AI Agent Workspace */}
      {viewMode === 'agents' && (
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Sidebar Roster */}
          <aside className="lg:col-span-4 space-y-3">
            <p className="text-xs font-medium text-slate-400 mb-3">Select an AI Specialist</p>
            {AI_AGENTS.map((agent) => {
              const selected = agent.id === selectedAgentId;
              return (
                <button
                  key={agent.id}
                  type="button"
                  onClick={() => selectAgent(agent.id)}
                  className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#111927] border-cyan-400/60'
                      : 'bg-[#0D111A] border-white/[0.08] hover:border-white/20'
                  }`}
                >
                  <div className="flex items-start gap-3.5">
                    {agent.id === 'aretha' ? (
                      <div className="w-11 h-11 rounded-lg overflow-hidden border border-white/15 shrink-0 bg-[#07090E]">
                        <ResilientImage
                          src={STUDIO_IMAGES.cyberAretha}
                          alt="Cyber Aretha"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ) : (
                      <div className="w-11 h-11 rounded-lg bg-[#07090E] border border-white/10 flex items-center justify-center text-cyan-300 shrink-0">
                        <AgentIcon id={agent.id} className="w-5 h-5" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white">{agent.name}</p>
                      <p className="text-xs text-cyan-300 mt-0.5">{agent.role}</p>
                      <p className="mt-2 text-xs text-slate-400 leading-relaxed line-clamp-2">
                        {agent.shortDesc}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}

            {!user && (
              <div className="mt-4 p-4 rounded-xl bg-[#0D111A] border border-white/[0.08]">
                <p className="text-xs font-medium text-white">Save your agent reports</p>
                <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                  Sign in with Gmail to automatically save every security audit, bug fix, and
                  quotation draft to your private log.
                </p>
                <button
                  type="button"
                  disabled={signingIn}
                  onClick={() => void signInWithGmail()}
                  className="mt-3 w-full py-2 text-xs font-semibold text-[#07090E] bg-cyan-400 rounded-lg hover:bg-cyan-300 disabled:opacity-60 cursor-pointer"
                >
                  {signingIn ? 'Signing in...' : 'Sign in with Gmail'}
                </button>
              </div>
            )}
          </aside>

          {/* Main Agent Console */}
          <div className="lg:col-span-8 space-y-6">
            <div className="rounded-xl bg-[#0D111A] border border-white/[0.08] p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-white/[0.08]">
                <div className="flex items-center gap-3.5">
                  {activeAgent.id === 'aretha' ? (
                    <div className="w-12 h-12 rounded-lg overflow-hidden border border-cyan-400/40 shrink-0">
                      <ResilientImage
                        src={STUDIO_IMAGES.cyberAretha}
                        alt="Cyber Aretha"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="w-12 h-12 rounded-lg bg-[#07090E] border border-white/10 flex items-center justify-center text-cyan-300 shrink-0">
                      <AgentIcon id={activeAgent.id} className="w-5 h-5" />
                    </div>
                  )}
                  <div>
                    <h2 className="text-lg font-semibold text-white">{activeAgent.name}</h2>
                    <p className="text-xs text-slate-400">{activeAgent.role}</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setPrompt(activeAgent.samplePrompt)}
                  className="text-xs font-medium text-cyan-300 hover:text-cyan-200 underline underline-offset-4 self-start sm:self-auto cursor-pointer"
                >
                  Load sample task
                </button>
              </div>

              <form onSubmit={(e) => void handleRunAgent(e)} className="mt-5 space-y-5">
                <div>
                  <p className="text-xs font-medium text-slate-300 mb-2">Task Type</p>
                  <div className="flex flex-wrap gap-1.5">
                    {activeAgent.tasks.map((task) => (
                      <button
                        key={task}
                        type="button"
                        onClick={() => setSelectedTask(task)}
                        className={`px-3 py-1.5 text-xs rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          selectedTask === task
                            ? 'bg-cyan-400/15 border-cyan-400 text-cyan-200'
                            : 'bg-[#07090E] border-white/10 text-slate-300 hover:border-white/25'
                        }`}
                      >
                        {task}
                      </button>
                    ))}
                  </div>
                </div>

                {activeAgent.supportsUrlProbe && (
                  <div>
                    <label
                      htmlFor="targetUrl"
                      className="block text-xs font-medium text-slate-300 mb-1.5"
                    >
                      Live Website URL (optional — inspects real HTTP security headers)
                    </label>
                    <input
                      id="targetUrl"
                      type="url"
                      maxLength={300}
                      value={targetUrl}
                      onChange={(e) => setTargetUrl(e.target.value)}
                      placeholder="https://your-business-website.com"
                      className="w-full px-3.5 py-2.5 text-sm font-mono bg-[#07090E] border border-white/12 rounded-lg text-white placeholder:text-slate-500 focus:border-cyan-400"
                    />
                  </div>
                )}

                <div>
                  <label
                    htmlFor="agentPrompt"
                    className="block text-xs font-medium text-slate-300 mb-1.5"
                  >
                    Task Details, Code, or Issue Description
                  </label>
                  <textarea
                    id="agentPrompt"
                    rows={5}
                    required
                    maxLength={6000}
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder={activeAgent.placeholder}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#07090E] border border-white/12 rounded-lg text-white placeholder:text-slate-500 focus:border-cyan-400"
                  />
                </div>

                {runError && (
                  <div className="p-3.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-200">
                    {runError}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-4">
                  <button
                    type="submit"
                    disabled={running}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#07090E] bg-cyan-400 rounded-lg hover:bg-cyan-300 disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    <Play className="w-4 h-4" />
                    {running ? `Running ${activeAgent.name}...` : `Run ${activeAgent.name}`}
                  </button>
                  <span className="text-xs text-slate-500">
                    {user ? 'Auto-saves to your Firestore log' : 'Sign in to save report history'}
                  </span>
                </div>
              </form>
            </div>

            {/* Structured Report Output */}
            {report && (
              <div className="rounded-xl bg-[#0D111A] border border-white/12 p-6 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-white/[0.08]">
                  <div>
                    <p className="text-xs text-slate-400">
                      {report.agentName} · {report.taskType} ·{' '}
                      {new Date(report.executedAt).toLocaleTimeString()}
                    </p>
                    <h3 className="mt-1.5 text-xl font-semibold text-white">
                      {report.data.headline}
                    </h3>
                  </div>
                  <div className="shrink-0 text-xs font-mono">
                    <span className="text-slate-400">Status: </span>
                    <span className={SEVERITY_TEXT[report.data.severity]?.className || 'text-white'}>
                      {SEVERITY_TEXT[report.data.severity]?.label || report.data.severity}
                    </span>
                  </div>
                </div>

                {savedNotice && (
                  <p className="text-xs text-emerald-300">{savedNotice}</p>
                )}

                <p className="text-sm text-slate-200 leading-relaxed">{report.data.summary}</p>

                {report.data.recommendedPackage && (
                  <p className="text-xs text-cyan-300 font-medium">
                    Recommended package: {report.data.recommendedPackage}
                  </p>
                )}

                {report.data.findings.length > 0 && (
                  <div className="space-y-4">
                    <h4 className="text-sm font-semibold text-white">Findings &amp; Fixes</h4>
                    <div className="divide-y divide-white/[0.08] border-y border-white/[0.08]">
                      {report.data.findings.map((finding, idx) => {
                        const sev = SEVERITY_TEXT[finding.severity] || SEVERITY_TEXT.nominal;
                        return (
                          <div key={`${finding.title}-${idx}`} className="py-4 space-y-1.5">
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <p className="text-sm font-medium text-white">
                                <span className="font-mono text-xs text-slate-500 mr-2 tabular-nums">
                                  {String(idx + 1).padStart(2, '0')}.
                                </span>
                                {finding.title}
                              </p>
                              <span className={`font-mono text-xs ${sev.className}`}>
                                {sev.label}
                              </span>
                            </div>
                            <p className="text-xs text-slate-300 leading-relaxed pl-6">
                              {finding.detail}
                            </p>
                            <p className="text-xs text-cyan-200/90 leading-relaxed pl-6">
                              <span className="font-semibold text-cyan-300">Fix: </span>
                              {finding.fix}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {report.data.patchOrDraft && (
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <h4 className="text-sm font-semibold text-white">
                        Ready-to-Use Patch / Draft
                      </h4>
                      <button
                        type="button"
                        onClick={() => void handleCopyPatch()}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white/[0.08] hover:bg-white/[0.14] text-white rounded-md cursor-pointer"
                      >
                        {copiedPatch ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        {copiedPatch ? 'Copied' : 'Copy output'}
                      </button>
                    </div>
                    <pre className="p-4 rounded-lg bg-[#07090E] border border-white/10 text-xs font-mono text-slate-200 overflow-x-auto whitespace-pre-wrap leading-relaxed">
                      {report.data.patchOrDraft}
                    </pre>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mode 2: Real Live Website Health & Security Diagnostics */}
      {viewMode === 'diagnostics' && (
        <section className="mt-10 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-white">
                Live GlobalWeb Studio Diagnostics
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Real server-side checks inspecting AI API readiness, Firebase setup, Firestore rules,
                SEO meta tags, and routing.
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <button
                type="button"
                disabled={loadingHealth}
                onClick={() => void fetchDiagnostics()}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-white/[0.08] hover:bg-white/[0.14] rounded-lg cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingHealth ? 'animate-spin' : ''}`} />
                Re-run Checks
              </button>
              {health && (
                <button
                  type="button"
                  onClick={sendDiagnosticsToAretha}
                  className="px-4 py-2 text-xs font-semibold text-[#07090E] bg-cyan-400 hover:bg-cyan-300 rounded-lg cursor-pointer"
                >
                  Review with Cyber Aretha
                </button>
              )}
            </div>
          </div>

          {healthError && (
            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-200">
              {healthError}
            </div>
          )}

          {health && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-5 rounded-xl bg-[#0D111A] border border-white/[0.08]">
                  <p className="text-xs text-slate-400">Checks Passing</p>
                  <p className="mt-1.5 font-mono text-2xl font-semibold text-white tabular-nums">
                    {health.passedCount} / {health.totalCount}
                  </p>
                </div>
                <div className="p-5 rounded-xl bg-[#0D111A] border border-white/[0.08]">
                  <p className="text-xs text-slate-400">Server Uptime</p>
                  <p className="mt-1.5 font-mono text-2xl font-semibold text-white tabular-nums">
                    {health.uptimeSeconds}s
                  </p>
                </div>
                <div className="p-5 rounded-xl bg-[#0D111A] border border-white/[0.08]">
                  <p className="text-xs text-slate-400">Last Inspected</p>
                  <p className="mt-1.5 font-mono text-sm font-medium text-white tabular-nums">
                    {new Date(health.checkedAt).toLocaleTimeString()}
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-[#0D111A] border border-white/[0.08] overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/[0.08] text-xs text-slate-400">
                      <th className="py-3.5 px-5 font-medium">Check</th>
                      <th className="py-3.5 px-5 font-medium">Area</th>
                      <th className="py-3.5 px-5 font-medium">Result</th>
                      <th className="py-3.5 px-5 font-medium">Details &amp; Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06] text-xs">
                    {health.checks.map((item) => (
                      <tr key={item.id} className="hover:bg-white/[0.02]">
                        <td className="py-4 px-5 font-medium text-white whitespace-nowrap">
                          {item.label}
                        </td>
                        <td className="py-4 px-5 text-slate-400 whitespace-nowrap">
                          {item.category}
                        </td>
                        <td className="py-4 px-5 whitespace-nowrap">
                          {item.status === 'pass' ? (
                            <span className="inline-flex items-center gap-1.5 text-emerald-300 font-medium">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Passed
                            </span>
                          ) : item.status === 'warn' ? (
                            <span className="inline-flex items-center gap-1.5 text-amber-300 font-medium">
                              <AlertTriangle className="w-3.5 h-3.5" />
                              Warning
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 text-rose-300 font-medium">
                              <AlertTriangle className="w-3.5 h-3.5" />
                              Action Needed
                            </span>
                          )}
                        </td>
                        <td className="py-4 px-5 text-slate-300 leading-relaxed min-w-[260px]">
                          <p>{item.detail}</p>
                          {item.status !== 'pass' && (
                            <p className="mt-1 text-cyan-300">{item.remediation}</p>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </section>
      )}

      {/* Mode 3: Saved Audit & Agent Logs (Firestore) */}
      {viewMode === 'logs' && (
        <section className="mt-10 space-y-6">
          <div>
            <h2 className="text-xl font-semibold text-white">
              {isAdmin ? 'All Studio Audit & Agent Logs' : 'Your Saved Agent Logs'}
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Every run from Cyber Aretha, Vex, Nova, and Kairo is stored securely in Firestore when
              signed in with Gmail.
            </p>
          </div>

          {!user ? (
            <div className="p-8 rounded-xl bg-[#0D111A] border border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-white">Sign in with Gmail to view logs</p>
                <p className="mt-1 text-xs text-slate-400">
                  Security audits and agent outputs are strictly isolated to your verified account.
                </p>
              </div>
              <button
                type="button"
                disabled={signingIn}
                onClick={() => void signInWithGmail()}
                className="px-4 py-2.5 text-xs font-semibold text-[#07090E] bg-cyan-400 hover:bg-cyan-300 rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
              >
                {signingIn ? 'Signing in...' : 'Sign in with Gmail'}
              </button>
            </div>
          ) : loadingLogs ? (
            <div className="space-y-3">
              <div className="h-24 rounded-xl bg-[#0D111A] border border-white/[0.06] animate-pulse" />
              <div className="h-24 rounded-xl bg-[#0D111A] border border-white/[0.06] animate-pulse" />
            </div>
          ) : logs.length === 0 ? (
            <div className="p-8 rounded-xl bg-[#0D111A] border border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <p className="text-xs text-slate-400">
                No agent runs logged yet. Run Cyber Aretha, Vex, Nova, or Kairo to create your first
                saved report.
              </p>
              <button
                type="button"
                onClick={() => setViewMode('agents')}
                className="px-4 py-2 text-xs font-semibold bg-white/[0.08] text-white rounded-lg hover:bg-white/[0.14] cursor-pointer"
              >
                Open Agent Workspace
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {logs.map((log) => {
                const sev = SEVERITY_TEXT[log.severity] || SEVERITY_TEXT.nominal;
                return (
                  <article
                    key={log.id}
                    className="p-6 rounded-xl bg-[#0D111A] border border-white/[0.08] space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <p className="text-xs text-slate-400">
                          {log.agentName} · {log.taskType} · {log.createdAtLabel}
                        </p>
                        <p className="mt-1 text-sm font-medium text-white line-clamp-1">
                          {log.targetInput}
                        </p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0 text-xs">
                        <span className={`font-mono ${sev.className}`}>{sev.label}</span>
                        <span className="text-slate-500">·</span>
                        <span
                          className={
                            log.status === 'resolved' ? 'text-emerald-300' : 'text-amber-200'
                          }
                        >
                          {log.status === 'resolved' ? 'Resolved' : 'Open'}
                        </span>
                        {log.status === 'open' && (
                          <button
                            type="button"
                            onClick={() => void handleResolveLog(log.id)}
                            className="px-2.5 py-1 text-xs bg-white/[0.08] hover:bg-white/[0.14] text-white rounded-md cursor-pointer"
                          >
                            Mark resolved
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => void handleDeleteLog(log.id)}
                          aria-label="Delete log entry"
                          className="p-1.5 text-slate-500 hover:text-rose-300 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap pt-2 border-t border-white/[0.06]">
                      {log.summary}
                    </p>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
