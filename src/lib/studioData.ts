export const STUDIO_CONTACT = {
  brand: 'GlobalWeb Studio',
  tagline: 'Digital Experiences. Business Growth.',
  email: 'edwinmunene558@gmail.com',
  whatsappDisplay: '+254 108 561 563',
  whatsappDigits: '254108561563',
  whatsappUrl: 'https://wa.me/254108561563?text=Hello%20GlobalWeb%20Studio%2C%20I%20would%20like%20to%20discuss%20a%20website%20project.',
  location: 'Serving clients worldwide.',
  hours: 'Monday–Saturday, by appointment.',
  copyright: '© 2026 GlobalWeb Studio. All Rights Reserved.',
};

export const STUDIO_IMAGES = {
  hero: '/src/assets/images/hero_globalweb_studio_1796666584654.jpg',
  cyberAretha: '/src/assets/images/cyber_aretha_portrait_1796666585700.jpg',
  demoRestaurant: '/src/assets/images/demo_restaurant_web_1796666585803.jpg',
  demoHotel: '/src/assets/images/demo_hotel_web_1796666587129.jpg',
  demoShop: '/src/assets/images/demo_shop_web_1796666589102.jpg',
  demoBusiness: '/src/assets/images/demo_business_web_1796666588713.jpg',
};

export interface StudioService {
  number: string;
  title: string;
  description: string;
  includes: string[];
  span?: 'wide' | 'normal';
}

export const STUDIO_SERVICES: StudioService[] = [
  {
    number: '01',
    title: 'Professional Website Design',
    description:
      'Attractive, responsive websites that showcase your business and make it easier for customers to find and contact you.',
    includes: [
      'Professional homepage',
      'About your business',
      'Products and services',
      'Contact information',
      'Mobile-friendly layout',
      'Enquiry and contact options',
    ],
    span: 'wide',
  },
  {
    number: '02',
    title: 'Ecommerce Website Solutions',
    description:
      'Take your business online and make it easier for customers to discover and order your products.',
    includes: [
      'Online product catalogue',
      'Product descriptions and images',
      'Shopping and ordering features',
      'Payment integration where supported',
      'Customer contact options',
    ],
    span: 'normal',
  },
  {
    number: '03',
    title: 'Restaurant and Hotel Websites',
    description: 'Give your hospitality business a clear, welcoming online identity.',
    includes: [
      'Restaurant or hotel introduction',
      'Food and drink menus',
      'Accommodation information',
      'Booking and enquiry options',
      'Location and contact information',
      'Photo galleries',
    ],
    span: 'normal',
  },
  {
    number: '04',
    title: 'Landing Page Design',
    description:
      'A focused website page designed to introduce your business, promote an offer, and encourage customers to take action.',
    includes: [
      'Clear offer presentation',
      'Conversion-focused layout',
      'Direct enquiry form or WhatsApp action',
      'Mobile-ready speed and clarity',
    ],
    span: 'normal',
  },
  {
    number: '05',
    title: 'Website Maintenance',
    description: 'Keep your website updated, protected, and working smoothly with ongoing support.',
    includes: [
      'Content updates',
      'Image replacement',
      'Basic website checks',
      'Text and information changes',
      'General website assistance',
    ],
    span: 'normal',
  },
  {
    number: '06',
    title: 'Social Media Design',
    description:
      'Improve your online presentation with professional digital graphics and branded content.',
    includes: [
      'Promotional graphics',
      'Social media posts',
      'Business banners',
      'Brand consistency',
    ],
    span: 'wide',
  },
];

export const STUDIO_VALUES = [
  { name: 'Quality', text: 'We focus on professional results.' },
  { name: 'Creativity', text: 'Every project deserves thoughtful design.' },
  { name: 'Trust', text: 'We believe in honest communication.' },
  { name: 'Innovation', text: 'We embrace modern digital solutions.' },
  { name: 'Customer satisfaction', text: 'Your business goals matter.' },
];

export const WHY_CHOOSE_ITEMS = [
  {
    title: 'Professional Presentation',
    text: 'Make a strong first impression with a website that represents your business.',
  },
  {
    title: 'Mobile-Friendly Design',
    text: 'Give visitors a smooth browsing experience across mobile phones, tablets, and computers.',
  },
  {
    title: 'Customer-Focused Approach',
    text: 'We listen to your requirements and build around your business needs.',
  },
  {
    title: 'Affordable Solutions',
    text: 'Choose a package that matches your current business stage and budget.',
  },
  {
    title: 'Ongoing Support',
    text: 'We can continue assisting you after your website is delivered through agreed support packages.',
  },
  {
    title: 'Worldwide Service',
    text: 'We welcome enquiries from businesses and entrepreneurs around the world.',
  },
];

export const PROCESS_STEPS = [
  {
    step: '01',
    title: 'Tell Us About Your Business',
    text: 'Share your business name, services, goals, and website requirements.',
  },
  {
    step: '02',
    title: 'Choose Your Package',
    text: 'We discuss the best solution and provide a clear project quotation.',
  },
  {
    step: '03',
    title: 'Design and Development',
    text: 'We create your website based on the agreed requirements.',
  },
  {
    step: '04',
    title: 'Review and Feedback',
    text: 'You review the website and request the agreed revisions.',
  },
  {
    step: '05',
    title: 'Launch Your Website',
    text: 'After approval and final payment, we arrange publication and handover according to the agreement.',
  },
];

export interface PricingPackage {
  id: 'starter' | 'business' | 'premium' | 'care';
  name: string;
  price: string;
  cadence: string;
  audience: string;
  pagesLimit: string;
  featured?: boolean;
  includes: string[];
}

export const PRICING_PACKAGES: PricingPackage[] = [
  {
    id: 'starter',
    name: 'Starter Website',
    price: '$80',
    cadence: 'one-time base',
    audience: 'Ideal for individuals and small businesses getting started online.',
    pagesLimit: 'Up to 3 pages',
    includes: [
      'Basic professional website',
      'Up to 3 pages',
      'Mobile-friendly design',
      'Contact information',
      'Basic SEO setup',
    ],
  },
  {
    id: 'business',
    name: 'Business Website',
    price: '$120',
    cadence: 'one-time base',
    audience: 'Ideal for growing businesses expanding their reach.',
    pagesLimit: 'Up to 5 pages',
    featured: true,
    includes: [
      'Up to 5 pages',
      'Professional design',
      'Services and product sections',
      'Contact and enquiry options',
      'Mobile-friendly layout',
      'Basic SEO setup',
    ],
  },
  {
    id: 'premium',
    name: 'Premium Website',
    price: '$250',
    cadence: 'one-time base',
    audience: 'Ideal for established businesses requiring more features.',
    pagesLimit: 'Up to 8 pages',
    includes: [
      'Up to 8 pages',
      'Premium visual design',
      'Advanced content sections',
      'Gallery and enquiry features',
      'Additional customization',
      'Basic SEO setup',
    ],
  },
  {
    id: 'care',
    name: 'Website Care',
    price: '$25',
    cadence: 'from / month',
    audience: 'For customers who need ongoing website support.',
    pagesLimit: 'Ongoing support',
    includes: [
      'Agreed content updates',
      'Basic maintenance',
      'Technical checks',
      'Customer support',
    ],
  },
];

export const STUDIO_FAQS = [
  {
    question: 'How much does a website cost?',
    answer:
      'Our introductory packages start from $80. Final prices depend on the features, number of pages, and project requirements.',
  },
  {
    question: 'How long does it take to build a website?',
    answer:
      'A simple website may take several days. More complex projects may require additional time depending on pages, custom sections, and content readiness.',
  },
  {
    question: 'Can you build websites for international clients?',
    answer: 'Yes. We welcome enquiries from clients worldwide.',
  },
  {
    question: 'Will my website work on mobile phones?',
    answer:
      'Yes. We design responsive websites that work smoothly across mobile phones, tablets, and desktop devices.',
  },
  {
    question: 'Can I request changes after delivery?',
    answer:
      'Yes. Changes can be arranged according to your project agreement or through our monthly Website Care maintenance package.',
  },
  {
    question: 'Do you build online shops?',
    answer:
      'Yes. We provide ecommerce design and online product presentation solutions with ordering features and payment integration where supported.',
  },
  {
    question: 'Do you provide website maintenance?',
    answer: 'Yes. Ongoing support is available through our Website Care packages starting from $25/month.',
  },
  {
    question: 'How do I get started?',
    answer:
      'Visit our Contact page with your business details and the type of website you need. We will discuss your requirements and provide a clear quotation.',
  },
];

export interface DemoProject {
  id: string;
  title: string;
  category: 'restaurant' | 'hotel' | 'ecommerce' | 'business';
  categoryLabel: string;
  demoBrand: string;
  image: string;
  pagesLabel: string;
  recommendedTier: 'starter' | 'business' | 'premium';
  summary: string;
  highlights: string[];
  previewHeadline: string;
  previewSubtext: string;
  previewItems: Array<{ label: string; meta: string; price?: string }>;
}

export const DEMO_PROJECTS: DemoProject[] = [
  {
    id: 'restaurant-demo',
    title: 'Restaurant Website Demo',
    category: 'restaurant',
    categoryLabel: 'Hospitality',
    demoBrand: 'Ember & Hearth Kitchen',
    image: STUDIO_IMAGES.demoRestaurant,
    pagesLabel: '4 Pages',
    recommendedTier: 'business',
    summary:
      'Professional restaurant presentation featuring a menu, food gallery, contact details, and reservation enquiries.',
    highlights: [
      'Categorized food and drink menus',
      'Evening food gallery & ambiance showcase',
      'Table reservation enquiry flow',
      'Opening hours, map info, and WhatsApp booking',
    ],
    previewHeadline: 'Wood-Fired Seasonal Dining',
    previewSubtext: 'Open Tuesday through Sunday · 18:00 – 23:00 · Reservations recommended.',
    previewItems: [
      { label: 'Charred Herb Duck Breast', meta: 'Heirloom carrots, blackcurrant glaze', price: '$28' },
      { label: 'Smoked Wild Mushroom Risotto', meta: 'Aged parmesan, thyme oil', price: '$21' },
      { label: 'Citrus Cured Sea Bass', meta: 'Fennel pollen, grilled sourdough', price: '$24' },
    ],
  },
  {
    id: 'hotel-demo',
    title: 'Hotel Website Demo',
    category: 'hotel',
    categoryLabel: 'Hospitality',
    demoBrand: 'Kora Cliffside Suites',
    image: STUDIO_IMAGES.demoHotel,
    pagesLabel: '6 Pages',
    recommendedTier: 'premium',
    summary:
      'A modern hospitality website showcasing rooms, facilities, photographs, and booking enquiries.',
    highlights: [
      'Suite & accommodation overview with nightly rates',
      'Infinity pool and guest facilities showcase',
      'Direct booking enquiry form',
      'Airport transfer & location guide',
    ],
    previewHeadline: 'Quiet Coastal Architecture',
    previewSubtext: '14 private ocean-view suites with direct terrace access and concierge service.',
    previewItems: [
      { label: 'Horizon Terrace Suite', meta: 'King bed · Private plunge pool · Breakfast included', price: '$240 / night' },
      { label: 'Teak Garden Villa', meta: '2 guests · Courtyard shower · Ocean deck', price: '$190 / night' },
      { label: 'Cliffside Penthouse', meta: '4 guests · Panoramic dining lounge', price: '$420 / night' },
    ],
  },
  {
    id: 'shop-demo',
    title: 'Online Shop Demo',
    category: 'ecommerce',
    categoryLabel: 'Ecommerce',
    demoBrand: 'Monolith Goods',
    image: STUDIO_IMAGES.demoShop,
    pagesLabel: '6 Pages',
    recommendedTier: 'premium',
    summary:
      'A digital storefront displaying products, prices, shopping bag previews, and customer ordering options.',
    highlights: [
      'Clean online product catalogue with prices',
      'Product descriptions and studio imagery',
      'Interactive cart & WhatsApp/email ordering',
      'Payment integration where supported',
    ],
    previewHeadline: 'Precision Everyday Hardware',
    previewSubtext: 'Direct online catalogue built for fast browsing and clear checkout steps.',
    previewItems: [
      { label: 'M1 Wireless Studio Headphones', meta: 'Matte black anodized aluminum · 40h battery', price: '$149' },
      { label: 'T2 Brushed Titanium Watch', meta: 'Sapphire crystal · 50m water resistance', price: '$220' },
      { label: 'Basalt Desk Charging Dock', meta: 'Weighted stone base · USB-C braided cable', price: '$65' },
    ],
  },
  {
    id: 'business-demo',
    title: 'Business Website Demo',
    category: 'business',
    categoryLabel: 'Corporate',
    demoBrand: 'Northbridge Advisory',
    image: STUDIO_IMAGES.demoBusiness,
    pagesLabel: '5 Pages',
    recommendedTier: 'business',
    summary:
      'A professional online presence for companies, entrepreneurs, and service providers.',
    highlights: [
      'Clear company positioning & leadership overview',
      'Structured services and consultation pathways',
      'Client trust statement & FAQ section',
      'Direct enquiry form and appointment contact',
    ],
    previewHeadline: 'Structured Financial & Growth Advisory',
    previewSubtext: 'Partnering with regional businesses on operations, governance, and expansion.',
    previewItems: [
      { label: 'Corporate Structuring', meta: 'Compliance, entity setup, and board readiness' },
      { label: 'Commercial Strategy', meta: 'Market sizing, pricing reviews, and quarterly plans' },
      { label: 'Operations Audit', meta: 'Workflow simplification and vendor governance' },
    ],
  },
];

export type AgentId = 'aretha' | 'vex' | 'nova' | 'kairo';

export interface AgentProfile {
  id: AgentId;
  name: string;
  role: string;
  shortDesc: string;
  tasks: string[];
  samplePrompt: string;
  placeholder: string;
  supportsUrlProbe: boolean;
}

export const AI_AGENTS: AgentProfile[] = [
  {
    id: 'aretha',
    name: 'Cyber Aretha',
    role: 'Chief Cyber Security Officer',
    shortDesc:
      'Audits live URLs, HTTP headers, contact forms, Firestore rules, and source code to detect vulnerabilities and produce immediate security patches.',
    tasks: [
      'Website Header & TLS Audit',
      'Source Code Vulnerability Scan',
      'Form & XSS Injection Review',
      'Firestore Rules Hardening Check',
    ],
    samplePrompt:
      'Audit my contact form and Express API handler for security gaps: we accept name, email, phone, and HTML message from unauthenticated users and render them inside an admin dashboard.',
    placeholder:
      'Paste code, Firestore rules, API behavior, or describe a security concern for Cyber Aretha to inspect and fix...',
    supportsUrlProbe: true,
  },
  {
    id: 'vex',
    name: 'Vex',
    role: 'Website Health & Fix Agent',
    shortDesc:
      'Checks anything going wrong on your website — broken layouts, mobile overflow, slow images, missing SEO tags, or JS errors — and returns exact fixes.',
    tasks: [
      'Diagnose & Fix Website Bug',
      'Mobile Responsiveness Check',
      'SEO & Meta Tag Repair',
      'Performance & Accessibility Review',
    ],
    samplePrompt:
      'Our navigation bar wraps into two lines on tablet screens, our hero image takes 6 seconds to load on 4G mobile, and Google shows our old placeholder title.',
    placeholder:
      'Describe what is broken or paste the error message, HTML/CSS, or URL for Vex to diagnose and patch...',
    supportsUrlProbe: true,
  },
  {
    id: 'nova',
    name: 'Nova',
    role: 'Client Operations & Quotation Agent',
    shortDesc:
      'Handles incoming client enquiries, matches projects to the right GlobalWeb Studio package ($80 / $120 / $250 / $25 mo), and drafts ready-to-send replies.',
    tasks: [
      'Generate Client Quotation',
      'Draft WhatsApp / Email Reply',
      'Project Timeline & Scope Plan',
      'Follow-Up Message Builder',
    ],
    samplePrompt:
      'A boutique restaurant owner wants a website with an online food menu, photo gallery, reservation enquiry form, Google Map location, and monthly menu updates.',
    placeholder:
      'Paste a client enquiry or describe a business project to generate a quote, timeline, and ready-to-send reply...',
    supportsUrlProbe: false,
  },
  {
    id: 'kairo',
    name: 'Kairo',
    role: 'Web Design & Cyberpunk Architect',
    shortDesc:
      'Plans page architecture, high-contrast cyberpunk or editorial palettes, homepage headlines, section copy, and brand graphics for client websites.',
    tasks: [
      'Cyberpunk Website Concept',
      'Homepage Copy & Wireframe',
      'Hospitality / Shop Sitemap',
      'Social Media Banner Brief',
    ],
    samplePrompt:
      'Design a dark cyberpunk-inspired yet trustworthy 5-page website blueprint for an electronics repair and custom PC studio, including hero headline, color tokens, and page sections.',
    placeholder:
      'Describe the business, style (editorial, hospitality, ecommerce, or cyberpunk), and audience...',
    supportsUrlProbe: false,
  },
];
