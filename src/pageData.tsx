import { 
  Users, Award, Shield, History, Target, Briefcase, 
  HardHat, PencilRuler, Building, Tools, Warehouse, 
  Home, ClipboardCheck, MapPin, Search, GraduationCap, 
  Heart, Coffee, BookOpen, Lightbulb, HelpCircle, 
  FileText, Newspaper, BarChart, CheckCircle
} from 'lucide-react';

export interface PageContent {
  title: string;
  category: string;
  heroText: string;
  sections: {
    title: string;
    content?: string | string[];
    icon?: any;
    items?: { title: string; desc: string; icon?: any }[];
  }[];
}

export const pageData: Record<string, PageContent> = {
  // ABOUT SECTION
  'about': {
    title: 'About Us',
    category: 'ABOUT',
    heroText: 'Building the foundation of tomorrow with decades of expertise and a commitment to excellence.',
    sections: [
      {
        title: 'Our Story',
        content: 'Apex Horizon Group is more than just a construction company. We are a team of visionary builders, engineers, and designers dedicated to creating spaces that enhance lives and lasting infrastructure.'
      }
    ]
  },
  'company-overview': {
    title: 'Company Overview',
    category: 'ABOUT',
    heroText: 'Apex Horizon Group is a premier multi-disciplinary construction firm dedicated to rebuilding the future with precision, integrity, and innovation.',
    sections: [
      {
        title: 'Who We Are',
        content: 'Founded on the principles of excellence and reliability, Apex Horizon Group has grown from a local contractor to a national leader in commercial and residential construction. We specialize in complex projects that require a high degree of technical expertise and logistical coordination.'
      },
      {
        title: 'Our Approach',
        content: 'We believe that every successful project starts with a strong partnership. Our integrated approach combines design, engineering, and construction management to deliver seamless results from concept to completion.',
        icon: Target
      },
      {
        title: 'Key Statistics',
        items: [
          { title: '25+ Years', desc: 'Of industry experience', icon: History },
          { title: '500+ Projects', desc: 'Successfully completed', icon: CheckCircle },
          { title: '150+ Employees', desc: 'Dedicated professionals', icon: Users },
          { title: '0 Safety Incidents', desc: 'In the last 3 years', icon: Shield }
        ]
      }
    ]
  },
  'our-team': {
    title: 'Our Team',
    category: 'ABOUT',
    heroText: 'The strength of Apex Horizon Group lies in our people—a diverse group of experts committed to building excellence.',
    sections: [
      {
        title: 'The Apex Family',
        content: 'Our team consists of over 150 skilled professionals, including architects, engineers, project managers, and master craftsmen. We foster a culture of collaboration, where every voice is heard and every contribution is valued.'
      },
      {
        title: 'Our Departments',
        items: [
          { title: 'Project Management', desc: 'Ensuring every detail is tracked and every milestone met.' },
          { title: 'Design & Engineering', desc: 'Pushing the boundaries of modern architecture.' },
          { title: 'On-Site Operations', desc: 'The backbone of our production, delivering quality on the ground.' },
          { title: 'Safety & Quality Control', desc: 'Guaranteeing the highest standards of execution.' }
        ]
      }
    ]
  },
  'leadership': {
    title: 'Leadership',
    category: 'ABOUT',
    heroText: 'Guided by decades of experience and a vision for the future of construction.',
    sections: [
      {
        title: 'Executive Leadership',
        content: 'Our leadership team brings together veterans from across the construction and real estate industries. Their combined expertise drives our strategic growth and ensures we remain at the forefront of innovation.'
      },
      {
        title: 'Our Leaders',
        items: [
          { title: 'Marcus Vance', desc: 'CEO & Founder - 30 years in Civil Engineering' },
          { title: 'Sarah Jenkins', desc: 'COO - Specialist in Construction Logistics' },
          { title: 'David Chen', desc: 'CTO - Leading our Green Building Initiatives' },
          { title: 'Elena Rodriguez', desc: 'Chief Architect - Award-winning Urban Designer' }
        ]
      }
    ]
  },
  'history': {
    title: 'History',
    category: 'ABOUT',
    heroText: 'Building a legacy of quality since 1998.',
    sections: [
      {
        title: 'Our Timeline',
        items: [
          { title: '1998', desc: 'Apex Horizon Group founded by Marcus Vance in a small office in Chicago.' },
          { title: '2005', desc: 'Expanded into commercial development, landing our first major skyscraper project.' },
          { title: '2012', desc: 'Launched our Green Initiative, committing to sustainable building practices.' },
          { title: '2020', desc: 'Reached the milestone of 500 completed projects nationwide.' },
          { title: 'Present', desc: 'Continuing to pioneer smart building technologies.' }
        ]
      }
    ]
  },
  'mission-values': {
    title: 'Mission & Values',
    category: 'ABOUT',
    heroText: 'Our mission is to build infrastructure that inspires and sustains communities.',
    sections: [
      {
        title: 'Core Values',
        items: [
          { title: 'Integrity', desc: 'We do what is right, even when no one is watching.', icon: Shield },
          { title: 'Innovation', desc: 'We embrace new technologies to solve old problems.', icon: Lightbulb },
          { title: 'Excellence', desc: 'We never settle for "good enough".', icon: Award },
          { title: 'Safety', desc: 'Our people are our most valuable asset.', icon: HardHat }
        ]
      }
    ]
  },
  'safety-standards': {
    title: 'Safety Standards',
    category: 'ABOUT',
    heroText: 'Safety isn\'t just a priority; it\'s our culture.',
    sections: [
      {
        title: 'The Apex Safety Commitment',
        content: 'We maintain one of the best safety records in the industry through rigorous training, continuous site audits, and a "Safety First" mindset that starts in the office and carries through to the job site.'
      },
      {
        title: 'Our Protocols',
        items: [
          { title: 'Daily Safety Briefings', desc: 'Mandatory meetings before every shift.' },
          { title: 'OSHA 30 Certification', desc: 'Required for all supervisory staff.' },
          { title: 'Third-Party Audits', desc: 'Independent reviews to ensure unbiased compliance.' },
          { title: 'Cutting-Edge PPE', desc: 'The best gear to ensure every worker goes home safe.' }
        ]
      }
    ]
  },
  'certifications-licenses': {
    title: 'Certifications & Licenses',
    category: 'ABOUT',
    heroText: 'Fully accredited and recognized for industry-leading standards.',
    sections: [
      {
        title: 'Industry Accreditations',
        items: [
          { title: 'LEED Platinum Certified', desc: 'Recognition for sustainable building leadership.' },
          { title: 'ISO 9001:2015', desc: 'Certified Quality Management Systems.' },
          { title: 'Licensed General Contractor', desc: 'Across 45 states and international territories.' },
          { title: 'ASCE Excellence Award', desc: 'Multiple winner for structural engineering.' }
        ]
      }
    ]
  },

  // SERVICES SECTION
  'services': {
    title: 'Our Services',
    category: 'SERVICES',
    heroText: 'From initial design to final construction, we offer a comprehensive suite of services to bring your vision to life.',
    sections: [
      {
        title: 'Complete Solutions',
        content: 'We provide end-to-end construction services tailored to the unique needs of each client. Whether it\'s a large-scale commercial project or a luxury residential build, we deliver with precision.'
      }
    ]
  },
  'general-contracting': {
    title: 'General Contracting',
    category: 'SERVICES',
    heroText: 'Comprehensive management from breaking ground to the final walk-through.',
    sections: [
      {
        title: 'Full-Scale Execution',
        content: 'As your general contractor, we take full responsibility for the day-to-day oversight of the construction site, management of vendors and trades, and the communication of information to all involved parties throughout the course of a building project.'
      },
      {
        title: 'Featured Project: Nexus Industrial Park',
        image: 'https://picsum.photos/seed/industrial1/1200/800',
        content: 'Completed in 2024, the Nexus Industrial Park is a state-of-the-art logistics hub. We managed the entire construction process, including complex steel structures, specialized flooring for heavy machinery, and advanced HVAC systems across 200,000 square feet of industrial space.'
      },
      {
        title: 'Why Choose Apex?',
        items: [
          { title: 'Fixed-Price Estimates', desc: 'No hidden costs or budget creep.' },
          { title: 'Vetted Subcontractors', desc: 'Only the best tradespeople on our sites.' },
          { title: 'Swift Timelines', desc: 'Optimized scheduling for faster delivery.' }
        ]
      }
    ]
  },
  'design-build': {
    title: 'Design-Build',
    category: 'SERVICES',
    heroText: 'A unified workflow that merges creativity with constructability.',
    sections: [
      {
        title: 'The Unified Design-Build Model',
        content: 'Design-Build is a project delivery system used in the construction industry. It is a method to deliver a project in which the design and construction services are contracted by a single entity known as the design–builder.'
      },
      {
        title: 'Benefits',
        items: [
          { title: 'Singular Responsibility', desc: 'One point of contact for everything.' },
          { title: 'Cost Savings', desc: 'Estimated 6% reduction in total project costs.' },
          { title: 'Faster Delivery', desc: '33% faster than traditional design-bid-build.' }
        ]
      }
    ]
  },
  'construction-management': {
    title: 'Construction Management',
    category: 'SERVICES',
    heroText: 'Professional oversight to ensure your vision is realized on time and on budget.',
    sections: [
      {
        title: 'Your Advocate in the Field',
        content: 'Our construction management services provide owners with a single point of responsibility for their project, from pre-construction through project close-out. We act as your advocate, ensuring quality and transparency at every step.'
      }
    ]
  },
  'renovations-remodeling': {
    title: 'Renovations & Remodeling',
    category: 'SERVICES',
    heroText: 'Transforming existing spaces into state-of-the-art environments.',
    sections: [
      {
        title: 'Breathe New Life into Your Space',
        content: 'Whether it is a historic restoration or a modern office overhaul, our team specializes in working within existing footprints to create something entirely new and functional.'
      }
    ]
  },
  'commercial-construction': {
    title: 'Commercial Construction',
    category: 'SERVICES',
    heroText: 'Building the landmarks of tomorrow\'s business landscape.',
    sections: [
      {
        title: 'Scaled for Success',
        content: 'From high-rise office buildings to boutique retail spaces, we deliver commercial projects that are functional, beautiful, and built to last.'
      },
      {
        title: 'Featured Project: Skyline Corporate Center',
        image: 'https://picsum.photos/seed/building1/1200/800',
        content: 'Our flagship commercial project of 2025, the Skyline Corporate Center features 15 floors of premium office space with floor-to-ceiling glass, a living green wall in the lobby, and integrated smart building technology throughout. This project was delivered two weeks ahead of schedule.'
      }
    ]
  },
  'residential-construction': {
    title: 'Residential Construction',
    category: 'SERVICES',
    heroText: 'Crafting luxury homes and sustainable multi-family developments.',
    sections: [
      {
        title: 'Where Vision Meets Home',
        content: 'We bring the same level of professional management and technical expertise to residential projects that we do to our multi-million dollar commercial contracts.'
      },
      {
        title: 'Featured Project: The Vertex Residences',
        image: 'https://picsum.photos/seed/residential1/1200/800',
        content: 'An ongoing luxury multi-family development that redefines modern living. The Vertex Residences features 85 high-end units with sustainable materials, rooftop gardens, and a community focus, all engineered for maximum energy efficiency and acoustic comfort.'
      }
    ]
  },
  'pre-construction-services': {
    title: 'Pre-Construction Services',
    category: 'SERVICES',
    heroText: 'Laying the digital and logistical foundation before a single shovel hits the dirt.',
    sections: [
      {
        title: 'Planning for Perfection',
        content: 'Success is decided long before construction begins. Our pre-construction services include cost estimation, site analysis, feasibility studies, and BIM modeling.'
      }
    ]
  },
  'site-development': {
    title: 'Site Development',
    category: 'SERVICES',
    heroText: 'Preparing the canvas for your architectural masterpiece.',
    sections: [
      {
        title: 'Ground-Up Expertise',
        content: 'Including mass grading, underground utilities, and environmental remediation. We ensure the site is perfectly prepared for the structures to come.'
      }
    ]
  },

  // CAREERS SECTION
  'careers': {
    title: 'Careers',
    category: 'CAREERS',
    heroText: 'Build your career with a company that values expertise, safety, and innovation.',
    sections: [
      {
        title: 'Join Our Team',
        content: 'At Apex Horizon Group, we believe our people are our greatest strength. We offer a dynamic work environment, competitive benefits, and opportunities for professional growth.'
      }
    ]
  },
  'open-positions': {
    title: 'Open Positions',
    category: 'CAREERS',
    heroText: 'Join a team that is building the skyline of the future.',
    sections: [
      {
        title: 'Current Opportunities',
        items: [
          { title: 'Senior Project Manager', desc: 'Location: Chicago / remote hybrid' },
          { title: 'Site Foreman', desc: 'Location: Dallas Operations Hub' },
          { title: 'Assistant Estimator', desc: 'Location: Austin Office' },
          { title: 'Project Coordinator', desc: 'Location: NYC Regional Office' }
        ]
      }
    ]
  },
  'apprenticeships': {
    title: 'Apprenticeships',
    category: 'CAREERS',
    heroText: 'Learn the trade from the masters of the craft.',
    sections: [
      {
        title: 'The Apex Training Program',
        content: 'We are committed to developing the next generation of construction talent. Our apprenticeship program offers paid training, mentorship, and a direct path to a full-time career.'
      }
    ]
  },
  'benefits': {
    title: 'Benefits',
    category: 'CAREERS',
    heroText: 'We take care of our people, so they can take care of the project.',
    sections: [
      {
        title: 'Why Work at Apex?',
        items: [
          { title: 'Comprehensive Health', desc: 'Top-tier medical, dental, and vision insurance.' },
          { title: '401(k) Matching', desc: 'Generous company match for your retirement.' },
          { title: 'Continuing Education', desc: 'We pay for your certifications and professional courses.' },
          { title: 'Wellness Programs', desc: 'On-site gyms and mental health support.' }
        ]
      }
    ]
  },
  'company-culture': {
    title: 'Company Culture',
    category: 'CAREERS',
    heroText: 'A culture built on respect, diversity, and collective success.',
    sections: [
      {
        title: 'The Apex Way',
        content: 'We work hard, but we also celebrate our wins together. From annual company retreats to local site BBQs, we maintain a tight-knit community feel even as a national firm.'
      }
    ]
  },

  // RESOURCES SECTION
  'resources': {
    title: 'Resources',
    category: 'RESOURCES',
    heroText: 'Expert insights, industry news, and tools to help you succeed in your next construction project.',
    sections: [
      {
        title: 'Knowledge Hub',
        content: 'Explore our collection of articles, case studies, and guides designed to keep you informed about the latest trends and best practices in the construction industry.'
      }
    ]
  },
  'blog': {
    title: 'Blog / Articles',
    category: 'RESOURCES',
    heroText: 'Insights into the latest trends in construction and technology.',
    sections: [
      {
        title: 'Featured Articles',
        items: [
          { title: 'Future of 3D Printing', desc: 'How additive manufacturing is changing site prep.' },
          { title: 'Sustainability in 2026', desc: 'New regulations and how to stay compliant.' },
          { title: 'Managing Supply Chains', desc: 'Navigating volatility in material costs.' }
        ]
      }
    ]
  },
  'case-studies': {
    title: 'Case Studies',
    category: 'RESOURCES',
    heroText: 'Proof of performance in our most challenging projects.',
    sections: [
      {
        title: 'Featured Projects',
        items: [
          { title: 'The Horizon Tower', desc: 'A 50-story LEED Platinum office complex.' },
          { title: 'Riverfront Revitalization', desc: 'Transforming industrial land into a public park.' },
          { title: 'Tech Hub Alpha', desc: 'A state-of-the-art data center completed in record time.' }
        ]
      }
    ]
  },
  'faqs': {
    title: 'FAQs',
    category: 'RESOURCES',
    heroText: 'Answers to the most common questions about working with Apex.',
    sections: [
      {
        title: 'Common Questions',
        items: [
          { title: 'How do I get a quote?', desc: 'Use our online form or call our sales team directly.' },
          { title: 'Do you work internationally?', desc: 'Yes, we have offices across North America and Europe.' },
          { title: 'What is your typical project size?', desc: 'We handle projects ranging from $500k to $100M+.' }
        ]
      }
    ]
  },
  'guides': {
    title: 'Guides',
    category: 'RESOURCES',
    heroText: 'Downloadable resources to help you plan your next project.',
    sections: [
      {
        title: 'Educational Resources',
        items: [
          { title: 'The Owner\'s Guide to GC', desc: 'Everything you need to know before hiring a contractor.' },
          { title: 'Sustainable Building Checklist', desc: 'A step-by-step guide to going green.' },
          { title: 'Budgeting 101', desc: 'How to avoid common financial pitfalls.' }
        ]
      }
    ]
  },
  'news': {
    title: 'News / Updates',
    category: 'RESOURCES',
    heroText: 'Stay up-to-date with Apex Horizon Group.',
    sections: [
      {
        title: 'Latest News',
        items: [
          { title: 'Apex Wins Safety Award', desc: 'Recognized by the National Construction Council.' },
          { title: 'New CEO Announcement', desc: 'Marcus Vance transitions to Chairman of the Board.' },
          { title: 'Expansion into South America', desc: 'New regional office opening in Brazil.' }
        ]
      }
    ]
  },
  'completed-projects': {
    title: 'Completed Projects',
    category: 'PORTFOLIO',
    heroText: 'A showcase of our multi-disciplinary expertise across commercial, industrial, and residential sectors.',
    sections: [
      {
        title: 'Skyline Corporate Center',
        image: 'https://picsum.photos/seed/building1/1200/800',
        content: [
          'The Skyline Corporate Center stands as a testament to modern architectural excellence and sustainable design. Completed in 2025, this 15-story headquarters features premium office spaces, advanced energy-efficient lighting systems, and state-of-the-art smart building integration.',
          'Key highlights include a multi-story glass atrium, a living green wall in the lobby, and LEED Platinum certification for environmental performance.'
        ]
      },
      {
        title: 'Nexus Industrial Park',
        image: 'https://picsum.photos/seed/industrial1/1200/800',
        content: [
          'Delivered in 2024, the Nexus Industrial Park provides a robust infrastructure for high-scale logistics and manufacturing. The project involved preparing over 200,000 square feet of reinforced industrial space with specialized loading docks and heavy-duty seismic-rated foundations.',
          'We integrated specialized fire suppression systems and high-efficiency HVAC units specifically designed for industrial cooling requirements.'
        ]
      },
      {
        title: 'The Vertex Residences',
        image: 'https://picsum.photos/seed/residential1/1200/800',
        content: [
          'The Vertex Residences represents the pinnacle of luxury multi-family living. This ongoing project features 85 custom-designed units, each engineered for acoustic isolation and maximum comfort.',
          'Residents enjoy rooftop communal gardens, a state-of-the-art fitness center, and subterranean secure parking, all while meeting the highest standards of energy efficiency in modern residential construction.'
        ]
      }
    ]
  }
};

