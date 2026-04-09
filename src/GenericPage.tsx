import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { motion } from 'motion/react';
import { pageData } from './pageData';
import { ArrowRight, ChevronRight } from 'lucide-react';

export default function GenericPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const pathParts = location.pathname.split('/').filter(Boolean);
  const slug = pathParts[pathParts.length - 1];
  
  // Get data for this slug or use fallback
  const data = pageData[slug] || {
    title: (slug || 'Page').split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' '),
    category: pathParts[0]?.toUpperCase() || 'OVERVIEW',
    heroText: 'Building excellence through innovation and integrity.',
    sections: [
      {
        title: 'Information Unavailable',
        content: 'This section is currently being updated with the latest information. Please check back soon.'
      }
    ]
  };

  return (
    <div className="min-h-screen bg-white font-sans selection:bg-brand-orange selection:text-white flex flex-col pt-20">
      <Navbar />
      
      {/* Hero Section */}
      <section className="bg-brand-slate py-20 text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-1/3 h-full bg-brand-orange/10 transform skew-x-12 translate-x-1/2"></div>
        <div className="container mx-auto px-6 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl"
          >
            <div className="flex items-center gap-2 text-brand-orange font-bold tracking-widest text-sm mb-4">
              <span className="w-8 h-px bg-brand-orange"></span>
              {data.category}
            </div>
            <h1 className="text-5xl md:text-6xl font-display font-bold mb-6 leading-tight">
              {data.title}
            </h1>
            <p className="text-xl text-gray-300 leading-relaxed max-w-2xl">
              {data.heroText}
            </p>
          </motion.div>
        </div>
      </section>

      {/* Main Content Sections */}
      <main className="flex-1">
        <div className="container mx-auto px-6 py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
            
            {/* Left Column: Content */}
            <div className="lg:col-span-8">
              {data.sections.map((section, idx) => (
                <motion.div 
                  key={idx}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1, duration: 0.5 }}
                  className="mb-16 last:mb-0"
                >
                  <div className="flex items-center gap-4 mb-6">
                    {section.icon && <section.icon className="text-brand-orange w-8 h-8" />}
                    <h2 className="text-3xl font-display font-bold text-brand-slate uppercase tracking-tight">
                      {section.title}
                    </h2>
                  </div>
                  
                  {section.content && (
                    <div className="prose prose-lg text-gray-600 leading-relaxed mb-8">
                      {section.image && (
                        <div className="mb-8 rounded-3xl overflow-hidden shadow-lg">
                          <img 
                            src={section.image} 
                            alt={section.title} 
                            className="w-full h-auto object-cover max-h-[500px]"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                      )}
                      {Array.isArray(section.content) ? (
                        section.content.map((p, i) => <p key={i} className="mb-4">{p}</p>)
                      ) : (
                        <p>{section.content}</p>
                      )}
                    </div>
                  )}

                  {section.items && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
                      {section.items.map((item, i) => (
                        <div key={i} className="bg-gray-50 p-6 rounded-2xl border border-gray-100 hover:border-brand-orange/30 transition-all group">
                          <div className="flex items-start gap-4">
                            {item.icon ? (
                              <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-brand-orange shadow-sm group-hover:bg-brand-orange group-hover:text-white transition-colors">
                                <item.icon size={24} />
                              </div>
                            ) : (
                              <div className="w-2 h-2 rounded-full bg-brand-orange mt-2 flex-shrink-0" />
                            )}
                            <div>
                              <h3 className="font-bold text-brand-slate mb-1">{item.title}</h3>
                              <p className="text-sm text-gray-500 leading-relaxed">{item.desc}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              ))}
            </div>

            {/* Right Column: Sidebar / CTA */}
            <div className="lg:col-span-4">
              <div className="sticky top-32 space-y-8">
                {/* Related Links / Fast Navigation */}
                <div className="bg-brand-slate text-white p-8 rounded-3xl shadow-xl overflow-hidden relative">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-brand-orange opacity-20 transform translate-x-8 -translate-y-8 rounded-full"></div>
                  <h3 className="text-xl font-bold mb-6 relative z-10">Need a specialized solution?</h3>
                  <p className="text-gray-400 mb-8 relative z-10">Our team is ready to help you navigate the complexities of your next project.</p>
                  <button 
                    onClick={() => navigate('/#contact')}
                    className="w-full bg-brand-orange hover:bg-orange-600 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 transition-all transform hover:-translate-y-1 shadow-lg shadow-brand-orange/20"
                  >
                    Contact Us Today
                    <ArrowRight size={18} />
                  </button>
                </div>

                <div className="bg-gray-50 p-8 rounded-3xl border border-gray-100">
                  <h3 className="text-lg font-bold text-brand-slate mb-6 flex items-center gap-2">
                    Industry Insights
                    <ChevronRight size={16} className="text-brand-orange" />
                  </h3>
                  <div className="space-y-4">
                    <div className="group cursor-pointer" onClick={() => navigate('/resources/guides')}>
                      <div className="text-xs text-brand-orange font-bold uppercase mb-1">Guide</div>
                      <div className="text-brand-slate font-medium group-hover:text-brand-orange transition-colors">Building Excellence in 2026</div>
                    </div>
                    <div className="group cursor-pointer" onClick={() => navigate('/resources/news')}>
                      <div className="text-xs text-brand-orange font-bold uppercase mb-1">News</div>
                      <div className="text-brand-slate font-medium group-hover:text-brand-orange transition-colors">Safety Records Broken</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>
      </main>

      {/* CTA Footer Section */}
      <section className="bg-gray-50 py-20 border-t border-gray-100">
        <div className="container mx-auto px-6 text-center">
          <h2 className="text-4xl font-display font-bold text-brand-slate mb-8">Ready to start your project?</h2>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button 
              onClick={() => navigate('/#contact')}
              className="bg-brand-orange hover:bg-orange-600 text-white px-10 py-4 rounded-xl font-bold transition-all shadow-lg shadow-brand-orange/20 transform hover:-translate-y-1"
            >
              Request a Quote
            </button>
            <button 
              onClick={() => navigate('/services/completed-projects')}
              className="bg-white border-2 border-brand-slate text-brand-slate px-10 py-4 rounded-xl font-bold hover:bg-brand-slate hover:text-white transition-all transform hover:-translate-y-1"
            >
              View Our Work
            </button>
          </div>
        </div>
      </section>
      
      <Footer />
    </div>
  );
}
