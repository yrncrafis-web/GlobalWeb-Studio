import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown, Check } from 'lucide-react';
import { ResilientImage } from '../components/ResilientImage';
import {
  DEMO_PROJECTS,
  PRICING_PACKAGES,
  PROCESS_STEPS,
  STUDIO_CONTACT,
  STUDIO_FAQS,
  STUDIO_IMAGES,
  STUDIO_SERVICES,
  STUDIO_VALUES,
  WHY_CHOOSE_ITEMS,
} from '../lib/studioData';

export function HomePage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div>
      {/* Hero Section */}
      <section className="max-w-[1200px] mx-auto px-6 pt-14 pb-16 lg:pt-20 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium text-cyan-300 tracking-wide">
                Digital Experiences · Business Growth · Worldwide
              </p>
              <h1 className="mt-4 text-[clamp(2.25rem,4.1vw,3.65rem)] font-bold leading-[1.06] tracking-tight text-white">
                Your Business Deserves a Powerful Online Presence.
              </h1>
              <p className="mt-6 text-base text-slate-300 leading-relaxed max-w-[60ch]">
                We help businesses around the world establish a strong digital presence through
                professional website design, ecommerce solutions, and digital services. Whether you
                own a restaurant, hotel, retail shop, or growing company, we build digital
                experiences that connect with customers and grow.
              </p>
              <p className="mt-4 text-sm text-slate-400 max-w-[58ch]">
                <span className="text-slate-200 font-medium">Our mission:</span> To make
                professional digital solutions accessible to businesses everywhere.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#07090E] bg-cyan-400 rounded-lg hover:bg-cyan-300 transition-colors whitespace-nowrap shrink-0"
              >
                Get Started
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#services"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-slate-200 border border-white/15 rounded-lg hover:border-white/35 hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                Explore Our Services
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative h-full min-h-[300px] lg:min-h-[430px] rounded-xl overflow-hidden border border-white/10 bg-[#0D111A]">
              <ResilientImage
                src={STUDIO_IMAGES.hero}
                alt="GlobalWeb Studio dark architectural design workspace"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#07090E]/85 via-[#07090E]/20 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs text-slate-300">Protected &amp; Maintained</p>
                  <p className="text-sm font-medium text-white mt-0.5">
                    Design Studio · AI Operations · Cyber Security
                  </p>
                </div>
                <Link
                  to="/agents"
                  className="text-xs font-medium text-cyan-300 hover:text-cyan-200 underline underline-offset-4 whitespace-nowrap shrink-0"
                >
                  Meet Cyber Aretha
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width 4-column studio facts strip below hero split */}
        <div className="mt-12 pt-8 border-t border-white/[0.08] grid grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <p className="font-mono text-2xl font-semibold text-white tabular-nums">$80</p>
            <p className="mt-1 text-xs text-slate-400">Starter Website base package</p>
          </div>
          <div>
            <p className="font-mono text-2xl font-semibold text-white tabular-nums">6</p>
            <p className="mt-1 text-xs text-slate-400">Core web &amp; digital services</p>
          </div>
          <div>
            <p className="font-mono text-2xl font-semibold text-white tabular-nums">4</p>
            <p className="mt-1 text-xs text-slate-400">Working AI operations agents</p>
          </div>
          <div>
            <p className="font-mono text-2xl font-semibold text-white tabular-nums">Mon–Sat</p>
            <p className="mt-1 text-xs text-slate-400">Worldwide client availability</p>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="border-t border-white/[0.08] bg-[#0A0E16]">
        <div className="max-w-[1200px] mx-auto px-6 py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-medium text-cyan-300">About GlobalWeb Studio</p>
              <h2 className="mt-3 text-3xl lg:text-4xl font-bold tracking-tight text-white">
                We Turn Business Ideas Into Digital Experiences.
              </h2>
              <p className="mt-5 text-sm text-slate-300 leading-relaxed">
                GlobalWeb Studio is a digital solutions agency dedicated to helping businesses
                establish and grow their online presence. We believe every business deserves an
                opportunity to be discovered online, reach more customers, and present its products
                and services professionally.
              </p>
              <p className="mt-4 text-sm text-slate-400 leading-relaxed">
                Our approach combines creative design, practical technology, and customer-focused
                solutions.
              </p>
            </div>

            <div className="lg:col-span-7 space-y-10">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pb-8 border-b border-white/[0.08]">
                <div>
                  <h3 className="text-base font-semibold text-white">Our Vision</h3>
                  <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                    To become a trusted global digital solutions partner for businesses of every
                    size.
                  </p>
                </div>
                <div>
                  <h3 className="text-base font-semibold text-white">Our Mission</h3>
                  <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                    To deliver accessible, professional, and effective digital solutions that help
                    our clients move forward.
                  </p>
                </div>
              </div>

              <div>
                <h3 className="text-base font-semibold text-white">Our Values</h3>
                <dl className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-5">
                  {STUDIO_VALUES.map((val) => (
                    <div key={val.name} className="pt-3 border-t border-white/[0.06]">
                      <dt className="text-sm font-medium text-white">{val.name}</dt>
                      <dd className="mt-1 text-sm text-slate-400">{val.text}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section (Asymmetric Bento Grid) */}
      <section id="services" className="border-t border-white/[0.08] scroll-mt-20">
        <div className="max-w-[1200px] mx-auto px-6 py-20 lg:py-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <p className="text-xs font-medium text-cyan-300">Our Services</p>
              <h2 className="mt-3 text-3xl lg:text-4xl font-bold tracking-tight text-white">
                Everything Your Business Needs to Grow Online.
              </h2>
            </div>
            <Link
              to="/contact"
              className="text-sm font-medium text-cyan-300 hover:text-cyan-200 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              Request a quotation
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            {STUDIO_SERVICES.map((service) => (
              <article
                key={service.number}
                className={`rounded-xl bg-[#0D111A] border border-white/[0.08] p-7 flex flex-col justify-between ${
                  service.span === 'wide' ? 'md:col-span-2' : 'md:col-span-1'
                }`}
              >
                <div>
                  <h3 className="text-lg font-semibold text-white tracking-tight">
                    <span className="font-mono text-sm text-cyan-300 mr-2 tabular-nums">
                      {service.number}.
                    </span>
                    {service.title}
                  </h3>
                  <p className="mt-3 text-sm text-slate-300 leading-relaxed max-w-[60ch]">
                    {service.description}
                  </p>
                </div>

                <ul
                  className={`mt-6 pt-5 border-t border-white/[0.06] gap-y-2 gap-x-6 text-xs text-slate-400 ${
                    service.span === 'wide'
                      ? 'grid grid-cols-1 sm:grid-cols-2'
                      : 'space-y-2'
                  }`}
                >
                  {service.includes.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Project Gallery Preview */}
      <section className="border-t border-white/[0.08] bg-[#0A0E16]">
        <div className="max-w-[1200px] mx-auto px-6 py-20 lg:py-24">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <p className="text-xs font-medium text-cyan-300">Our Work</p>
              <h2 className="mt-3 text-3xl lg:text-4xl font-bold tracking-tight text-white">
                Creative Solutions. Professional Results.
              </h2>
              <p className="mt-3 text-sm text-slate-400 max-w-xl">
                Explore our website design demonstrations and creative projects on our dedicated
                gallery URL.
              </p>
            </div>
            <Link
              to="/gallery"
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white border border-white/15 rounded-lg hover:border-cyan-400/60 transition-colors whitespace-nowrap shrink-0"
            >
              Open Project Gallery
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
            {DEMO_PROJECTS.map((demo) => (
              <Link
                key={demo.id}
                to={`/gallery?demo=${demo.id}`}
                className="group rounded-xl overflow-hidden bg-[#0D111A] border border-white/[0.08] hover:border-cyan-400/50 transition-colors flex flex-col"
              >
                <div className="aspect-[16/10] overflow-hidden bg-[#07090E]">
                  <ResilientImage
                    src={demo.image}
                    alt={demo.title}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <p className="text-xs text-slate-400">
                      {demo.categoryLabel} · {demo.pagesLabel} · Demonstration
                    </p>
                    <h3 className="mt-2 text-lg font-semibold text-white group-hover:text-cyan-300 transition-colors">
                      {demo.title}
                    </h3>
                    <p className="mt-2 text-sm text-slate-300 leading-relaxed">{demo.summary}</p>
                  </div>
                  <p className="mt-4 text-xs font-medium text-cyan-300 inline-flex items-center gap-1">
                    Preview interactive demo
                    <ArrowRight className="w-3.5 h-3.5" />
                  </p>
                </div>
              </Link>
            ))}
          </div>

          <p className="mt-6 text-xs text-slate-500">
            These are demonstration project descriptions. Completed client projects are published
            separately once approved by clients.
          </p>
        </div>
      </section>

      {/* Cyber Aretha & AI Operations Agents Spotlight */}
      <section className="border-t border-white/[0.08]">
        <div className="max-w-[1200px] mx-auto px-6 py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-5">
              <div className="aspect-square rounded-xl overflow-hidden border border-white/10 bg-[#0D111A]">
                <ResilientImage
                  src={STUDIO_IMAGES.cyberAretha}
                  alt="Cyber Aretha, Chief Cyber Security Officer at GlobalWeb Studio"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="lg:col-span-7">
              <p className="text-xs font-medium text-cyan-300">
                AI Operations &amp; Cyber Security
              </p>
              <h2 className="mt-3 text-3xl lg:text-4xl font-bold tracking-tight text-white">
                Meet Cyber Aretha and Our Working AI Agent Team.
              </h2>
              <p className="mt-4 text-sm text-slate-300 leading-relaxed max-w-[62ch]">
                Every GlobalWeb Studio website is backed by live AI specialists you can run directly
                inside our workspace. Audit website headers and code for security issues, detect
                and fix broken layouts or SEO bugs, triage client enquiries, and design cyberpunk or
                corporate site blueprints.
              </p>

              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-6 pt-6 border-t border-white/[0.08]">
                <div>
                  <h3 className="text-sm font-semibold text-white">Cyber Aretha</h3>
                  <p className="text-xs text-cyan-300 mt-0.5">Chief Cyber Security Officer</p>
                  <p className="mt-2 text-xs text-slate-400 leading-relaxed">
                    Runs security audits, live HTTP header checks, form/XSS reviews, and Firestore
                    rule hardening.
                  </p>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white">Vex</h3>
                  <p className="text-xs text-cyan-300 mt-0.5">Website Health &amp; Fix Agent</p>
                  <p className="mt-2 text-xs text-slate-400 leading-relaxed">
                    Checks anything going wrong on your site and writes step-by-step fixes and code
                    patches.
                  </p>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white">Nova</h3>
                  <p className="text-xs text-cyan-300 mt-0.5">Client &amp; Quotation Agent</p>
                  <p className="mt-2 text-xs text-slate-400 leading-relaxed">
                    Matches client requirements to the right package and drafts email or WhatsApp
                    quotations.
                  </p>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white">Kairo</h3>
                  <p className="text-xs text-cyan-300 mt-0.5">Cyberpunk &amp; Web Architect</p>
                  <p className="mt-2 text-xs text-slate-400 leading-relaxed">
                    Generates sitemaps, homepage headlines, section copy, and high-contrast color
                    systems.
                  </p>
                </div>
              </div>

              <div className="mt-8">
                <Link
                  to="/agents"
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#07090E] bg-cyan-400 rounded-lg hover:bg-cyan-300 transition-colors"
                >
                  Open AI Agents Hub
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="border-t border-white/[0.08] bg-[#0A0E16] scroll-mt-20">
        <div className="max-w-[1200px] mx-auto px-6 py-20 lg:py-24">
          <div>
            <p className="text-xs font-medium text-cyan-300">Our Pricing</p>
            <h2 className="mt-3 text-3xl lg:text-4xl font-bold tracking-tight text-white">
              Simple Packages. Professional Solutions.
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {PRICING_PACKAGES.map((pkg) => (
              <div
                key={pkg.id}
                className={`rounded-xl p-6 flex flex-col justify-between border ${
                  pkg.featured
                    ? 'bg-[#101725] border-cyan-400/60'
                    : 'bg-[#0D111A] border-white/[0.08]'
                }`}
              >
                <div>
                  <p className="text-xs text-slate-400">
                    {pkg.pagesLimit}
                    {pkg.featured ? ' · Most popular' : ''}
                  </p>
                  <h3 className="mt-2 text-lg font-semibold text-white">{pkg.name}</h3>
                  <div className="mt-4 flex items-baseline gap-2">
                    <span className="font-mono text-3xl font-bold text-white tabular-nums">
                      {pkg.price}
                    </span>
                    <span className="text-xs text-slate-400">{pkg.cadence}</span>
                  </div>
                  <p className="mt-3 text-xs text-slate-300 leading-relaxed">{pkg.audience}</p>

                  <ul className="mt-6 pt-5 border-t border-white/[0.08] space-y-2.5 text-xs text-slate-300">
                    {pkg.includes.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  to={`/contact?package=${pkg.id}`}
                  className={`mt-7 w-full text-center py-2.5 px-4 text-xs font-semibold rounded-lg transition-colors ${
                    pkg.featured
                      ? 'bg-cyan-400 text-[#07090E] hover:bg-cyan-300'
                      : 'bg-white/[0.06] text-white border border-white/10 hover:border-cyan-400/50'
                  }`}
                >
                  Choose {pkg.name}
                </Link>
              </div>
            ))}
          </div>

          <p className="mt-8 text-xs text-slate-400 max-w-3xl leading-relaxed">
            <span className="text-slate-200 font-medium">Important:</span> Final prices depend on
            the project requirements. Domain registration, hosting, premium tools, payment
            processing, and third-party services may have separate costs.
          </p>
        </div>
      </section>

      {/* Why Choose & How It Works */}
      <section className="border-t border-white/[0.08]">
        <div className="max-w-[1200px] mx-auto px-6 py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-14">
            <div className="lg:col-span-6">
              <p className="text-xs font-medium text-cyan-300">Why Choose GlobalWeb Studio</p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-white">
                Your Business Is More Than Just a Website.
              </h2>
              <p className="mt-3 text-sm text-slate-400">
                We focus on creating digital solutions that support real business goals.
              </p>

              <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-6">
                {WHY_CHOOSE_ITEMS.map((item) => (
                  <div key={item.title} className="pt-4 border-t border-white/[0.08]">
                    <h3 className="text-sm font-semibold text-white">{item.title}</h3>
                    <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">{item.text}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-6">
              <p className="text-xs font-medium text-cyan-300">How It Works</p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-white">
                From Your Idea to Your Online Presence.
              </h2>

              <ol className="mt-8 divide-y divide-white/[0.08] border-y border-white/[0.08]">
                {PROCESS_STEPS.map((s) => (
                  <li key={s.step} className="py-4 flex items-start gap-5">
                    <span className="font-mono text-xs font-semibold text-cyan-300 pt-0.5 tabular-nums shrink-0">
                      Step {s.step}
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold text-white">{s.title}</h3>
                      <p className="mt-1 text-xs text-slate-400 leading-relaxed">{s.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="border-t border-white/[0.08] bg-[#0A0E16]">
        <div className="max-w-[900px] mx-auto px-6 py-20 lg:py-24">
          <p className="text-xs font-medium text-cyan-300">Frequently Asked Questions</p>
          <h2 className="mt-3 text-3xl font-bold tracking-tight text-white">
            Clear Answers Before You Start.
          </h2>

          <div className="mt-10 divide-y divide-white/[0.08] border-y border-white/[0.08]">
            {STUDIO_FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.question}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <span className="text-sm font-medium text-white">
                      <span className="font-mono text-xs text-slate-500 mr-3 tabular-nums">
                        {String(idx + 1).padStart(2, '0')}.
                      </span>
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-slate-400 shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180 text-cyan-300' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="pb-5 pl-9 pr-6 text-sm text-slate-300 leading-relaxed">
                      {faq.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bottom Contact CTA */}
      <section className="border-t border-white/[0.08]">
        <div className="max-w-[1200px] mx-auto px-6 py-20 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div>
            <p className="text-xs font-medium text-cyan-300">Contact GlobalWeb Studio</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-white">
              Let&apos;s Build Something Great Together.
            </h2>
            <p className="mt-3 text-sm text-slate-400 max-w-xl">
              Share your business details on our custom contact page, or message us directly on
              WhatsApp at <span className="font-mono text-slate-200">{STUDIO_CONTACT.whatsappDisplay}</span>.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#07090E] bg-cyan-400 rounded-lg hover:bg-cyan-300 transition-colors"
            >
              Contact Us Today
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href={STUDIO_CONTACT.whatsappUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-slate-200 border border-white/15 rounded-lg hover:border-white/35 transition-colors"
            >
              WhatsApp Chat
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
