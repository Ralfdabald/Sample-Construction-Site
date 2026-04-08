import React, { useState, useEffect, useCallback } from 'react';
import { Building2, HardHat, Ruler, ChevronLeft, ChevronRight, Phone, Mail, MapPin, ArrowRight, CheckCircle2 } from 'lucide-react';
import useEmblaCarousel from 'embla-carousel-react';
import { motion } from 'motion/react';

// --- Components ---

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 w-full z-50 transition-all duration-300 ${
        scrolled ? 'bg-brand-dark shadow-lg py-3' : 'bg-transparent py-5'
      }`}
    >
      <div className="container mx-auto px-6 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="bg-brand-red text-white font-display font-bold text-2xl px-3 py-1 tracking-wider italic transform -skew-x-12">
            BUILD<span className="text-white/80">PRO</span>
          </div>
        </div>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-semibold tracking-wider text-white">
          <a href="#about" className="hover:text-brand-red transition-colors">ABOUT</a>
          <a href="#services" className="hover:text-brand-red transition-colors">OUR WORK</a>
          <a href="#testimonials" className="hover:text-brand-red transition-colors">REVIEWS</a>
          <a href="#contact" className="bg-brand-red hover:bg-red-700 text-white px-6 py-2 transition-colors">
            GET A QUOTE
          </a>
        </nav>
      </div>
    </header>
  );
};

const Hero = () => {
  return (
    <section className="relative h-screen min-h-[600px] flex items-center justify-center overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <img
          src="https://picsum.photos/seed/constructionsite/1920/1080?blur=2"
          alt="Construction Site"
          className="w-full h-full object-cover"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-brand-dark/90 to-brand-dark/40"></div>
      </div>

      <div className="container mx-auto px-6 relative z-10 text-white mt-16">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="max-w-3xl"
        >
          <div className="inline-block bg-brand-red text-white font-semibold tracking-widest text-xs px-3 py-1 mb-6">
            PREMIER CONSTRUCTION SERVICES
          </div>
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold leading-[0.9] tracking-tight mb-6">
            BUILDING <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-white to-gray-400">TOMORROW'S</span> <br />
            FOUNDATIONS
          </h1>
          <p className="text-lg md:text-xl text-gray-300 mb-10 max-w-xl font-sans font-light">
            We deliver uncompromising quality, on-time execution, and exceptional value for commercial and residential projects.
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <a href="#contact" className="bg-brand-red hover:bg-red-700 text-white font-display text-lg tracking-wider px-8 py-4 flex items-center justify-center gap-2 transition-all">
              START YOUR PROJECT <ArrowRight size={20} />
            </a>
            <a href="#services" className="bg-white/10 hover:bg-white/20 backdrop-blur-sm text-white font-display text-lg tracking-wider px-8 py-4 flex items-center justify-center transition-all border border-white/20">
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
      icon: <Building2 size={40} className="text-brand-red mb-4" />,
      title: "Commercial Build-Outs",
      description: "From office spaces to retail environments, we construct commercial spaces that drive business success."
    },
    {
      icon: <HardHat size={40} className="text-brand-red mb-4" />,
      title: "Industrial Facilities",
      description: "Robust, scalable, and safe industrial construction tailored to your operational requirements."
    },
    {
      icon: <Ruler size={40} className="text-brand-red mb-4" />,
      title: "Custom Residential",
      description: "Bringing architectural visions to life with precision craftsmanship and premium materials."
    }
  ];

  return (
    <section id="services" className="py-24 bg-white">
      <div className="container mx-auto px-6">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-brand-red text-sm font-bold tracking-widest mb-2">OUR EXPERTISE</h2>
          <h3 className="text-4xl md:text-5xl font-bold text-brand-dark">COMPREHENSIVE CONSTRUCTION SOLUTIONS</h3>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <motion.div 
              key={index}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.2 }}
              className="p-8 border border-gray-100 bg-gray-50 hover:bg-white hover:shadow-xl transition-all duration-300 group"
            >
              <div className="transform group-hover:-translate-y-2 transition-transform duration-300">
                {feature.icon}
                <h4 className="text-2xl font-bold mb-3 text-brand-dark">{feature.title}</h4>
                <p className="text-gray-600 font-sans leading-relaxed">
                  {feature.description}
                </p>
              </div>
            </motion.div>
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
      quote: "BuildPro delivered our new corporate headquarters two weeks ahead of schedule and under budget. Their attention to detail and communication throughout the process was unmatched.",
      author: "Sarah Jenkins",
      role: "CEO, TechFlow Inc."
    },
    {
      quote: "Finding a reliable contractor for industrial renovations is tough. BuildPro exceeded our expectations with their safety protocols and minimal disruption to our ongoing operations.",
      author: "Michael Chang",
      role: "Operations Director, Apex Logistics"
    },
    {
      quote: "The craftsmanship on our custom home build is breathtaking. The team was professional, transparent, and truly cared about bringing our vision to life.",
      author: "David & Elena Rodriguez",
      role: "Homeowners"
    }
  ];

  return (
    <section id="testimonials" className="py-24 bg-brand-dark text-white overflow-hidden relative">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5" style={{ backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)', backgroundSize: '30px 30px' }}></div>
      
      <div className="container mx-auto px-6 relative z-10">
        <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
          <div>
            <h2 className="text-brand-red text-sm font-bold tracking-widest mb-2">CLIENT SUCCESS</h2>
            <h3 className="text-4xl md:text-5xl font-bold">TRUSTED BY INDUSTRY LEADERS</h3>
          </div>
          <div className="flex gap-2">
            <button onClick={scrollPrev} className="p-3 border border-white/20 hover:bg-white/10 transition-colors">
              <ChevronLeft size={24} />
            </button>
            <button onClick={scrollNext} className="p-3 border border-white/20 hover:bg-white/10 transition-colors">
              <ChevronRight size={24} />
            </button>
          </div>
        </div>

        <div className="overflow-hidden" ref={emblaRef}>
          <div className="flex">
            {testimonials.map((testimonial, index) => (
              <div key={index} className="flex-[0_0_100%] min-w-0 md:flex-[0_0_80%] lg:flex-[0_0_60%] pl-4 md:pl-8 first:pl-0">
                <div className="bg-white/5 border border-white/10 p-8 md:p-12 h-full flex flex-col justify-between">
                  <p className="text-xl md:text-2xl font-sans font-light leading-relaxed mb-8 italic">
                    "{testimonial.quote}"
                  </p>
                  <div>
                    <p className="font-display text-xl font-bold text-brand-red tracking-wide">{testimonial.author}</p>
                    <p className="text-gray-400 font-sans text-sm">{testimonial.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

const ContactCTA = () => {
  return (
    <section id="contact" className="py-24 bg-gray-100 relative">
      <div className="container mx-auto px-6">
        <div className="bg-white shadow-2xl overflow-hidden flex flex-col lg:flex-row">
          {/* Contact Info Side */}
          <div className="bg-brand-dark text-white p-12 lg:w-2/5 flex flex-col justify-between relative">
            <div className="absolute top-0 right-0 w-64 h-64 bg-brand-red rounded-bl-full opacity-10"></div>
            
            <div className="relative z-10">
              <h3 className="text-3xl font-bold mb-6">READY TO BUILD?</h3>
              <p className="text-gray-300 font-sans mb-12">
                Contact us today to discuss your project requirements. Our team of experts is ready to provide a detailed consultation and estimate.
              </p>

              <div className="space-y-6 font-sans">
                <div className="flex items-start gap-4">
                  <div className="bg-brand-red/20 p-3 rounded-full text-brand-red">
                    <Phone size={20} />
                  </div>
                  <div>
                    <p className="text-sm text-gray-400 uppercase tracking-wider font-display">Call Us</p>
                    <p className="text-lg">(555) 123-4567</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="bg-brand-red/20 p-3 rounded-full text-brand-red">
                    <Mail size={20} />
                  </div>
                  <div>
                    <p className="text-sm text-gray-400 uppercase tracking-wider font-display">Email Us</p>
                    <p className="text-lg">estimating@buildpro.com</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="bg-brand-red/20 p-3 rounded-full text-brand-red">
                    <MapPin size={20} />
                  </div>
                  <div>
                    <p className="text-sm text-gray-400 uppercase tracking-wider font-display">Office</p>
                    <p className="text-lg">100 Construction Way<br/>Houston, TX 77002</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Form Side */}
          <div className="p-12 lg:w-3/5">
            <h3 className="text-2xl font-bold mb-8 text-brand-dark">REQUEST AN ESTIMATE</h3>
            <form className="space-y-6 font-sans" onSubmit={(e) => e.preventDefault()}>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">First Name</label>
                  <input type="text" className="w-full border border-gray-300 px-4 py-3 focus:outline-none focus:border-brand-red focus:ring-1 focus:ring-brand-red transition-colors" placeholder="John" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Last Name</label>
                  <input type="text" className="w-full border border-gray-300 px-4 py-3 focus:outline-none focus:border-brand-red focus:ring-1 focus:ring-brand-red transition-colors" placeholder="Doe" />
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email Address</label>
                  <input type="email" className="w-full border border-gray-300 px-4 py-3 focus:outline-none focus:border-brand-red focus:ring-1 focus:ring-brand-red transition-colors" placeholder="john@example.com" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
                  <input type="tel" className="w-full border border-gray-300 px-4 py-3 focus:outline-none focus:border-brand-red focus:ring-1 focus:ring-brand-red transition-colors" placeholder="(555) 000-0000" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Project Type</label>
                <select className="w-full border border-gray-300 px-4 py-3 focus:outline-none focus:border-brand-red focus:ring-1 focus:ring-brand-red transition-colors bg-white">
                  <option>Commercial</option>
                  <option>Industrial</option>
                  <option>Residential</option>
                  <option>Other</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Project Details</label>
                <textarea rows={4} className="w-full border border-gray-300 px-4 py-3 focus:outline-none focus:border-brand-red focus:ring-1 focus:ring-brand-red transition-colors resize-none" placeholder="Tell us about your project timeline, budget, and specific requirements..."></textarea>
              </div>
              <button type="submit" className="w-full bg-brand-red hover:bg-red-700 text-white font-display text-lg tracking-wider py-4 transition-colors">
                SUBMIT REQUEST
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

const Footer = () => {
  return (
    <footer className="bg-brand-dark text-gray-400 py-12 border-t border-white/10">
      <div className="container mx-auto px-6 flex flex-col md:flex-row justify-between items-center">
        <div className="flex items-center gap-2 mb-4 md:mb-0">
          <div className="bg-brand-red text-white font-display font-bold text-xl px-2 py-1 tracking-wider italic transform -skew-x-12">
            BUILD<span className="text-white/80">PRO</span>
          </div>
        </div>
        <div className="text-sm font-sans">
          &copy; {new Date().getFullYear()} BuildPro Construction. All rights reserved.
        </div>
      </div>
    </footer>
  );
};

export default function App() {
  return (
    <div className="min-h-screen bg-gray-50 font-sans selection:bg-brand-red selection:text-white">
      <Navbar />
      <main>
        <Hero />
        <Features />
        <Testimonials />
        <ContactCTA />
      </main>
      <Footer />
    </div>
  );
}
