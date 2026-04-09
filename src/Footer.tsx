import React from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Facebook, Twitter, Linkedin, Instagram, Youtube, ArrowRight } from 'lucide-react';

export const Footer = () => {
  const currentYear = new Date().getFullYear();

  const companyLinks = [
    { name: 'About Us', path: '/about' },
    { name: 'Our Team', path: '/about/our-team' },
    { name: 'Careers', path: '/careers' },
    { name: 'News & Updates', path: '/resources/news' },
    { name: 'Safety Standards', path: '/about/safety-standards' },
    { name: 'Certifications', path: '/about/certifications-licenses' },
  ];

  const serviceLinks = [
    { name: 'General Contracting', path: '/services/general-contracting' },
    { name: 'Design-Build', path: '/services/design-build' },
    { name: 'Construction Management', path: '/services/construction-management' },
    { name: 'Commercial Construction', path: '/services/commercial-construction' },
    { name: 'Residential Construction', path: '/services/residential-construction' },
    { name: 'Renovations & Remodeling', path: '/services/renovations-remodeling' },
  ];

  const resourceLinks = [
    { name: 'Blog & Articles', path: '/resources/blog' },
    { name: 'Case Studies', path: '/resources/case-studies' },
    { name: 'FAQs', path: '/resources/faqs' },
    { name: 'Guides & Downloads', path: '/resources/guides' },
    { name: 'Client Portal', path: '/login' },
    { name: 'Request an Estimate', path: '/#contact' },
  ];

  const socials = [
    { icon: <Facebook size={18} />, href: '#', label: 'Facebook' },
    { icon: <Twitter size={18} />, href: '#', label: 'Twitter' },
    { icon: <Linkedin size={18} />, href: '#', label: 'LinkedIn' },
    { icon: <Instagram size={18} />, href: '#', label: 'Instagram' },
    { icon: <Youtube size={18} />, href: '#', label: 'YouTube' },
  ];

  return (
    <footer className="bg-brand-slate text-white">
      {/* Main Footer Grid */}
      <div className="container mx-auto px-6 pt-16 pb-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8 mb-14">
          {/* Brand Column */}
          <div className="sm:col-span-2 lg:col-span-1">
            <Link to="/" className="inline-block mb-5">
              <div className="bg-brand-orange text-white font-display font-bold text-lg px-4 py-2 tracking-wide uppercase shadow-sm rounded-md">
                Premier Construction
              </div>
            </Link>
            <p className="text-gray-400 text-sm leading-relaxed mb-6 font-sans max-w-xs">
              Delivering uncompromising quality construction with precision, integrity, and on-time execution since 1998.
            </p>
            {/* Socials */}
            <div className="flex items-center gap-3">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  aria-label={s.label}
                  className="w-9 h-9 flex items-center justify-center rounded-lg bg-white/5 hover:bg-brand-orange hover:text-white text-gray-400 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-brand-orange/20"
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>

          {/* Company Links */}
          <div>
            <h4 className="text-white font-display font-bold text-sm tracking-widest uppercase mb-5 flex items-center gap-2">
              <span className="w-4 h-0.5 bg-brand-orange rounded-full inline-block"></span>
              Company
            </h4>
            <ul className="space-y-3">
              {companyLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.path}
                    className="text-gray-400 hover:text-brand-orange text-sm font-sans flex items-center gap-1.5 group transition-colors duration-200"
                  >
                    <ArrowRight size={12} className="opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all duration-200" />
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services Links */}
          <div>
            <h4 className="text-white font-display font-bold text-sm tracking-widest uppercase mb-5 flex items-center gap-2">
              <span className="w-4 h-0.5 bg-brand-orange rounded-full inline-block"></span>
              Services
            </h4>
            <ul className="space-y-3">
              {serviceLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.path}
                    className="text-gray-400 hover:text-brand-orange text-sm font-sans flex items-center gap-1.5 group transition-colors duration-200"
                  >
                    <ArrowRight size={12} className="opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all duration-200" />
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Resources + Contact */}
          <div>
            <h4 className="text-white font-display font-bold text-sm tracking-widest uppercase mb-5 flex items-center gap-2">
              <span className="w-4 h-0.5 bg-brand-orange rounded-full inline-block"></span>
              Resources
            </h4>
            <ul className="space-y-3 mb-8">
              {resourceLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.path}
                    className="text-gray-400 hover:text-brand-orange text-sm font-sans flex items-center gap-1.5 group transition-colors duration-200"
                  >
                    <ArrowRight size={12} className="opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all duration-200" />
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-gray-500 text-xs font-sans text-center md:text-left">
            &copy; {currentYear} Apex Horizon Group. All rights reserved. Built with precision &amp; purpose.
          </p>
          <div className="flex flex-wrap justify-center gap-4 md:gap-6">
            {['Privacy Policy', 'Terms of Service', 'Accessibility', 'Sitemap'].map((item) => (
              <a
                key={item}
                href="#"
                className="text-gray-500 hover:text-brand-orange text-xs font-sans transition-colors duration-200"
              >
                {item}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};
