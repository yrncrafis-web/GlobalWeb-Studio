import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, LogOut, ChevronDown } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { STUDIO_CONTACT } from '../lib/studioData';

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, isAdmin, signingIn, authError, signInWithGmail, signOut, clearAuthError } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement | null>(null);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setMobileOpen(false);
    setAccountOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    function handleOutside(event: MouseEvent) {
      if (accountRef.current && !accountRef.current.contains(event.target as Node)) {
        setAccountOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleServicesClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (location.pathname === '/') {
      e.preventDefault();
      const target = document.getElementById('services');
      if (target) target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="min-h-screen flex flex-col bg-[#07090E] text-[#F4F6FA]">
      <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#07090E]/92 backdrop-blur-md">
        <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single clean wordmark */}
          <Link
            to="/"
            className="font-display text-lg font-bold tracking-tight text-white hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0"
          >
            {STUDIO_CONTACT.brand}
          </Link>

          {/* Zone 2: 4 concise single-line text links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300"
          >
            <Link
              to="/#services"
              onClick={handleServicesClick}
              className="hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-cyan-400/60"
            >
              Services
            </Link>
            <Link
              to="/gallery"
              className={`transition-colors whitespace-nowrap shrink-0 py-1 border-b ${
                isActive('/gallery')
                  ? 'text-white border-cyan-400'
                  : 'border-transparent hover:text-white hover:border-cyan-400/60'
              }`}
            >
              Gallery
            </Link>
            <Link
              to="/agents"
              className={`transition-colors whitespace-nowrap shrink-0 py-1 border-b ${
                isActive('/agents')
                  ? 'text-white border-cyan-400'
                  : 'border-transparent hover:text-white hover:border-cyan-400/60'
              }`}
            >
              AI Agents
            </Link>
            <Link
              to="/contact"
              className={`transition-colors whitespace-nowrap shrink-0 py-1 border-b ${
                isActive('/contact')
                  ? 'text-white border-cyan-400'
                  : 'border-transparent hover:text-white hover:border-cyan-400/60'
              }`}
            >
              Contact
            </Link>
          </nav>

          {/* Zone 3: Single primary action */}
          <div className="hidden md:flex items-center shrink-0" ref={accountRef}>
            {user ? (
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setAccountOpen((prev) => !prev)}
                  className="flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-white bg-[#131926] border border-white/15 rounded-lg hover:border-cyan-400/60 transition-colors whitespace-nowrap shrink-0"
                >
                  {user.photoURL ? (
                    <img
                      src={user.photoURL}
                      alt={user.displayName || 'Account'}
                      referrerPolicy="no-referrer"
                      className="w-5 h-5 rounded-full object-cover"
                    />
                  ) : (
                    <span className="w-5 h-5 rounded-full bg-cyan-400/20 text-cyan-300 flex items-center justify-center text-[11px] font-semibold">
                      {(user.displayName || user.email || 'U').charAt(0).toUpperCase()}
                    </span>
                  )}
                  <span className="max-w-[120px] truncate">
                    {user.displayName || user.email?.split('@')[0]}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </button>
                {accountOpen && (
                  <div className="absolute right-0 mt-2 w-64 rounded-xl bg-[#0D111A] border border-white/12 p-2 shadow-2xl">
                    <div className="px-3 py-2 border-b border-white/[0.08]">
                      <p className="text-xs font-medium text-white truncate">
                        {user.displayName || 'Gmail Account'}
                      </p>
                      <p className="text-xs text-slate-400 truncate mt-0.5">{user.email}</p>
                      {isAdmin && (
                        <p className="text-[11px] font-mono text-cyan-300 mt-1">
                          Studio Admin
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate('/agents')}
                      className="w-full text-left px-3 py-2 text-xs text-slate-200 hover:bg-white/[0.05] rounded-lg mt-1 transition-colors"
                    >
                      Open AI Agents Hub
                    </button>
                    <button
                      type="button"
                      onClick={() => navigate('/contact')}
                      className="w-full text-left px-3 py-2 text-xs text-slate-200 hover:bg-white/[0.05] rounded-lg transition-colors"
                    >
                      View My Enquiries
                    </button>
                    <button
                      type="button"
                      onClick={() => void signOut()}
                      className="w-full flex items-center gap-2 text-left px-3 py-2 text-xs text-rose-300 hover:bg-rose-500/10 rounded-lg mt-1 transition-colors"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      Sign out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <button
                type="button"
                disabled={signingIn}
                onClick={() => void signInWithGmail()}
                className="px-4 py-2 text-xs font-semibold text-[#07090E] bg-cyan-400 rounded-lg hover:bg-cyan-300 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {signingIn ? 'Signing in...' : 'Gmail Sign Up'}
              </button>
            )}
          </div>

          {/* Mobile Menu Trigger */}
          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden p-2 text-slate-200 hover:text-white rounded-lg border border-white/10"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Nav Drawer */}
        {mobileOpen && (
          <div className="md:hidden border-t border-white/[0.08] bg-[#0B0F17] px-6 py-4 space-y-2">
            <Link
              to="/#services"
              onClick={handleServicesClick}
              className="block py-2.5 text-sm text-slate-200 hover:text-white"
            >
              Services
            </Link>
            <Link to="/gallery" className="block py-2.5 text-sm text-slate-200 hover:text-white">
              Gallery
            </Link>
            <Link to="/agents" className="block py-2.5 text-sm text-slate-200 hover:text-white">
              AI Agents
            </Link>
            <Link to="/contact" className="block py-2.5 text-sm text-slate-200 hover:text-white">
              Contact
            </Link>
            <div className="pt-3 border-t border-white/[0.08]">
              {user ? (
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-white truncate">
                      {user.displayName || 'Signed in'}
                    </p>
                    <p className="text-xs text-slate-400 truncate">{user.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void signOut()}
                    className="px-3 py-2 text-xs font-medium text-rose-300 border border-rose-500/30 rounded-lg shrink-0"
                  >
                    Sign out
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={signingIn}
                  onClick={() => void signInWithGmail()}
                  className="w-full py-2.5 text-sm font-semibold text-[#07090E] bg-cyan-400 rounded-lg hover:bg-cyan-300 disabled:opacity-60"
                >
                  {signingIn ? 'Signing in...' : 'Gmail Sign Up'}
                </button>
              )}
            </div>
          </div>
        )}
      </header>

      {authError && (
        <div className="bg-rose-950/80 border-b border-rose-500/30 px-6 py-2.5 text-xs text-rose-200">
          <div className="max-w-[1200px] mx-auto flex items-center justify-between gap-4">
            <span>{authError}</span>
            <button
              type="button"
              onClick={clearAuthError}
              className="text-rose-100 underline hover:no-underline shrink-0"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      <main className="flex-1">{children}</main>

      <footer className="border-t border-white/[0.08] bg-[#06080C]">
        <div className="max-w-[1200px] mx-auto px-6 py-14">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
            <div className="md:col-span-5">
              <p className="font-display text-lg font-bold tracking-tight text-white">
                {STUDIO_CONTACT.brand}
              </p>
              <p className="mt-2 text-sm text-cyan-300/90">{STUDIO_CONTACT.tagline}</p>
              <p className="mt-3 text-sm text-slate-400 leading-relaxed max-w-sm">
                Professional Websites · Ecommerce Solutions · Digital Services. Helping businesses
                establish their online presence and grow with confidence.
              </p>
            </div>

            <div className="md:col-span-3 space-y-2.5 text-sm">
              <p className="text-xs font-medium text-slate-400">Navigation</p>
              <ul className="space-y-2 text-slate-300">
                <li>
                  <Link to="/" className="hover:text-white transition-colors">
                    Home
                  </Link>
                </li>
                <li>
                  <Link to="/gallery" className="hover:text-white transition-colors">
                    Project Gallery
                  </Link>
                </li>
                <li>
                  <Link to="/agents" className="hover:text-white transition-colors">
                    AI Agents &amp; Cyber Aretha
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-white transition-colors">
                    Contact Us
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-4 space-y-2.5 text-sm">
              <p className="text-xs font-medium text-slate-400">Direct Contact</p>
              <ul className="space-y-2 text-slate-300">
                <li>
                  <a
                    href={`mailto:${STUDIO_CONTACT.email}`}
                    className="hover:text-cyan-300 transition-colors break-all"
                  >
                    {STUDIO_CONTACT.email}
                  </a>
                </li>
                <li>
                  <a
                    href={STUDIO_CONTACT.whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="hover:text-cyan-300 transition-colors font-mono text-xs tabular-nums"
                  >
                    WhatsApp: {STUDIO_CONTACT.whatsappDisplay}
                  </a>
                </li>
                <li className="text-slate-400">{STUDIO_CONTACT.location}</li>
                <li className="text-slate-400">{STUDIO_CONTACT.hours}</li>
              </ul>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-white/[0.06] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
            <p>{STUDIO_CONTACT.copyright}</p>
            <div className="flex items-center gap-4 text-slate-400">
              <Link to="/privacy" className="hover:text-white transition-colors">
                Privacy Policy
              </Link>
              <span aria-hidden="true">·</span>
              <Link to="/terms" className="hover:text-white transition-colors">
                Terms and Conditions
              </Link>
              <span aria-hidden="true">·</span>
              <Link to="/contact" className="hover:text-white transition-colors">
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
