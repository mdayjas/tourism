import { Link } from 'react-router-dom';
import { GlobeAltIcon } from '@heroicons/react/24/outline';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const footerLinks = {
    explore: [
      { name: 'All Tours', href: '/tours' },
      { name: 'Adventures', href: '/tours?category=adventure' },
      { name: 'Cultural Tours', href: '/tours?category=cultural' },
      { name: 'Food & Wine', href: '/tours?category=food' },
      { name: 'Nature', href: '/tours?category=nature' },
    ],
    destinations: [
      { name: 'Paris', href: '/tours?city=Paris' },
      { name: 'Tokyo', href: '/tours?city=Tokyo' },
      { name: 'Rome', href: '/tours?city=Rome' },
      { name: 'Bali', href: '/tours?city=Ubud' },
      { name: 'New York', href: '/tours?city=New York' },
    ],
    company: [
      { name: 'About Us', href: '#' },
      { name: 'Careers', href: '#' },
      { name: 'Press', href: '#' },
      { name: 'Blog', href: '#' },
      { name: 'Contact', href: '#' },
    ],
    support: [
      { name: 'Help Center', href: '#' },
      { name: 'Safety', href: '#' },
      { name: 'Cancellation', href: '#' },
      { name: 'COVID-19', href: '#' },
      { name: 'Terms', href: '#' },
    ],
  };

  return (
    <footer className="relative overflow-hidden text-slate-600" style={{ background: 'linear-gradient(135deg, #f8f9fa 0%, #ffffff 50%, #f0f4f8 100%)' }}>
      {/* Decorative wave lines */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Top right wave */}
        <svg className="absolute top-0 right-0 w-1/2 h-40" viewBox="0 0 600 160" preserveAspectRatio="none">
          <path d="M0,80 C100,40 200,120 300,80 C400,40 500,100 600,60" stroke="rgba(180,200,220,0.4)" strokeWidth="1" fill="none"/>
          <path d="M0,100 C150,60 300,140 450,80 C550,40 580,100 600,80" stroke="rgba(160,180,200,0.3)" strokeWidth="1" fill="none"/>
          <path d="M0,60 C120,100 240,20 360,80 C480,140 540,60 600,100" stroke="rgba(170,190,210,0.25)" strokeWidth="1" fill="none"/>
        </svg>
        {/* Bottom left wave */}
        <svg className="absolute bottom-0 left-0 w-2/3 h-48" viewBox="0 0 800 180" preserveAspectRatio="none">
          <path d="M0,90 C200,150 400,30 600,90 C700,120 760,60 800,90" stroke="rgba(180,200,220,0.4)" strokeWidth="1" fill="none"/>
          <path d="M0,120 C150,60 350,150 550,90 C650,50 750,110 800,70" stroke="rgba(160,180,200,0.3)" strokeWidth="1" fill="none"/>
          <path d="M0,60 C100,120 300,40 500,100 C650,140 750,80 800,120" stroke="rgba(170,190,210,0.25)" strokeWidth="1" fill="none"/>
        </svg>
      </div>
      {/* Main Footer */}
      <div className="container-custom py-16 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8">
          {/* Brand */}
          <div className="col-span-2 md:col-span-4 lg:col-span-1 mb-8 lg:mb-0">
            <Link to="/" className="flex items-center space-x-2 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center">
                <GlobeAltIcon className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-display font-bold text-slate-900">
                Tripe
              </span>
            </Link>
            <p className="text-slate-500 text-sm leading-relaxed mb-6">
              Discover extraordinary experiences around the world. Book unforgettable tours and create memories that last a lifetime.
            </p>
            <div className="flex space-x-4">
              {['facebook', 'twitter', 'instagram', 'youtube'].map((social) => (
                <a
                  key={social}
                  href="#"
                  className="w-10 h-10 rounded-full bg-slate-200 flex items-center justify-center hover:bg-primary-600 hover:text-white transition-colors text-slate-600"
                >
                  <span className="sr-only">{social}</span>
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2C6.477 2 2 6.477 2 12c0 5.523 4.477 10 10 10s10-4.477 10-10c0-5.523-4.477-10-10-10z" />
                  </svg>
                </a>
              ))}
            </div>
          </div>

          {/* Explore */}
          <div>
            <h3 className="text-slate-900 font-semibold mb-4">Explore</h3>
            <ul className="space-y-3">
              {footerLinks.explore.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.href}
                    className="text-slate-500 hover:text-primary-600 transition-colors text-sm"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Destinations */}
          <div>
            <h3 className="text-slate-900 font-semibold mb-4">Destinations</h3>
            <ul className="space-y-3">
              {footerLinks.destinations.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.href}
                    className="text-slate-500 hover:text-primary-600 transition-colors text-sm"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="text-slate-900 font-semibold mb-4">Company</h3>
            <ul className="space-y-3">
              {footerLinks.company.map((link) => (
                <li key={link.name}>
                  <a
                    href={link.href}
                    className="text-slate-500 hover:text-primary-600 transition-colors text-sm"
                  >
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-slate-900 font-semibold mb-4">Support</h3>
            <ul className="space-y-3">
              {footerLinks.support.map((link) => (
                <li key={link.name}>
                  <a
                    href={link.href}
                    className="text-slate-500 hover:text-primary-600 transition-colors text-sm"
                  >
                    {link.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-slate-200 relative z-10">
        <div className="container-custom py-6 flex flex-col md:flex-row justify-between items-center">
          <p className="text-slate-500 text-sm">
            © {currentYear} Tripe. All rights reserved.
          </p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <a href="#" className="text-slate-500 hover:text-primary-600 text-sm">
              Privacy Policy
            </a>
            <a href="#" className="text-slate-500 hover:text-primary-600 text-sm">
              Terms of Service
            </a>
            <a href="#" className="text-slate-500 hover:text-primary-600 text-sm">
              Cookie Policy
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
