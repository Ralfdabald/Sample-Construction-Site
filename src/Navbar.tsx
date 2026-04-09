import React, { useState, useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ChevronDown, Menu, X, ExternalLink } from 'lucide-react';

// ─── Types ──────────────────────────────────────────────────────────────────

interface DropdownItem {
  name: string;
  slug: string;
}

interface MenuEntry {
  title: string;
  path: string;
  items: DropdownItem[];
}

// ─── Desktop Dropdown ────────────────────────────────────────────────────────

const DropdownMenu = ({ title, items, path }: { title: string; items: DropdownItem[]; path: string }) => (
  <div className="relative group">
    <Link
      to={path}
      className="flex items-center gap-1 hover:text-brand-orange transition-colors duration-200 uppercase py-2 whitespace-nowrap"
    >
      {title}
      <ChevronDown size={13} className="transition-transform duration-300 group-hover:rotate-180" />
    </Link>
    <div className="absolute left-0 top-full mt-3 w-60 bg-white rounded-xl shadow-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-300 transform -translate-y-2 group-hover:translate-y-0 origin-top-left text-brand-slate z-50 border border-gray-100 overflow-hidden">
      {items.map((item) => (
        <Link
          key={item.slug}
          to={`${path}/${item.slug}`}
          className="block px-5 py-3 hover:bg-orange-50 hover:text-brand-orange text-sm font-medium transition-colors border-b border-gray-50 last:border-0 uppercase tracking-wide"
        >
          {item.name}
        </Link>
      ))}
    </div>
  </div>
);

// ─── Mobile Accordion ────────────────────────────────────────────────────────

const MobileAccordion = ({
  title,
  items,
  path,
  onClose,
}: {
  title: string;
  items: DropdownItem[];
  path: string;
  onClose: () => void;
}) => {
  const [open, setOpen] = useState(false);

  return (
    <div className="border-b border-white/10 last:border-0">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between py-4 px-1 text-white font-semibold tracking-wider uppercase text-sm"
      >
        {title}
        <ChevronDown
          size={16}
          className={`transition-transform duration-300 text-brand-orange ${open ? 'rotate-180' : ''}`}
        />
      </button>
      <div
        className={`overflow-hidden transition-all duration-300 ${open ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}
      >
        <div className="pb-3 pl-3 space-y-1">
          <Link
            to={path}
            onClick={onClose}
            className="block py-2.5 px-4 text-gray-400 hover:text-brand-orange text-sm uppercase tracking-wide transition-colors duration-200"
          >
            All {title}
          </Link>
          {items.map((item) => (
            <Link
              key={item.slug}
              to={`${path}/${item.slug}`}
              onClick={onClose}
              className="block py-2.5 px-4 text-gray-400 hover:text-brand-orange text-sm uppercase tracking-wide transition-colors duration-200"
            >
              {item.name}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

// ─── Main Navbar ──────────────────────────────────────────────────────────────

export const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  // Lock body scroll when mobile menu open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [mobileOpen]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Smooth scroll to #contact — works regardless of current page
  const handleGetAQuote = (e: React.MouseEvent) => {
    e.preventDefault();
    setMobileOpen(false);

    const scrollToContact = () => {
      const el = document.getElementById('contact');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    };

    if (location.pathname !== '/') {
      navigate('/');
      // Wait for navigation + render before scrolling
      setTimeout(scrollToContact, 400);
    } else {
      scrollToContact();
    }
  };

  // Nav order: Home, About, Services, Careers, Resources
  const menuData: MenuEntry[] = [
    {
      title: 'About',
      path: '/about',
      items: [
        { name: 'Company Overview', slug: 'company-overview' },
        { name: 'Our Team', slug: 'our-team' },
        { name: 'Leadership', slug: 'leadership' },
        { name: 'History', slug: 'history' },
        { name: 'Mission & Values', slug: 'mission-values' },
        { name: 'Safety Standards', slug: 'safety-standards' },
        { name: 'Certifications / Licenses', slug: 'certifications-licenses' },
      ],
    },
    {
      title: 'Services',
      path: '/services',
      items: [
        { name: 'General Contracting', slug: 'general-contracting' },
        { name: 'Design-Build', slug: 'design-build' },
        { name: 'Construction Management', slug: 'construction-management' },
        { name: 'Renovations / Remodeling', slug: 'renovations-remodeling' },
        { name: 'Commercial Construction', slug: 'commercial-construction' },
        { name: 'Residential Construction', slug: 'residential-construction' },
        { name: 'Pre-Construction Services', slug: 'pre-construction-services' },
        { name: 'Site Development', slug: 'site-development' },
        { name: 'Completed Projects', slug: 'completed-projects' },
      ],
    },
    {
      title: 'Careers',
      path: '/careers',
      items: [
        { name: 'Open Positions', slug: 'open-positions' },
        { name: 'Apprenticeships', slug: 'apprenticeships' },
        { name: 'Benefits', slug: 'benefits' },
        { name: 'Company Culture', slug: 'company-culture' },
      ],
    },
    {
      title: 'Resources',
      path: '/resources',
      items: [
        { name: 'Blog / Articles', slug: 'blog' },
        { name: 'Case Studies', slug: 'case-studies' },
        { name: 'FAQs', slug: 'faqs' },
        { name: 'Guides', slug: 'guides' },
        { name: 'News / Updates', slug: 'news' },
      ],
    },
  ];

  return (
    <>
      <header
        className={`fixed top-0 w-full z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-brand-slate shadow-xl py-2'
            : 'bg-brand-slate/85 backdrop-blur-md py-3'
        }`}
      >
        <div className="container mx-auto px-6 lg:px-8 flex items-center justify-between gap-6">
          {/* ── Logo ── */}
          <Link to="/" className="flex-shrink-0">
            <div className="bg-brand-orange text-white font-display font-bold text-base md:text-lg px-4 py-2 tracking-wide uppercase shadow-sm rounded-md hover:bg-orange-600 transition-colors duration-200">
              Apex Horizon Group
            </div>
          </Link>

          {/* ── Desktop Nav ── */}
          <nav className="hidden lg:flex items-center gap-6 xl:gap-8 text-xs xl:text-sm font-semibold tracking-wider text-white flex-1 justify-center">
            <Link
              to="/"
              className="hover:text-brand-orange transition-colors duration-200 uppercase py-2 whitespace-nowrap"
            >
              Home
            </Link>

            {menuData.map((menu) => (
              <DropdownMenu key={menu.title} title={menu.title} items={menu.items} path={menu.path} />
            ))}
          </nav>

          {/* ── Desktop CTA Buttons ── */}
          <div className="hidden lg:flex items-center gap-3 flex-shrink-0">
            <Link
              to="/login"
              className="flex items-center gap-1.5 border border-white/25 hover:border-brand-orange text-white hover:text-brand-orange px-4 py-2 rounded-md text-xs font-semibold tracking-wider uppercase transition-all duration-200 hover:bg-brand-orange/10 whitespace-nowrap"
            >
              <ExternalLink size={13} />
              Client Portal
            </Link>

            <a
              href="#contact"
              onClick={handleGetAQuote}
              className="bg-brand-orange hover:bg-orange-600 text-white px-5 py-2.5 rounded-md text-xs font-semibold tracking-wider uppercase shadow-md hover:shadow-[0_8px_20px_rgba(249,115,22,0.4)] hover:-translate-y-0.5 transition-all duration-200 whitespace-nowrap"
            >
              Get a Quote
            </a>
          </div>

          {/* ── Mobile Hamburger ── */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="lg:hidden flex-shrink-0 p-2 rounded-md text-white hover:text-brand-orange hover:bg-white/10 transition-colors duration-200"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </header>

      {/* ── Mobile Drawer ── */}
      {/* Overlay */}
      <div
        onClick={() => setMobileOpen(false)}
        className={`fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300 ${
          mobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Drawer Panel */}
      <div
        className={`fixed top-0 right-0 h-full w-80 max-w-[90vw] bg-brand-slate z-50 lg:hidden flex flex-col shadow-2xl transition-transform duration-300 ease-in-out ${
          mobileOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/10">
          <div className="bg-brand-orange text-white font-display font-bold text-sm px-3 py-1.5 tracking-wide uppercase rounded-md">
            Apex Horizon Group
          </div>
          <button
            onClick={() => setMobileOpen(false)}
            className="p-2 rounded-md text-white hover:text-brand-orange hover:bg-white/10 transition-colors duration-200"
            aria-label="Close menu"
          >
            <X size={22} />
          </button>
        </div>

        {/* Drawer Links */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {/* Home */}
          <div className="border-b border-white/10">
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="block py-4 px-1 text-white font-semibold tracking-wider uppercase text-sm hover:text-brand-orange transition-colors duration-200"
            >
              Home
            </Link>
          </div>

          {/* Dropdown sections */}
          {menuData.map((menu) => (
            <MobileAccordion
              key={menu.title}
              title={menu.title}
              items={menu.items}
              path={menu.path}
              onClose={() => setMobileOpen(false)}
            />
          ))}
        </div>

        {/* Drawer Footer CTAs */}
        <div className="px-6 py-6 border-t border-white/10 space-y-3">
          <Link
            to="/login"
            onClick={() => setMobileOpen(false)}
            className="flex items-center justify-center gap-2 w-full border border-white/25 hover:border-brand-orange text-white hover:text-brand-orange px-4 py-3 rounded-md text-sm font-semibold tracking-wider uppercase transition-all duration-200 hover:bg-brand-orange/10"
          >
            <ExternalLink size={15} />
            Client Portal
          </Link>
          <a
            href="#contact"
            onClick={handleGetAQuote}
            className="flex items-center justify-center w-full bg-brand-orange hover:bg-orange-600 text-white px-4 py-3 rounded-md text-sm font-semibold tracking-wider uppercase shadow-md transition-all duration-200"
          >
            Get a Quote
          </a>
        </div>
      </div>
    </>
  );
};
