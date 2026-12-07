import { Link } from 'react-router-dom';
import { STUDIO_CONTACT } from '../lib/studioData';

export function PrivacyPage() {
  return (
    <div className="max-w-[820px] mx-auto px-6 py-16 lg:py-20 space-y-8">
      <div className="pb-6 border-b border-white/[0.08]">
        <p className="text-xs font-medium text-cyan-300">Legal</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-white">Privacy Policy</h1>
        <p className="mt-2 text-xs text-slate-400">Last updated: 2026 · {STUDIO_CONTACT.brand}</p>
      </div>

      <section className="space-y-3 text-sm text-slate-300 leading-relaxed">
        <h2 className="text-base font-semibold text-white">1. Information We Collect</h2>
        <p>
          When you sign in with your Gmail account or submit a project enquiry, we collect only the
          information needed to respond to your request: your name, verified email address, optional
          WhatsApp number, business name, and project requirements.
        </p>
      </section>

      <section className="space-y-3 text-sm text-slate-300 leading-relaxed">
        <h2 className="text-base font-semibold text-white">2. How We Use Information</h2>
        <p>
          Your information is used strictly to prepare quotations, communicate regarding your
          website project, deliver requested AI agent audits, and maintain ongoing support packages.
          We do not sell or rent client contact data to third parties.
        </p>
      </section>

      <section className="space-y-3 text-sm text-slate-300 leading-relaxed">
        <h2 className="text-base font-semibold text-white">3. Data Access &amp; Protection</h2>
        <p>
          Saved enquiries and AI audit logs are restricted by strict database security rules to the
          signed-in owner account and authorized {STUDIO_CONTACT.brand} administrators. You may
          delete your own enquiries or logs at any time inside your dashboard.
        </p>
      </section>

      <section className="space-y-3 text-sm text-slate-300 leading-relaxed">
        <h2 className="text-base font-semibold text-white">4. Contact</h2>
        <p>
          For privacy requests, email{' '}
          <a href={`mailto:${STUDIO_CONTACT.email}`} className="text-cyan-300 hover:underline">
            {STUDIO_CONTACT.email}
          </a>{' '}
          or visit our{' '}
          <Link to="/contact" className="text-cyan-300 hover:underline">
            Contact page
          </Link>
          .
        </p>
      </section>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="max-w-[820px] mx-auto px-6 py-16 lg:py-20 space-y-8">
      <div className="pb-6 border-b border-white/[0.08]">
        <p className="text-xs font-medium text-cyan-300">Legal</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-white">Terms and Conditions</h1>
        <p className="mt-2 text-xs text-slate-400">Last updated: 2026 · {STUDIO_CONTACT.brand}</p>
      </div>

      <section className="space-y-3 text-sm text-slate-300 leading-relaxed">
        <h2 className="text-base font-semibold text-white">1. Quotations &amp; Pricing</h2>
        <p>
          Published package rates (Starter $80, Business $120, Premium $250, Website Care from
          $25/month) represent introductory base pricing. Final project pricing depends on agreed
          scope, page count, custom features, and third-party integrations.
        </p>
      </section>

      <section className="space-y-3 text-sm text-slate-300 leading-relaxed">
        <h2 className="text-base font-semibold text-white">2. Third-Party Costs</h2>
        <p>
          Domain registration, web hosting, premium software licenses, payment processor fees, and
          external third-party services may incur separate costs outside the design package.
        </p>
      </section>

      <section className="space-y-3 text-sm text-slate-300 leading-relaxed">
        <h2 className="text-base font-semibold text-white">3. Reviews, Launch &amp; Handover</h2>
        <p>
          Clients review designs and request agreed revisions prior to launch. Publication and
          handover take place after client approval and completion of final payment according to the
          project agreement.
        </p>
      </section>

      <section className="space-y-3 text-sm text-slate-300 leading-relaxed">
        <h2 className="text-base font-semibold text-white">4. Demonstration Projects</h2>
        <p>
          Sample projects displayed in our{' '}
          <Link to="/gallery" className="text-cyan-300 hover:underline">
            Project Gallery
          </Link>{' '}
          are labeled clearly as demonstrations unless listed under Completed Client Projects.
        </p>
      </section>
    </div>
  );
}
