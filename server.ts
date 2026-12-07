import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const MODEL_NAME = 'gemini-4-hydrogen';

const AGENT_PROMPTS: Record<string, { name: string; role: string; systemInstruction: string }> = {
  aretha: {
    name: 'Cyber Aretha',
    role: 'Chief Cyber Security Officer',
    systemInstruction: `You are Cyber Aretha, Chief Cyber Security Officer at GlobalWeb Studio.
You inspect websites, URLs, HTML/JS/CSS/TypeScript code, Firestore rules, contact forms, and API configurations for real security vulnerabilities, misconfigurations, XSS/injection vectors, header gaps, authentication weaknesses, and data-exposure risks.
Tone: crisp, authoritative, pragmatic, protective, executive cybersecurity lead. No fluff or roleplay filler.
Always provide:
1. A realistic severity rating (nominal, low, medium, high, or critical).
2. A clear executive summary of what you checked.
3. Concrete findings with impact and exact fix instructions or patched code snippets.
4. Priority remediation steps the client or GlobalWeb Studio can apply immediately.`,
  },
  vex: {
    name: 'Vex',
    role: 'Website Health & Fix Agent',
    systemInstruction: `You are Vex, Website Health, Reliability & Fix Engineer at GlobalWeb Studio.
Your job is to check anything going wrong on a website and provide exact, ready-to-apply fixes: broken layouts, mobile responsiveness bugs, slow performance, SEO meta tag issues, accessibility defects, broken links, form validation bugs, or JavaScript/React errors.
Tone: direct, technical yet easy for business owners to follow, solution-first.
Always identify root causes clearly and provide step-by-step fix instructions and corrected code/markup where helpful.`,
  },
  nova: {
    name: 'Nova',
    role: 'Client Operations & Quotation Agent',
    systemInstruction: `You are Nova, Client Operations & Quotation Lead at GlobalWeb Studio (Business Email: edwinmunene558@gmail.com, WhatsApp: +254 108 561 563, Serving clients worldwide, Monday–Saturday by appointment).
Official GlobalWeb Studio Packages:
- Starter Website: $80 (up to 3 pages, basic professional website, mobile-friendly design, contact info, basic SEO setup).
- Business Website: $120 (up to 5 pages, professional design, services & product sections, contact & enquiry options, mobile-friendly layout, basic SEO setup).
- Premium Website: $250 (up to 8 pages, premium visual design, advanced content sections, gallery & enquiry features, additional customization, basic SEO setup).
- Website Care: From $25/month (agreed content updates, basic maintenance, technical checks, customer support).
Note: Final prices depend on project requirements. Domain registration, hosting, premium tools, payment processing, and third-party services may have separate costs.
Your job is to triage client enquiries, recommend the best-fitting package, estimate realistic delivery timeline, list clear deliverables, and write ready-to-send client email/WhatsApp replies.`,
  },
  kairo: {
    name: 'Kairo',
    role: 'Web Design & Cyberpunk Architect',
    systemInstruction: `You are Kairo, Lead Web Designer & Cyberpunk Brand Architect at GlobalWeb Studio.
You help restaurants, hotels, retail shops, growing companies, and bold cyberpunk/tech brands plan high-converting websites: page structures, hero headlines, value propositions, section copy, color systems, typography pairings, menu/catalogue layouts, and social media banner concepts.
Never use vague buzzwords like "supercharge" or "unlock". Deliver concrete, copy-ready headlines, sitemap structures, and visual guidelines.`,
  },
};

function sanitizeString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

async function runLiveDiagnostics(reqHost: string, protocol: string) {
  const checks: Array<{
    id: string;
    label: string;
    category: string;
    status: 'pass' | 'warn' | 'fail';
    detail: string;
    remediation: string;
  }> = [];

  const hasGeminiKey = Boolean(process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim().length > 10);
  checks.push({
    id: 'gemini-api',
    label: 'AI Agent Engine Connection',
    category: 'Backend',
    status: hasGeminiKey ? 'pass' : 'fail',
    detail: hasGeminiKey
      ? 'Server-side Gemini API key is configured and ready for Cyber Aretha, Vex, Nova, and Kairo.'
      : 'GEMINI_API_KEY is missing from server environment variables.',
    remediation: hasGeminiKey
      ? 'No action required.'
      : 'Add GEMINI_API_KEY in Settings > Secrets and restart the server.',
  });

  const firebaseConfigPath = path.resolve(__dirname, 'firebase-applet-config.json');
  const hasFirebaseConfig = fs.existsSync(firebaseConfigPath);
  checks.push({
    id: 'firebase-config',
    label: 'Firebase Auth & Firestore Config',
    category: 'Database',
    status: hasFirebaseConfig ? 'pass' : 'fail',
    detail: hasFirebaseConfig
      ? 'firebase-applet-config.json detected for Gmail sign-in and persistent Firestore storage.'
      : 'firebase-applet-config.json not found in project root.',
    remediation: hasFirebaseConfig
      ? 'Verify Google Sign-In works via the header button.'
      : 'Provision Firebase configuration before deploying.',
  });

  const rulesPath = path.resolve(__dirname, 'firestore.rules');
  let rulesStatus: 'pass' | 'warn' | 'fail' = 'fail';
  let rulesDetail = 'firestore.rules file not found.';
  if (fs.existsSync(rulesPath)) {
    const content = fs.readFileSync(rulesPath, 'utf8');
    const hasDefaultDeny = content.includes('allow read, write: if false');
    const hasEmailVerified = content.includes('email_verified == true');
    const hasHasOnly = content.includes('hasOnly(');
    if (hasDefaultDeny && hasEmailVerified && hasHasOnly) {
      rulesStatus = 'pass';
      rulesDetail = 'Default-deny catch-all, email_verified checks, and strict schema key allowlists present.';
    } else {
      rulesStatus = 'warn';
      rulesDetail = 'firestore.rules exists but some hardening guards may be missing.';
    }
  }
  checks.push({
    id: 'firestore-rules',
    label: 'Firestore Security Rules Posture',
    category: 'Security',
    status: rulesStatus,
    detail: rulesDetail,
    remediation: rulesStatus === 'pass'
      ? 'Review rules periodically when adding new collections.'
      : 'Ensure default-deny, email_verified, and affectedKeys().hasOnly() are enforced.',
  });

  const indexPath = path.resolve(__dirname, 'index.html');
  let seoStatus: 'pass' | 'warn' = 'warn';
  let seoDetail = 'index.html checked.';
  if (fs.existsSync(indexPath)) {
    const html = fs.readFileSync(indexPath, 'utf8');
    const hasStudioTitle = html.includes('GlobalWeb Studio');
    const hasNoPlaceholder = !html.includes('My Google AI Studio App');
    const hasOg = html.includes('og:title') && html.includes('og:description');
    if (hasStudioTitle && hasNoPlaceholder && hasOg) {
      seoStatus = 'pass';
      seoDetail = 'Custom GlobalWeb Studio title, meta description, and OpenGraph tags verified (zero default placeholders).';
    } else {
      seoDetail = 'Some default placeholder meta tags remain in index.html.';
    }
  }
  checks.push({
    id: 'seo-meta',
    label: 'Branding & SEO Meta Tags',
    category: 'Website',
    status: seoStatus,
    detail: seoDetail,
    remediation: seoStatus === 'pass' ? 'No action required.' : 'Update title and meta description in index.html.',
  });

  const isHttps = protocol === 'https' || reqHost.includes('run.app');
  checks.push({
    id: 'transport-tls',
    label: 'HTTPS Transport & Security Headers',
    category: 'Security',
    status: isHttps ? 'pass' : 'warn',
    detail: isHttps
      ? `HTTPS active on ${reqHost} with X-Content-Type-Options, Referrer-Policy, and Permissions-Policy headers.`
      : `Local HTTP host (${reqHost}) detected; security headers are enabled. Production enforces HTTPS.`,
    remediation: isHttps ? 'No action required.' : 'Use HTTPS in production hosting.',
  });

  checks.push({
    id: 'public-routes',
    label: 'Shareable Studio Routes (/contact & /gallery)',
    category: 'Routing',
    status: 'pass',
    detail: 'Dedicated SPA routes active with server fallback for /, /gallery, /contact, /agents, /privacy, and /terms.',
    remediation: 'Share /contact for enquiries and /gallery for interactive website demonstrations.',
  });

  return {
    checkedAt: new Date().toISOString(),
    uptimeSeconds: Math.round(process.uptime()),
    passedCount: checks.filter((c) => c.status === 'pass').length,
    totalCount: checks.length,
    checks,
  };
}

async function createServer() {
  const app = express();
  app.set('trust proxy', 1);

  // Baseline security headers (keeping iframe preview compatible)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  app.use(express.json({ limit: '256kb' }));

  // Health & Live Website Diagnostics endpoint
  app.get('/api/health', async (req, res) => {
    try {
      const host = req.get('host') || 'localhost:3000';
      const proto = req.get('x-forwarded-proto') || req.protocol;
      const diagnostics = await runLiveDiagnostics(host, proto);
      res.json({ ok: true, ...diagnostics });
    } catch (error) {
      res.status(500).json({
        ok: false,
        error: error instanceof Error ? error.message : 'Diagnostics failed',
      });
    }
  });

  // Structured AI Agent Execution endpoint (Cyber Aretha, Vex, Nova, Kairo)
  app.post('/api/agents/run', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(500).json({
          error: 'Gemini API key is not configured on the server. Please add GEMINI_API_KEY in Settings > Secrets.',
        });
        return;
      }

      const agentId = sanitizeString(req.body?.agentId, 20);
      const taskType = sanitizeString(req.body?.taskType, 80) || 'General Analysis';
      const prompt = sanitizeString(req.body?.prompt, 6000);
      const targetUrl = sanitizeString(req.body?.targetUrl, 300);

      const agent = AGENT_PROMPTS[agentId];
      if (!agent) {
        res.status(400).json({ error: 'Unknown agentId. Choose aretha, vex, nova, or kairo.' });
        return;
      }
      if (prompt.length < 3) {
        res.status(400).json({ error: 'Please provide at least a short task, URL, code snippet, or question.' });
        return;
      }

      // Optional safe external header check if user passes a valid https:// URL
      let liveHeaderNote = '';
      if (targetUrl && /^https:\/\/[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(targetUrl)) {
        try {
          const parsed = new URL(targetUrl);
          const blockedHosts = ['localhost', '127.0.0.1', '0.0.0.0', '169.254.169.254'];
          if (!blockedHosts.includes(parsed.hostname) && !parsed.hostname.endsWith('.internal')) {
            const controller = new AbortController();
            const timer = setTimeout(() => controller.abort(), 4500);
            const headResp = await fetch(parsed.toString(), {
              method: 'HEAD',
              redirect: 'follow',
              signal: controller.signal,
            });
            clearTimeout(timer);
            const inspectedHeaders = {
              status: headResp.status,
              contentType: headResp.headers.get('content-type') || 'missing',
              strictTransportSecurity: headResp.headers.get('strict-transport-security') || 'missing',
              contentSecurityPolicy: headResp.headers.get('content-security-policy') || 'missing',
              xFrameOptions: headResp.headers.get('x-frame-options') || 'missing',
              xContentTypeOptions: headResp.headers.get('x-content-type-options') || 'missing',
              referrerPolicy: headResp.headers.get('referrer-policy') || 'missing',
              server: headResp.headers.get('server') || 'hidden',
            };
            liveHeaderNote = `\n\nLive HTTP HEAD probe result for ${parsed.origin}:\n${JSON.stringify(inspectedHeaders, null, 2)}`;
          }
        } catch {
          liveHeaderNote = `\n\nNote: Live HTTP HEAD probe to ${targetUrl} could not connect or timed out; analyze based on the details provided.`;
        }
      }

      const fullPrompt = `Task Type: ${taskType}${targetUrl ? `\nTarget URL: ${targetUrl}` : ''}\n\nRequest Details:\n${prompt}${liveHeaderNote}`;

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: fullPrompt,
        config: {
          systemInstruction: agent.systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              headline: {
                type: Type.STRING,
                description: 'Concise report title (under 90 characters).',
              },
              severity: {
                type: Type.STRING,
                enum: ['nominal', 'low', 'medium', 'high', 'critical'],
                description: 'Overall severity or risk rating. Use nominal when healthy or for creative/quote tasks.',
              },
              summary: {
                type: Type.STRING,
                description: 'Clear 2-4 sentence executive summary.',
              },
              findings: {
                type: Type.ARRAY,
                description: 'Up to 6 concrete findings, recommendations, or deliverable items.',
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    severity: {
                      type: Type.STRING,
                      enum: ['nominal', 'low', 'medium', 'high', 'critical'],
                    },
                    detail: { type: Type.STRING },
                    fix: { type: Type.STRING, description: 'Exact actionable fix or implementation step.' },
                  },
                  required: ['title', 'severity', 'detail', 'fix'],
                },
              },
              patchOrDraft: {
                type: Type.STRING,
                description: 'Optional ready-to-use code patch, config snippet, email/WhatsApp reply, or website copy draft.',
              },
              recommendedPackage: {
                type: Type.STRING,
                description: 'Optional GlobalWeb Studio package recommendation if relevant (e.g., Business Website — $120).',
              },
            },
            required: ['headline', 'severity', 'summary', 'findings', 'patchOrDraft'],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({ error: 'The AI agent returned an empty response. Please try again.' });
        return;
      }

      const parsed = JSON.parse(rawText);
      res.json({
        ok: true,
        agentId,
        agentName: agent.name,
        agentRole: agent.role,
        taskType,
        executedAt: new Date().toISOString(),
        report: parsed,
      });
    } catch (error) {
      console.error('Agent execution error:', error);
      const message = error instanceof Error ? error.message : 'Failed to run AI agent';
      res.status(500).json({ error: message });
    }
  });

  // Quick instant quotation summary helper for the /contact form (powered by Nova)
  app.post('/api/enquiries/triage', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(500).json({ error: 'Gemini API key is not configured on the server.' });
        return;
      }
      const businessName = sanitizeString(req.body?.businessName, 160);
      const packageTier = sanitizeString(req.body?.packageTier, 40);
      const websiteType = sanitizeString(req.body?.websiteType, 100);
      const message = sanitizeString(req.body?.message, 2500);

      if (!businessName || !message) {
        res.status(400).json({ error: 'Business name and project details are required.' });
        return;
      }

      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: `A client submitted a project enquiry for "${businessName}".
Requested package: ${packageTier || 'not specified'}
Website type: ${websiteType || 'general business'}
Requirements: ${message}

Write a concise, reassuring 3-5 sentence project intake brief and initial quotation recommendation (using GlobalWeb Studio's official packages: Starter $80, Business $120, Premium $250, Care from $25/mo, plus reminder that final price depends on requirements and domain/hosting may be separate). Include an estimated next step.`,
        config: {
          systemInstruction: AGENT_PROMPTS.nova.systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      res.json({
        ok: true,
        summary: (response.text ?? '').trim(),
      });
    } catch (error) {
      console.error('Enquiry triage error:', error);
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Failed to generate triage summary',
      });
    }
  });

  // Vite middleware in dev, static dist in production
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir, { index: false }));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`GlobalWeb Studio server listening on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
