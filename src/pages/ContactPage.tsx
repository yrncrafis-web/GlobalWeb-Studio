import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Check,
  Copy,
  Mail,
  MessageSquare,
  Send,
  Trash2,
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
import { useAuth } from '../context/AuthContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { PRICING_PACKAGES, STUDIO_CONTACT } from '../lib/studioData';

type PackageTier = 'starter' | 'business' | 'premium' | 'care' | 'custom';
type EnquiryStatus = 'new' | 'in_review' | 'quoted' | 'completed';

interface EnquiryRecord {
  id: string;
  ownerId: string;
  clientName: string;
  clientEmail: string;
  whatsapp: string;
  businessName: string;
  packageTier: PackageTier;
  websiteType: string;
  message: string;
  status: EnquiryStatus;
  aiSummary: string;
  createdAtLabel: string;
}

const PACKAGE_LABELS: Record<PackageTier, string> = {
  starter: 'Starter Website — $80',
  business: 'Business Website — $120',
  premium: 'Premium Website — $250',
  care: 'Website Care — From $25/month',
  custom: 'Custom Solution',
};

const STATUS_LABELS: Record<EnquiryStatus, string> = {
  new: 'New',
  in_review: 'In Review',
  quoted: 'Quoted',
  completed: 'Completed',
};

export function ContactPage() {
  const { user, authReady, isAdmin, signingIn, signInWithGmail } = useAuth();
  const [searchParams] = useSearchParams();

  const initialPackage = (searchParams.get('package') as PackageTier) || 'business';
  const validInitialPackage: PackageTier = ['starter', 'business', 'premium', 'care', 'custom'].includes(
    initialPackage,
  )
    ? initialPackage
    : 'business';

  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [packageTier, setPackageTier] = useState<PackageTier>(validInitialPackage);
  const [websiteType, setWebsiteType] = useState(
    searchParams.get('type') || 'Business Website',
  );
  const [message, setMessage] = useState('');
  const [includeAiBrief, setIncludeAiBrief] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submittedConfirmation, setSubmittedConfirmation] = useState<{
    savedToCloud: boolean;
    aiSummary?: string;
    whatsappDirectUrl: string;
  } | null>(null);

  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedWhatsapp, setCopiedWhatsapp] = useState(false);

  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [loadingEnquiries, setLoadingEnquiries] = useState(false);

  const contactUrl = `${window.location.origin}/contact`;

  useEffect(() => {
    if (user) {
      setClientName((prev) => prev || user.displayName || '');
      setClientEmail(user.email || '');
    }
  }, [user]);

  const uid = user?.uid;
  useEffect(() => {
    if (!authReady || !uid || !user?.emailVerified) {
      setEnquiries([]);
      return;
    }
    setLoadingEnquiries(true);
    const colRef = collection(db, 'enquiries');
    const q = isAdmin
      ? query(colRef, limit(50))
      : query(colRef, where('ownerId', '==', uid), limit(30));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const list: EnquiryRecord[] = snapshot.docs.map((d) => {
          const data = d.data();
          const ts = data.createdAt?.toDate ? data.createdAt.toDate() : null;
          return {
            id: d.id,
            ownerId: String(data.ownerId || ''),
            clientName: String(data.clientName || ''),
            clientEmail: String(data.clientEmail || ''),
            whatsapp: String(data.whatsapp || ''),
            businessName: String(data.businessName || ''),
            packageTier: (data.packageTier as PackageTier) || 'custom',
            websiteType: String(data.websiteType || ''),
            message: String(data.message || ''),
            status: (data.status as EnquiryStatus) || 'new',
            aiSummary: String(data.aiSummary || ''),
            createdAtLabel: ts ? ts.toLocaleDateString() : 'Just now',
          };
        });
        setEnquiries(list);
        setLoadingEnquiries(false);
      },
      (error) => {
        setLoadingEnquiries(false);
        try {
          handleFirestoreError(error, OperationType.LIST, 'enquiries');
        } catch {
          // Structured error logged
        }
      },
    );

    return unsubscribe;
  }, [authReady, uid, user?.emailVerified, isAdmin]);

  const copyText = async (text: string, setter: (v: boolean) => void) => {
    try {
      await navigator.clipboard.writeText(text);
      setter(true);
      setTimeout(() => setter(false), 2000);
    } catch {
      setter(false);
    }
  };

  const buildWhatsappMessageUrl = () => {
    const body = [
      'Hello GlobalWeb Studio,',
      `Name: ${clientName.trim()}`,
      `Email: ${clientEmail.trim()}`,
      whatsapp.trim() ? `WhatsApp: ${whatsapp.trim()}` : '',
      `Business: ${businessName.trim()}`,
      `Package: ${PACKAGE_LABELS[packageTier]}`,
      `Website Type: ${websiteType.trim()}`,
      `Details: ${message.trim()}`,
    ]
      .filter(Boolean)
      .join('\n');
    return `https://wa.me/${STUDIO_CONTACT.whatsappDigits}?text=${encodeURIComponent(body)}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSubmittedConfirmation(null);

    const cleanName = clientName.trim().slice(0, 120);
    const cleanEmail = clientEmail.trim().slice(0, 200);
    const cleanWhatsapp = whatsapp.trim().slice(0, 40);
    const cleanBusiness = businessName.trim().slice(0, 160);
    const cleanType = websiteType.trim().slice(0, 100);
    const cleanMessage = message.trim().slice(0, 3000);

    if (!cleanName || !cleanBusiness) {
      setFormError('Please provide your name and business name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (cleanMessage.length < 5) {
      setFormError('Please describe your project requirements (at least 5 characters).');
      return;
    }

    setSubmitting(true);
    let aiSummary = '';

    try {
      if (includeAiBrief) {
        const triageResp = await fetch('/api/enquiries/triage', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            businessName: cleanBusiness,
            packageTier: PACKAGE_LABELS[packageTier],
            websiteType: cleanType,
            message: cleanMessage,
          }),
        });
        if (triageResp.ok) {
          const data = (await triageResp.json()) as { summary?: string };
          aiSummary = (data.summary || '').slice(0, 2500);
        }
      }

      const whatsappDirectUrl = buildWhatsappMessageUrl();

      if (user && user.emailVerified) {
        await addDoc(collection(db, 'enquiries'), {
          ownerId: user.uid,
          clientName: cleanName,
          clientEmail: cleanEmail,
          whatsapp: cleanWhatsapp,
          businessName: cleanBusiness,
          packageTier,
          websiteType: cleanType,
          message: cleanMessage,
          status: 'new',
          aiSummary,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });

        setSubmittedConfirmation({
          savedToCloud: true,
          aiSummary,
          whatsappDirectUrl,
        });
        setBusinessName('');
        setMessage('');
      } else {
        setSubmittedConfirmation({
          savedToCloud: false,
          aiSummary,
          whatsappDirectUrl,
        });
      }
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : 'Unable to submit enquiry right now.',
      );
      if (user) {
        try {
          handleFirestoreError(error, OperationType.CREATE, 'enquiries');
        } catch {
          // Structured error logged
        }
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (id: string, nextStatus: EnquiryStatus) => {
    if (!isAdmin) return;
    try {
      await updateDoc(doc(db, 'enquiries', id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.UPDATE, `enquiries/${id}`);
      } catch {
        // Logged
      }
    }
  };

  const handleDeleteEnquiry = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'enquiries', id));
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.DELETE, `enquiries/${id}`);
      } catch {
        // Logged
      }
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-14 lg:py-20">
      {/* Header + Shareable Contact URL */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-10 border-b border-white/[0.08]">
        <div>
          <p className="text-xs font-medium text-cyan-300">Contact GlobalWeb Studio</p>
          <h1 className="mt-3 text-3xl lg:text-5xl font-bold tracking-tight text-white">
            Let&apos;s Build Something Great Together.
          </h1>
          <p className="mt-4 text-sm text-slate-300 max-w-2xl leading-relaxed">
            Ready to take your business online? Tell us about your project. Whether you need a
            business website, an online shop, a restaurant website, or a complete digital solution,
            we are ready to hear from you.
          </p>
        </div>

        <div className="shrink-0 w-full lg:w-auto">
          <p className="text-xs text-slate-400 mb-2">Direct shareable contact URL</p>
          <div className="flex items-center gap-2 bg-[#0D111A] border border-white/12 rounded-lg p-1.5 pl-3">
            <span className="font-mono text-xs text-slate-200 truncate max-w-[260px] sm:max-w-[320px]">
              {contactUrl}
            </span>
            <button
              type="button"
              onClick={() => void copyText(contactUrl, setCopiedUrl)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white/[0.08] hover:bg-white/[0.14] text-white rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedUrl ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedUrl ? 'Copied' : 'Copy URL'}
            </button>
          </div>
        </div>
      </div>

      {/* Main 2-Column Layout */}
      <div className="mt-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left: Direct Contact Details */}
        <aside className="lg:col-span-4 space-y-8">
          <div className="rounded-xl bg-[#0D111A] border border-white/[0.08] p-6 space-y-6">
            <div>
              <h2 className="text-base font-semibold text-white">Get in Touch</h2>
              <p className="mt-1 text-xs text-slate-400">
                Tell us about your business and what you want to achieve. We will discuss your
                requirements and provide a suitable quotation.
              </p>
            </div>

            <dl className="space-y-4 text-sm pt-4 border-t border-white/[0.08]">
              <div>
                <dt className="text-xs text-slate-400">Business Email</dt>
                <dd className="mt-1">
                  <a
                    href={`mailto:${STUDIO_CONTACT.email}`}
                    className="text-white hover:text-cyan-300 transition-colors break-all font-medium"
                  >
                    {STUDIO_CONTACT.email}
                  </a>
                </dd>
              </div>

              <div>
                <dt className="text-xs text-slate-400">WhatsApp</dt>
                <dd className="mt-1 font-mono text-sm text-white tabular-nums">
                  {STUDIO_CONTACT.whatsappDisplay}
                </dd>
              </div>

              <div>
                <dt className="text-xs text-slate-400">Location</dt>
                <dd className="mt-1 text-slate-200">{STUDIO_CONTACT.location}</dd>
              </div>

              <div>
                <dt className="text-xs text-slate-400">Availability</dt>
                <dd className="mt-1 text-slate-200">{STUDIO_CONTACT.hours}</dd>
              </div>
            </dl>

            <div className="pt-4 border-t border-white/[0.08] space-y-2.5">
              <a
                href={STUDIO_CONTACT.whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold bg-white/[0.08] hover:bg-white/[0.14] text-white rounded-lg transition-colors"
              >
                <MessageSquare className="w-3.5 h-3.5 text-cyan-300" />
                Open WhatsApp Chat
              </a>
              <button
                type="button"
                onClick={() => void copyText(STUDIO_CONTACT.whatsappUrl, setCopiedWhatsapp)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium text-slate-300 hover:text-white border border-white/10 rounded-lg transition-colors cursor-pointer"
              >
                {copiedWhatsapp ? (
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
                {copiedWhatsapp ? 'WhatsApp Link Copied' : 'Copy WhatsApp Link'}
              </button>
              <a
                href={`mailto:${STUDIO_CONTACT.email}?subject=${encodeURIComponent('Website Project Enquiry — GlobalWeb Studio')}`}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 text-xs font-medium text-slate-300 hover:text-white border border-white/10 rounded-lg transition-colors"
              >
                <Mail className="w-3.5 h-3.5" />
                Send Direct Email
              </a>
            </div>
          </div>

          <div className="p-6 rounded-xl bg-[#0D111A] border border-white/[0.08]">
            <h3 className="text-sm font-semibold text-white">Package Reference</h3>
            <ul className="mt-4 divide-y divide-white/[0.06] text-xs">
              {PRICING_PACKAGES.map((pkg) => (
                <li key={pkg.id} className="py-2.5 flex items-center justify-between gap-2">
                  <span className="text-slate-300">{pkg.name}</span>
                  <span className="font-mono text-white tabular-nums">
                    {pkg.price}
                    {pkg.id === 'care' ? '/mo' : ''}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-[11px] text-slate-500 leading-relaxed">
              Domain registration, hosting, payment processing, and third-party tools may carry
              separate costs.
            </p>
          </div>
        </aside>

        {/* Right: Custom Contact & Project Quotation Form */}
        <div className="lg:col-span-8">
          <div className="rounded-xl bg-[#0D111A] border border-white/[0.08] p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/[0.08]">
              <div>
                <h2 className="text-xl font-semibold text-white">Start Your Project Today</h2>
                <p className="mt-1 text-xs text-slate-400">
                  {user
                    ? `Signed in with Gmail as ${user.email}. Your enquiry saves directly to your client dashboard.`
                    : 'Sign up with Gmail to save & track your enquiry, or prepare an instant quote brief below.'}
                </p>
              </div>
              {!user && (
                <button
                  type="button"
                  disabled={signingIn}
                  onClick={() => void signInWithGmail()}
                  className="px-4 py-2 text-xs font-semibold text-[#07090E] bg-cyan-400 rounded-lg hover:bg-cyan-300 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  {signingIn ? 'Signing in...' : 'Sign in with Gmail'}
                </button>
              )}
            </div>

            {formError && (
              <div className="mt-6 p-3.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-xs text-rose-200">
                {formError}
              </div>
            )}

            {submittedConfirmation && (
              <div className="mt-6 p-5 rounded-xl bg-emerald-500/10 border border-emerald-400/30 space-y-3">
                <p className="text-sm font-semibold text-emerald-200">
                  {submittedConfirmation.savedToCloud
                    ? 'Enquiry saved to GlobalWeb Studio.'
                    : 'Project brief prepared.'}
                </p>
                <p className="text-xs text-slate-200 leading-relaxed">
                  {submittedConfirmation.savedToCloud
                    ? 'We have logged your project details below. You can also send a quick message on WhatsApp for faster appointment scheduling.'
                    : 'Sign in with Gmail above to save your enquiry to the database, or send it directly via WhatsApp or email now.'}
                </p>
                {submittedConfirmation.aiSummary && (
                  <div className="pt-3 border-t border-emerald-400/20">
                    <p className="text-xs font-medium text-cyan-300">
                      Instant Intake Brief from Nova (AI Quotation Agent)
                    </p>
                    <p className="mt-1.5 text-xs text-slate-200 leading-relaxed whitespace-pre-wrap">
                      {submittedConfirmation.aiSummary}
                    </p>
                  </div>
                )}
                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <a
                    href={submittedConfirmation.whatsappDirectUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-cyan-400 text-[#07090E] rounded-lg hover:bg-cyan-300"
                  >
                    Send Copy on WhatsApp
                  </a>
                  <Link
                    to="/gallery"
                    className="text-xs text-slate-300 hover:text-white underline underline-offset-4"
                  >
                    Browse Project Gallery
                  </Link>
                </div>
              </div>
            )}

            <form onSubmit={(e) => void handleSubmit(e)} className="mt-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="clientName" className="block text-xs font-medium text-slate-300 mb-1.5">
                    Your Name
                  </label>
                  <input
                    id="clientName"
                    type="text"
                    required
                    maxLength={120}
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Jane Mwangi"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#07090E] border border-white/12 rounded-lg text-white placeholder:text-slate-500 focus:border-cyan-400"
                  />
                </div>
                <div>
                  <label htmlFor="clientEmail" className="block text-xs font-medium text-slate-300 mb-1.5">
                    Email Address
                  </label>
                  <input
                    id="clientEmail"
                    type="email"
                    required
                    maxLength={200}
                    value={clientEmail}
                    onChange={(e) => setClientEmail(e.target.value)}
                    placeholder="you@gmail.com"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#07090E] border border-white/12 rounded-lg text-white placeholder:text-slate-500 focus:border-cyan-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="businessName" className="block text-xs font-medium text-slate-300 mb-1.5">
                    Business Name
                  </label>
                  <input
                    id="businessName"
                    type="text"
                    required
                    maxLength={160}
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="e.g., Coastal Breeze Hotel"
                    className="w-full px-3.5 py-2.5 text-sm bg-[#07090E] border border-white/12 rounded-lg text-white placeholder:text-slate-500 focus:border-cyan-400"
                  />
                </div>
                <div>
                  <label htmlFor="whatsapp" className="block text-xs font-medium text-slate-300 mb-1.5">
                    WhatsApp Number (optional)
                  </label>
                  <input
                    id="whatsapp"
                    type="tel"
                    maxLength={40}
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                    placeholder="+254 ..."
                    className="w-full px-3.5 py-2.5 text-sm bg-[#07090E] border border-white/12 rounded-lg text-white placeholder:text-slate-500 font-mono focus:border-cyan-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="packageTier" className="block text-xs font-medium text-slate-300 mb-1.5">
                    Preferred Package
                  </label>
                  <select
                    id="packageTier"
                    value={packageTier}
                    onChange={(e) => setPackageTier(e.target.value as PackageTier)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#07090E] border border-white/12 rounded-lg text-white focus:border-cyan-400"
                  >
                    <option value="starter">Starter Website — $80 (up to 3 pages)</option>
                    <option value="business">Business Website — $120 (up to 5 pages)</option>
                    <option value="premium">Premium Website — $250 (up to 8 pages)</option>
                    <option value="care">Website Care — From $25/month</option>
                    <option value="custom">Custom Solution / Quotation</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="websiteType" className="block text-xs font-medium text-slate-300 mb-1.5">
                    Website Type
                  </label>
                  <select
                    id="websiteType"
                    value={websiteType}
                    onChange={(e) => setWebsiteType(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#07090E] border border-white/12 rounded-lg text-white focus:border-cyan-400"
                  >
                    <option value="Business Website">Business Website</option>
                    <option value="Ecommerce / Online Shop">Ecommerce / Online Shop</option>
                    <option value="Restaurant Website">Restaurant Website</option>
                    <option value="Hotel Website">Hotel Website</option>
                    <option value="Landing Page">Landing Page</option>
                    <option value="Cyberpunk / Tech Website">Cyberpunk / Tech Website</option>
                    <option value="Website Maintenance">Website Maintenance</option>
                    <option value="Social Media Design">Social Media Design</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="message" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Project Details &amp; Goals
                </label>
                <textarea
                  id="message"
                  required
                  rows={5}
                  maxLength={3000}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Share the pages you need, products/services, timeline, and any design preferences..."
                  className="w-full px-3.5 py-2.5 text-sm bg-[#07090E] border border-white/12 rounded-lg text-white placeholder:text-slate-500 focus:border-cyan-400"
                />
              </div>

              <label className="flex items-start gap-2.5 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeAiBrief}
                  onChange={(e) => setIncludeAiBrief(e.target.checked)}
                  className="mt-0.5 accent-cyan-400"
                />
                <span>
                  Have <span className="text-white font-medium">Nova (AI Quotation Agent)</span>{' '}
                  generate an instant project summary and package recommendation when submitting.
                </span>
              </label>

              <div className="pt-2 flex flex-wrap items-center gap-4">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-[#07090E] bg-cyan-400 rounded-lg hover:bg-cyan-300 disabled:opacity-60 transition-colors cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  {submitting
                    ? 'Submitting...'
                    : user
                      ? 'Submit & Save Enquiry'
                      : 'Prepare Enquiry & Instant Quote'}
                </button>
                <span className="text-xs text-slate-500">
                  Response hours: Monday–Saturday, by appointment.
                </span>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Saved Enquiries Section (for signed-in Gmail clients & Studio Admin) */}
      {user && (
        <section className="mt-16 pt-12 border-t border-white/[0.08]">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
            <div>
              <h2 className="text-xl font-semibold text-white">
                {isAdmin ? 'All Studio Client Enquiries' : 'Your Submitted Enquiries'}
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                {isAdmin
                  ? 'Admin view · Update enquiry statuses and review AI quotation summaries.'
                  : 'Private to your verified Gmail account.'}
              </p>
            </div>
            <span className="font-mono text-xs text-slate-400 tabular-nums">
              {enquiries.length} total
            </span>
          </div>

          {loadingEnquiries ? (
            <div className="mt-6 space-y-3">
              <div className="h-20 rounded-xl bg-[#0D111A] border border-white/[0.06] animate-pulse" />
              <div className="h-20 rounded-xl bg-[#0D111A] border border-white/[0.06] animate-pulse" />
            </div>
          ) : enquiries.length === 0 ? (
            <p className="mt-6 p-6 rounded-xl bg-[#0D111A] border border-white/[0.08] text-xs text-slate-400">
              No saved enquiries yet. Submit the form above to create your first project request.
            </p>
          ) : (
            <div className="mt-6 space-y-4">
              {enquiries.map((item) => (
                <article
                  key={item.id}
                  className="p-6 rounded-xl bg-[#0D111A] border border-white/[0.08] space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="text-base font-semibold text-white">{item.businessName}</h3>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {item.clientName} · {item.clientEmail}
                        {item.whatsapp ? ` · ${item.whatsapp}` : ''} · {item.createdAtLabel}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-xs font-mono text-cyan-300">
                        {PACKAGE_LABELS[item.packageTier]}
                      </span>
                      {isAdmin ? (
                        <select
                          aria-label={`Status for ${item.businessName}`}
                          value={item.status}
                          onChange={(e) =>
                            void handleStatusChange(item.id, e.target.value as EnquiryStatus)
                          }
                          className="px-2.5 py-1 text-xs bg-[#07090E] border border-white/15 rounded-md text-white"
                        >
                          <option value="new">New</option>
                          <option value="in_review">In Review</option>
                          <option value="quoted">Quoted</option>
                          <option value="completed">Completed</option>
                        </select>
                      ) : (
                        <span className="text-xs text-slate-300">
                          Status: {STATUS_LABELS[item.status]}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => void handleDeleteEnquiry(item.id)}
                        aria-label={`Delete enquiry for ${item.businessName}`}
                        className="p-1.5 text-slate-500 hover:text-rose-300 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <p className="text-sm text-slate-300 leading-relaxed">{item.message}</p>
                  {item.aiSummary && (
                    <div className="pt-3 border-t border-white/[0.06]">
                      <p className="text-xs font-medium text-cyan-300">Nova AI Brief</p>
                      <p className="mt-1 text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">
                        {item.aiSummary}
                      </p>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
