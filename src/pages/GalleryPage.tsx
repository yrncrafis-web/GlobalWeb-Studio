import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Check,
  Copy,
  ExternalLink,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import { ResilientImage } from '../components/ResilientImage';
import { useAuth } from '../context/AuthContext';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { DEMO_PROJECTS, DemoProject } from '../lib/studioData';

type CategoryFilter = 'all' | 'restaurant' | 'hotel' | 'ecommerce' | 'business' | 'cyberpunk';

interface PublishedProject {
  id: string;
  title: string;
  category: 'restaurant' | 'hotel' | 'ecommerce' | 'business' | 'cyberpunk';
  summary: string;
  liveUrl: string;
  isPublished: boolean;
}

export function GalleryPage() {
  const { user, isAdmin } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [filter, setFilter] = useState<CategoryFilter>('all');
  const [activeDemo, setActiveDemo] = useState<DemoProject | null>(null);
  const [copiedUrl, setCopiedUrl] = useState(false);

  const [published, setPublished] = useState<PublishedProject[]>([]);
  const [loadingPublished, setLoadingPublished] = useState(true);
  const [showPublishForm, setShowPublishForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<PublishedProject['category']>('business');
  const [newSummary, setNewSummary] = useState('');
  const [newLiveUrl, setNewLiveUrl] = useState('');
  const [savingProject, setSavingProject] = useState(false);
  const [publishError, setPublishError] = useState<string | null>(null);

  const galleryUrl = `${window.location.origin}/gallery`;

  useEffect(() => {
    const demoParam = searchParams.get('demo');
    if (demoParam) {
      const match = DEMO_PROJECTS.find((d) => d.id === demoParam);
      if (match) setActiveDemo(match);
    }
  }, [searchParams]);

  useEffect(() => {
    let mounted = true;
    async function loadPublished() {
      setLoadingPublished(true);
      try {
        const q = query(
          collection(db, 'showcaseProjects'),
          where('isPublished', '==', true),
          limit(24),
        );
        const snap = await getDocs(q);
        if (!mounted) return;
        const rows: PublishedProject[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            title: String(data.title || ''),
            category: data.category || 'business',
            summary: String(data.summary || ''),
            liveUrl: String(data.liveUrl || ''),
            isPublished: Boolean(data.isPublished),
          };
        });
        setPublished(rows);
      } catch (error) {
        console.error('Could not load published projects:', error);
      } finally {
        if (mounted) setLoadingPublished(false);
      }
    }
    void loadPublished();
    return () => {
      mounted = false;
    };
  }, []);

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(galleryUrl);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      setCopiedUrl(false);
    }
  };

  const openDemo = (demo: DemoProject) => {
    setActiveDemo(demo);
    setSearchParams({ demo: demo.id });
  };

  const closeDemo = () => {
    setActiveDemo(null);
    setSearchParams({});
  };

  const handlePublishProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !isAdmin) return;
    setPublishError(null);

    const title = newTitle.trim().slice(0, 120);
    const summary = newSummary.trim().slice(0, 600);
    const liveUrl = newLiveUrl.trim().slice(0, 300);

    if (title.length < 2 || summary.length < 5) {
      setPublishError('Please enter a project title and short summary (at least 5 characters).');
      return;
    }
    if (liveUrl && !/^https?:\/\//i.test(liveUrl)) {
      setPublishError('Live URL must start with https:// or http://');
      return;
    }

    setSavingProject(true);
    try {
      const ref = await addDoc(collection(db, 'showcaseProjects'), {
        authorId: user.uid,
        title,
        category: newCategory,
        summary,
        liveUrl,
        isPublished: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setPublished((prev) => [
        { id: ref.id, title, category: newCategory, summary, liveUrl, isPublished: true },
        ...prev,
      ]);
      setNewTitle('');
      setNewSummary('');
      setNewLiveUrl('');
      setShowPublishForm(false);
    } catch (error) {
      setPublishError(error instanceof Error ? error.message : 'Unable to publish project.');
      try {
        handleFirestoreError(error, OperationType.CREATE, 'showcaseProjects');
      } catch {
        // Logged structured error
      }
    } finally {
      setSavingProject(false);
    }
  };

  const handleDeleteProject = async (projectId: string) => {
    if (!isAdmin) return;
    try {
      await deleteDoc(doc(db, 'showcaseProjects', projectId));
      setPublished((prev) => prev.filter((p) => p.id !== projectId));
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.DELETE, `showcaseProjects/${projectId}`);
      } catch {
        // Logged
      }
    }
  };

  const filteredDemos =
    filter === 'all' ? DEMO_PROJECTS : DEMO_PROJECTS.filter((d) => d.category === filter);

  const filteredPublished =
    filter === 'all' ? published : published.filter((p) => p.category === filter);

  const filterButtons: Array<{ value: CategoryFilter; label: string }> = [
    { value: 'all', label: 'All Projects' },
    { value: 'restaurant', label: 'Restaurant' },
    { value: 'hotel', label: 'Hotel' },
    { value: 'ecommerce', label: 'Online Shop' },
    { value: 'business', label: 'Business' },
  ];

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-14 lg:py-20">
      {/* Header & Shareable URL Bar */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-10 border-b border-white/[0.08]">
        <div>
          <p className="text-xs font-medium text-cyan-300">Project Gallery</p>
          <h1 className="mt-3 text-3xl lg:text-5xl font-bold tracking-tight text-white">
            Creative Solutions. Professional Results.
          </h1>
          <p className="mt-4 text-sm text-slate-300 max-w-2xl leading-relaxed">
            Explore our interactive website design demonstrations across restaurants, hotels, online
            shops, and growing businesses. Click any card to inspect a live layout preview.
          </p>
        </div>

        <div className="shrink-0 w-full lg:w-auto">
          <p className="text-xs text-slate-400 mb-2">Direct shareable gallery URL</p>
          <div className="flex items-center gap-2 bg-[#0D111A] border border-white/12 rounded-lg p-1.5 pl-3">
            <span className="font-mono text-xs text-slate-200 truncate max-w-[260px] sm:max-w-[320px]">
              {galleryUrl}
            </span>
            <button
              type="button"
              onClick={() => void handleCopyUrl()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-white/[0.08] hover:bg-white/[0.14] text-white rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedUrl ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedUrl ? 'Copied' : 'Copy URL'}
            </button>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#0D111A] border border-white/[0.08] rounded-lg">
          {filterButtons.map((btn) => (
            <button
              key={btn.value}
              type="button"
              onClick={() => setFilter(btn.value)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filter === btn.value
                  ? 'bg-cyan-400 text-[#07090E]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>

        <Link
          to="/contact"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-300 hover:text-cyan-200 whitespace-nowrap"
        >
          Request a custom project
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Demonstration Projects Grid */}
      <section className="mt-10">
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 mb-6">
          <h2 className="text-xl font-semibold text-white">Interactive Website Demonstrations</h2>
          <p className="text-xs text-slate-400">
            Demonstration project concepts · Click to preview
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredDemos.map((demo) => (
            <article
              key={demo.id}
              className="rounded-xl overflow-hidden bg-[#0D111A] border border-white/[0.08] flex flex-col justify-between"
            >
              <div>
                <button
                  type="button"
                  onClick={() => openDemo(demo)}
                  className="block w-full aspect-[16/10] overflow-hidden bg-[#07090E] text-left cursor-pointer group"
                >
                  <ResilientImage
                    src={demo.image}
                    alt={demo.title}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                </button>
                <div className="p-6">
                  <p className="text-xs text-slate-400">
                    {demo.categoryLabel} · {demo.pagesLabel} · {demo.demoBrand}
                  </p>
                  <h3 className="mt-2 text-xl font-semibold text-white">{demo.title}</h3>
                  <p className="mt-2 text-sm text-slate-300 leading-relaxed">{demo.summary}</p>
                  <ul className="mt-4 space-y-1.5 text-xs text-slate-400">
                    {demo.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="px-6 pb-6 pt-4 border-t border-white/[0.06] flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => openDemo(demo)}
                  className="px-4 py-2 text-xs font-semibold bg-cyan-400 text-[#07090E] rounded-lg hover:bg-cyan-300 transition-colors cursor-pointer"
                >
                  Open Live Demo
                </button>
                <Link
                  to={`/contact?package=${demo.recommendedTier}&type=${encodeURIComponent(demo.title.replace(' Demo', ''))}`}
                  className="text-xs font-medium text-slate-300 hover:text-white inline-flex items-center gap-1"
                >
                  Build similar site
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>

        <p className="mt-6 text-xs text-slate-500">
          Notice: These are demonstration project descriptions created to show layout quality and
          structure. Only completed work and genuine client projects are published below as actual
          portfolio achievements.
        </p>
      </section>

      {/* Completed Client Projects (Firestore-backed) */}
      <section className="mt-16 pt-12 border-t border-white/[0.08]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold text-white">Completed Client Projects</h2>
            <p className="mt-1 text-xs text-slate-400">
              Verified client deliveries published by GlobalWeb Studio.
            </p>
          </div>
          {isAdmin && (
            <button
              type="button"
              onClick={() => setShowPublishForm((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-white/[0.08] hover:bg-white/[0.14] text-white border border-white/12 rounded-lg transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              {showPublishForm ? 'Cancel' : 'Publish Client Project'}
            </button>
          )}
        </div>

        {isAdmin && showPublishForm && (
          <form
            onSubmit={(e) => void handlePublishProject(e)}
            className="mt-6 p-6 rounded-xl bg-[#0D111A] border border-cyan-400/30 space-y-4"
          >
            <h3 className="text-sm font-semibold text-white">Add Completed Client Project</h3>
            {publishError && (
              <p className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/25 rounded-lg p-3">
                {publishError}
              </p>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-slate-300 mb-1.5">Project title</label>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g., Savannah Bistro Nairobi"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#07090E] border border-white/12 rounded-lg text-white placeholder:text-slate-500"
                />
              </div>
              <div>
                <label className="block text-xs text-slate-300 mb-1.5">Category</label>
                <select
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value as PublishedProject['category'])}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#07090E] border border-white/12 rounded-lg text-white"
                >
                  <option value="restaurant">Restaurant</option>
                  <option value="hotel">Hotel</option>
                  <option value="ecommerce">Ecommerce</option>
                  <option value="business">Business</option>
                  <option value="cyberpunk">Cyberpunk / Tech</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1.5">Live website URL (optional)</label>
              <input
                type="url"
                maxLength={300}
                value={newLiveUrl}
                onChange={(e) => setNewLiveUrl(e.target.value)}
                placeholder="https://example.com"
                className="w-full px-3.5 py-2.5 text-sm bg-[#07090E] border border-white/12 rounded-lg text-white placeholder:text-slate-500"
              />
            </div>
            <div>
              <label className="block text-xs text-slate-300 mb-1.5">Project summary</label>
              <textarea
                required
                rows={3}
                maxLength={600}
                value={newSummary}
                onChange={(e) => setNewSummary(e.target.value)}
                placeholder="Describe what was built and delivered for the client..."
                className="w-full px-3.5 py-2.5 text-sm bg-[#07090E] border border-white/12 rounded-lg text-white placeholder:text-slate-500"
              />
            </div>
            <button
              type="submit"
              disabled={savingProject}
              className="px-4 py-2 text-xs font-semibold bg-cyan-400 text-[#07090E] rounded-lg hover:bg-cyan-300 disabled:opacity-60 cursor-pointer"
            >
              {savingProject ? 'Publishing...' : 'Publish to Gallery'}
            </button>
          </form>
        )}

        {loadingPublished ? (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-36 rounded-xl bg-[#0D111A] border border-white/[0.06] animate-pulse"
              />
            ))}
          </div>
        ) : filteredPublished.length === 0 ? (
          <div className="mt-6 p-8 rounded-xl bg-[#0D111A] border border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-white">No completed client listings yet</p>
              <p className="mt-1 text-xs text-slate-400 max-w-lg">
                We only publish verified, client-approved websites here. Start your project today or
                explore the interactive demonstrations above.
              </p>
            </div>
            <Link
              to="/contact"
              className="px-4 py-2 text-xs font-semibold bg-white/[0.08] hover:bg-white/[0.14] text-white rounded-lg whitespace-nowrap shrink-0"
            >
              Start Your Project
            </Link>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
            {filteredPublished.map((proj) => (
              <article
                key={proj.id}
                className="p-6 rounded-xl bg-[#0D111A] border border-white/[0.08] flex flex-col justify-between"
              >
                <div>
                  <p className="text-xs text-cyan-300 capitalize">{proj.category} · Completed</p>
                  <h3 className="mt-2 text-base font-semibold text-white">{proj.title}</h3>
                  <p className="mt-2 text-xs text-slate-300 leading-relaxed">{proj.summary}</p>
                </div>
                <div className="mt-5 pt-4 border-t border-white/[0.06] flex items-center justify-between gap-2">
                  {proj.liveUrl ? (
                    <a
                      href={proj.liveUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-cyan-300 hover:text-cyan-200"
                    >
                      Visit site
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <span className="text-xs text-slate-500">Client private handover</span>
                  )}
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => void handleDeleteProject(proj.id)}
                      aria-label={`Delete ${proj.title}`}
                      className="p-1.5 text-slate-400 hover:text-rose-300 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Interactive Demo Preview Modal */}
      {activeDemo && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={activeDemo.title}
        >
          <div className="w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-xl bg-[#0B0F18] border border-white/15 shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between gap-4 px-6 py-4 bg-[#0B0F18]/95 border-b border-white/10">
              <div className="min-w-0">
                <p className="text-xs text-cyan-300">
                  Interactive Demo Preview · {activeDemo.demoBrand}
                </p>
                <h3 className="text-base font-semibold text-white truncate">{activeDemo.title}</h3>
              </div>
              <button
                type="button"
                onClick={closeDemo}
                aria-label="Close demo preview"
                className="p-2 text-slate-300 hover:text-white rounded-lg border border-white/10 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Mock Browser Frame Header */}
              <div className="rounded-xl overflow-hidden border border-white/10 bg-[#07090E]">
                <div className="px-4 py-2.5 bg-[#101623] border-b border-white/[0.08] flex items-center justify-between text-xs text-slate-400">
                  <span className="font-semibold text-white">{activeDemo.demoBrand}</span>
                  <div className="hidden sm:flex items-center gap-4 text-[11px]">
                    <span>Overview</span>
                    <span>Offerings</span>
                    <span>Gallery</span>
                    <span>Contact</span>
                  </div>
                </div>

                <div className="relative h-64 sm:h-72">
                  <ResilientImage
                    src={activeDemo.image}
                    alt={activeDemo.demoBrand}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#07090E] via-[#07090E]/45 to-transparent" />
                  <div className="absolute bottom-6 left-6 right-6">
                    <h4 className="text-2xl sm:text-3xl font-bold text-white">
                      {activeDemo.previewHeadline}
                    </h4>
                    <p className="mt-1.5 text-xs sm:text-sm text-slate-200 max-w-xl">
                      {activeDemo.previewSubtext}
                    </p>
                  </div>
                </div>

                <div className="p-6 divide-y divide-white/[0.08]">
                  {activeDemo.previewItems.map((item) => (
                    <div
                      key={item.label}
                      className="py-3.5 flex items-baseline justify-between gap-4"
                    >
                      <div>
                        <p className="text-sm font-medium text-white">{item.label}</p>
                        <p className="text-xs text-slate-400 mt-0.5">{item.meta}</p>
                      </div>
                      {item.price && (
                        <span className="font-mono text-sm text-cyan-300 tabular-nums shrink-0">
                          {item.price}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                <p className="text-xs text-slate-400">
                  Demonstration preview only. Copy, pricing, images, and pages are customized to
                  your business.
                </p>
                <Link
                  to={`/contact?package=${activeDemo.recommendedTier}&type=${encodeURIComponent(activeDemo.title.replace(' Demo', ''))}`}
                  onClick={closeDemo}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-semibold bg-cyan-400 text-[#07090E] rounded-lg hover:bg-cyan-300 transition-colors whitespace-nowrap shrink-0"
                >
                  Request This Layout
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
