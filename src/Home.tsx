import React, { useState, useEffect, useCallback } from 'react';
import {
  Building2, HardHat, Ruler, ChevronLeft, ChevronRight,
  Phone, Mail, MapPin, ArrowRight, ArrowUpRight,
  CheckCircle2, ChevronDown, Loader2
} from 'lucide-react';
import { useLocation, Link } from 'react-router-dom';
import useEmblaCarousel from 'embla-carousel-react';
import { motion, AnimatePresence } from 'motion/react';

// --- Components ---

import { Navbar } from './Navbar';
import { Footer } from './Footer';

const Hero = () => {
  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, targetId: string) => {
    e.preventDefault();
    const element = document.getElementById(targetId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section id="about" className="relative min-h-screen flex items-center justify-center overflow-hidden pt-36 pb-24">
      {/* Background Image */}
      <div className="absolute inset-0 z-0 bg-brand-slate">
        <img
          src="https://picsum.photos/seed/constructionhero/1920/1080"
          alt="Construction Site"
          className="w-full h-full object-cover opacity-70"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-brand-slate/95 to-brand-slate/40"></div>
      </div>

      <div className="container mx-auto px-6 relative z-10 text-white">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="max-w-3xl"
        >
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-display font-bold leading-[1.1] tracking-tight mb-6">
            BUILDING <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-gray-300 to-gray-500">TOMORROW'S</span> <br />
            FOUNDATIONS
          </h1>
          <p className="text-lg md:text-xl text-gray-300 mb-10 max-w-xl font-sans font-light">
            We deliver uncompromising quality, on-time execution, and exceptional value for commercial and residential projects across the region.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <a href="#contact" onClick={(e) => handleNavClick(e, 'contact')} className="bg-brand-orange hover:bg-orange-600 text-white font-display text-lg tracking-wider px-8 py-4 flex items-center justify-center gap-2 interactive-hover hover:scale-105 transition-transform duration-300 shadow-[0_10px_20px_rgba(249,115,22,0.3)] rounded-md">
              START YOUR PROJECT <ArrowRight size={20} />
            </a>
            <a href="#portfolio" onClick={(e) => handleNavClick(e, 'portfolio')} className="bg-white/5 hover:bg-white/10 backdrop-blur-sm text-white font-display text-lg tracking-wider px-8 py-4 flex items-center justify-center interactive-hover hover:scale-105 transition-transform duration-300 border border-white/20 rounded-md">
              VIEW OUR WORK
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

const Features = () => {
  const features = [
    {
      icon: <Building2 size={40} className="text-brand-orange mb-4" />,
      title: "Commercial Build-Outs",
      description: "From office spaces to retail environments, we construct commercial spaces that drive business success.",
      link: "/services/commercial-construction"
    },
    {
      icon: <HardHat size={40} className="text-brand-orange mb-4" />,
      title: "Industrial Facilities",
      description: "Robust, scalable, and safe industrial construction tailored to your operational requirements.",
      link: "/services/general-contracting"
    },
    {
      icon: <Ruler size={40} className="text-brand-orange mb-4" />,
      title: "Custom Residential",
      description: "Bringing architectural visions to life with precision craftsmanship and premium materials.",
      link: "/services/residential-construction"
    }
  ];

  return (
    <section id="services" className="py-24 bg-brand-light overflow-hidden">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-2xl mx-auto mb-16"
        >
          <h2 className="text-brand-orange text-sm font-bold tracking-widest mb-2 uppercase">OUR EXPERTISE</h2>
          <h3 className="text-4xl md:text-5xl font-display font-bold text-brand-slate uppercase">COMPREHENSIVE SOLUTIONS</h3>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <Link
              key={index}
              to={feature.link || '#'}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ delay: index * 0.2, duration: 0.6 }}
              className="p-8 border border-gray-100 bg-white shadow-sm hover:shadow-2xl interactive-hover group rounded-3xl hover:-translate-y-2 transition-all duration-300 block"
            >
              <div className="transition-opacity duration-300">
                <div className="bg-brand-light/50 w-16 h-16 rounded-2xl flex items-center justify-center mb-6 text-brand-orange shadow-inner">
                  {feature.icon}
                </div>
                <h4 className="text-2xl font-display font-bold mb-3 text-brand-slate group-hover:text-brand-orange transition-colors">{feature.title}</h4>
                <p className="text-brand-gray font-sans leading-relaxed">
                  {feature.description}
                </p>
                <div className="mt-6 flex items-center gap-2 text-brand-orange font-bold text-sm opacity-0 group-hover:opacity-100 transition-opacity">
                  LEARN MORE <ArrowRight size={16} />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

const Portfolio = () => {
  const projects = [
    {
      title: "Skyline Corporate Center",
      category: "Commercial",
      date: "Completed 2025",
      image: "https://picsum.photos/seed/building1/800/600",
      link: "/services/commercial-construction"
    },
    {
      title: "Nexus Industrial Park",
      category: "Industrial",
      date: "Completed 2024",
      image: "https://picsum.photos/seed/industrial1/800/600",
      link: "/services/general-contracting"
    },
    {
      title: "The Vertex Residences",
      category: "Residential",
      date: "Ongoing",
      image: "https://picsum.photos/seed/residential1/800/600",
      link: "/services/residential-construction"
    }
  ];

  return (
    <section id="portfolio" className="py-24 bg-white overflow-hidden">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6"
        >
          <div className="max-w-2xl">
            <h2 className="text-brand-orange text-sm font-bold tracking-widest mb-2 uppercase">PROJECT PORTFOLIO</h2>
            <h3 className="text-4xl md:text-5xl font-display font-bold text-brand-slate uppercase">OUR RECENT WORK</h3>
          </div>
          <Link
            to="/services/completed-projects"
            className="bg-brand-orange hover:bg-orange-600 text-white font-display text-xs md:text-sm font-bold tracking-widest px-8 py-4 rounded-xl flex items-center gap-2 transition-all transform hover:-translate-y-1 shadow-lg shadow-brand-orange/20 uppercase"
          >
            View All Projects <ArrowRight size={18} />
          </Link>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8 relative">
          {/* Subtle timeline track in background (desktop) */}
          <div className="hidden md:block absolute top-[40%] left-0 right-0 h-0.5 bg-gray-200 -z-10 rounded-full"></div>

          {projects.map((project, index) => (
            <Link
              key={index}
              to={project.link || '#'}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ delay: index * 0.2, duration: 0.6 }}
              className="group cursor-pointer bg-white rounded-3xl p-4 shadow-sm hover:shadow-2xl interactive-hover hover:-translate-y-2 transition-all duration-300 border border-gray-50 block"
            >
              <div className="relative overflow-hidden mb-6 aspect-video bg-gray-100 rounded-2xl shadow-inner">
                <img
                  src={project.image}
                  alt={project.title}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-brand-slate/0 group-hover:bg-brand-slate/30 transition-colors duration-300 flex items-center justify-center">
                  <div className="opacity-0 group-hover:opacity-100 transform translate-y-4 group-hover:translate-y-0 transition-all duration-300 bg-white p-3 rounded-md shadow-xl">
                    <ArrowUpRight className="text-brand-orange" size={24} />
                  </div>
                </div>
              </div>
              <div className="px-2">
                <div className="flex items-center gap-4 mb-3">
                  <div className="w-3 h-3 rounded-full bg-brand-orange shadow-[0_0_8px_rgba(249,115,22,0.6)]"></div>
                  <span className="text-sm font-bold text-brand-orange uppercase tracking-wider">{project.date}</span>
                </div>
                <h4 className="text-2xl font-display font-bold text-brand-slate mb-1 group-hover:text-brand-orange transition-colors duration-300">{project.title}</h4>
                <p className="text-brand-gray font-sans">{project.category}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

const Testimonials = () => {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });

  const scrollPrev = useCallback(() => {
    if (emblaApi) emblaApi.scrollPrev();
  }, [emblaApi]);

  const scrollNext = useCallback(() => {
    if (emblaApi) emblaApi.scrollNext();
  }, [emblaApi]);

  const testimonials = [
    {
      quote: "Apex Horizon Group delivered our new corporate headquarters two weeks ahead of schedule and under budget. Their attention to detail and communication throughout the process was unmatched.",
      author: "Sarah Jenkins",
      role: "CEO, TechFlow Inc."
    },
    {
      quote: "Finding a reliable contractor for industrial renovations is tough. Apex Horizon Group exceeded our expectations with their safety protocols and minimal disruption to our ongoing operations.",
      author: "Michael Chang",
      role: "Operations Director, Core Logistics"
    },
    {
      quote: "The craftsmanship on our custom home build is breathtaking. The team was professional, transparent, and truly cared about bringing our vision to life.",
      author: "David & Elena Rodriguez",
      role: "Homeowners"
    }
  ];

  return (
    <section id="testimonials" className="py-24 bg-brand-slate text-white overflow-hidden relative">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5" style={{ backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)', backgroundSize: '30px 30px' }}></div>

      <div className="container mx-auto px-6 relative z-10">
        <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
          <div>
            <h2 className="text-brand-orange text-sm font-bold tracking-widest mb-2 uppercase">CLIENT SUCCESS</h2>
            <h3 className="text-4xl md:text-5xl font-display font-bold uppercase">TRUSTED BY INDUSTRY LEADERS</h3>
          </div>
          <div className="flex gap-2">
            <button onClick={scrollPrev} className="p-3 border border-white/20 hover:bg-white/10 bg-white/5 transition-colors duration-300 rounded-md hover:scale-105 active:scale-95">
              <ChevronLeft size={24} />
            </button>
            <button onClick={scrollNext} className="p-3 border border-white/20 hover:bg-white/10 bg-white/5 transition-colors duration-300 rounded-md hover:scale-105 active:scale-95">
              <ChevronRight size={24} />
            </button>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
          className="overflow-hidden cursor-grab active:cursor-grabbing"
          ref={emblaRef}
        >
          <div className="flex">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="flex-[0_0_100%] min-w-0 md:flex-[0_0_80%] lg:flex-[0_0_60%] pl-4 md:pl-8 first:pl-0 pt-4 pb-12">
                <div className="bg-white/5 border border-white/10 p-8 md:p-12 h-full flex flex-col justify-between interactive-hover hover:bg-white/10 rounded-3xl hover:-translate-y-2 transition-all duration-300 hover:shadow-2xl hover:shadow-black/20">
                  <p className="text-xl md:text-2xl font-sans font-light leading-relaxed mb-8 italic">
                    "{testimonial.quote}"
                  </p>
                  <div>
                    <p className="font-display text-xl font-bold text-brand-orange tracking-wide">{testimonial.author}</p>
                    <p className="text-gray-400 font-sans text-sm">{testimonial.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

const ContactCTA = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    projectType: 'Commercial',
    details: ''
  });

  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('submitting');

    // The user requested:
    // Subject: [First Name] [Last Name] - [Project Type]
    // Body: [Project Details] followed by Name, Email, Phone.
    const subject = `${formData.firstName} ${formData.lastName} - ${formData.projectType}`;
    const body = `${formData.details}\n\n${formData.firstName} ${formData.lastName}\n${formData.email}\n${formData.phone}`;

    try {
      // Note: In a real environment, you would use a unique Formspree ID or a serverless function.
      // For this demonstration, we are using a direct fetch.
      // To activate, the user should replace 'high.joshua42@gmail.com' with a Formspree ID
      // or use a service like EmailJS / Resend.

      const response = await fetch('https://formspree.io/f/xnjoykqv', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          _subject: subject,
          message: body,
          ...formData
        })
      });

      if (response.ok) {
        setStatus('success');
        // Reset form
        setFormData({
          firstName: '',
          lastName: '',
          email: '',
          phone: '',
          projectType: 'Commercial',
          details: ''
        });
      } else {
        setStatus('error');
      }
    } catch (error) {
      console.error('Submission error:', error);
      setStatus('error');
    }
  };

  return (
    <section id="contact" className="py-24 bg-brand-light relative">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8 }}
          className="bg-white shadow-2xl overflow-hidden flex flex-col lg:flex-row border border-gray-100 rounded-[2.5rem]"
        >
          {/* Contact Info Side */}
          <div className="bg-brand-slate text-white p-12 lg:w-2/5 flex flex-col justify-between relative overflow-hidden">
            <div className="absolute -top-32 -right-32 w-96 h-96 bg-brand-orange rounded-full opacity-10 blur-3xl"></div>
            <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-blue-500 rounded-full opacity-10 blur-3xl"></div>

            <div className="relative z-10">
              <h3 className="text-3xl font-display font-bold mb-6 uppercase tracking-tight">READY TO BUILD?</h3>
              <p className="text-gray-300 font-sans mb-12 text-lg font-light leading-relaxed">
                Contact us today to discuss your project requirements. Our team of experts is ready to provide a detailed consultation and estimate.
              </p>

              <div className="space-y-8 font-sans">
                <div className="flex items-center gap-6 group">
                  <div className="bg-white/10 p-4 rounded-2xl text-brand-orange group-hover:scale-110 group-hover:bg-brand-orange group-hover:text-white transition-all duration-300 shadow-lg">
                    <Phone size={24} />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-widest font-display font-bold mb-1">Call Us</p>
                    <p className="text-xl font-medium">(555) 123-4567</p>
                  </div>
                </div>
                <div className="flex items-center gap-6 group">
                  <div className="bg-white/10 p-4 rounded-2xl text-brand-orange group-hover:scale-110 group-hover:bg-brand-orange group-hover:text-white transition-all duration-300 shadow-lg">
                    <Mail size={24} />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-widest font-display font-bold mb-1">Email Us</p>
                    <p className="text-xl font-medium">estimating@apexhorizon.com</p>
                  </div>
                </div>
                <div className="flex items-center gap-6 group">
                  <div className="bg-white/10 p-4 rounded-2xl text-brand-orange group-hover:scale-110 group-hover:bg-brand-orange group-hover:text-white transition-all duration-300 shadow-lg">
                    <MapPin size={24} />
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-widest font-display font-bold mb-1">Office</p>
                    <p className="text-xl font-medium">100 Horizon Way<br />Houston, TX 77002</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Form Side */}
          <div className="p-12 lg:w-3/5 bg-white relative">
            <AnimatePresence mode="wait">
              {status === 'success' ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="h-full flex flex-col items-center justify-center text-center py-12"
                >
                  <div className="w-24 h-24 bg-brand-orange/10 rounded-full flex items-center justify-center mb-8">
                    <CheckCircle2 size={56} className="text-brand-orange" />
                  </div>
                  <h3 className="text-4xl font-display font-bold mb-4 text-brand-slate uppercase">REQUEST RECEIVED</h3>
                  <p className="text-brand-gray text-lg max-w-md font-sans leading-relaxed">
                    Thank you, {formData.firstName || 'there'}! Your estimate request has been sent to our team at high.joshua42@gmail.com. We'll be in touch within 24 hours.
                  </p>
                  <button
                    onClick={() => setStatus('idle')}
                    className="mt-12 text-brand-orange font-bold flex items-center gap-2 hover:gap-4 transition-all"
                  >
                    SEND ANOTHER REQUEST <ArrowRight size={20} />
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  key="form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <h3 className="text-2xl font-display font-bold mb-8 text-brand-slate uppercase tracking-tight">REQUEST AN ESTIMATE</h3>
                  <form className="space-y-6 font-sans" onSubmit={handleSubmit}>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">First Name</label>
                        <input
                          type="text"
                          name="firstName"
                          required
                          value={formData.firstName}
                          onChange={handleChange}
                          className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-5 py-4 focus:outline-none focus:border-brand-orange focus:ring-4 focus:ring-brand-orange/5 transition-all duration-300 placeholder:text-gray-300"
                          placeholder="John"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Last Name</label>
                        <input
                          type="text"
                          name="lastName"
                          required
                          value={formData.lastName}
                          onChange={handleChange}
                          className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-5 py-4 focus:outline-none focus:border-brand-orange focus:ring-4 focus:ring-brand-orange/5 transition-all duration-300 placeholder:text-gray-300"
                          placeholder="Doe"
                        />
                      </div>
                    </div>
                    <div className="grid md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Email Address</label>
                        <input
                          type="email"
                          name="email"
                          required
                          value={formData.email}
                          onChange={handleChange}
                          className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-5 py-4 focus:outline-none focus:border-brand-orange focus:ring-4 focus:ring-brand-orange/5 transition-all duration-300 placeholder:text-gray-300"
                          placeholder="john@example.com"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Phone Number</label>
                        <input
                          type="tel"
                          name="phone"
                          required
                          value={formData.phone}
                          onChange={handleChange}
                          className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-5 py-4 focus:outline-none focus:border-brand-orange focus:ring-4 focus:ring-brand-orange/5 transition-all duration-300 placeholder:text-gray-300"
                          placeholder="(555) 000-0000"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Project Type</label>
                      <div className="relative">
                        <select
                          name="projectType"
                          value={formData.projectType}
                          onChange={handleChange}
                          className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-5 py-4 focus:outline-none focus:border-brand-orange focus:ring-4 focus:ring-brand-orange/5 transition-all duration-300 appearance-none cursor-pointer"
                        >
                          <option>Commercial</option>
                          <option>Industrial</option>
                          <option>Residential</option>
                          <option>Other</option>
                        </select>
                        <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-gray-400">
                          <ChevronDown size={20} />
                        </div>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-400 uppercase tracking-widest mb-2 ml-1">Project Details</label>
                      <textarea
                        name="details"
                        required
                        rows={4}
                        value={formData.details}
                        onChange={handleChange}
                        className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-5 py-4 focus:outline-none focus:border-brand-orange focus:ring-4 focus:ring-brand-orange/5 transition-all duration-300 resize-none placeholder:text-gray-300"
                        placeholder="Tell us about your project timeline, budget, and specific requirements..."
                      ></textarea>
                    </div>
                    <button
                      type="submit"
                      disabled={status === 'submitting'}
                      className="w-full bg-brand-orange hover:bg-orange-600 disabled:bg-brand-orange/50 text-white font-display font-bold text-lg tracking-widest py-5 transition-all duration-300 shadow-[0_10px_20px_rgba(249,115,22,0.2)] hover:shadow-[0_15px_30px_rgba(249,115,22,0.4)] rounded-xl hover:-translate-y-1 mt-4 flex items-center justify-center gap-3 active:scale-95"
                    >
                      {status === 'submitting' ? (
                        <>
                          <Loader2 className="animate-spin" size={24} /> SENDING...
                        </>
                      ) : (
                        <>
                          SUBMIT REQUEST <ArrowRight size={20} />
                        </>
                      )}
                    </button>
                    {status === 'error' && (
                      <p className="text-red-500 text-center text-sm font-bold mt-4">There was an error sending your request. Please try again or call us.</p>
                    )}
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    </section>
  );
};



export default function Home() {
  const { hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const id = hash.replace('#', '');
      const element = document.getElementById(id);
      if (element) {
        setTimeout(() => {
          element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
      }
    }
  }, [hash]);

  return (
    <div className="min-h-screen bg-brand-light font-sans selection:bg-brand-orange selection:text-white">
      <Navbar />
      <main>
        <Hero />
        <Features />
        <Portfolio />
        <Testimonials />
        <ContactCTA />
      </main>
      <Footer />
    </div>
  );
}

