import React from 'react';
import { 
  ShoppingBag, 
  Facebook, 
  Twitter, 
  Instagram, 
  Youtube, 
  Mail, 
  Phone, 
  MapPin,
  ArrowRight
} from 'lucide-react';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer id="footer-section" className="bg-white border-t border-slate-200 pt-12 pb-8 font-sans">
      <div className="container mx-auto max-w-7xl px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          
          {/* Brand Column */}
          <div className="space-y-6">
            <div className="flex items-center gap-2">
              <div className="bg-slate-900 text-white p-1.5 rounded-lg">
                <ShoppingBag className="size-5" />
              </div>
              <span className="text-xl font-black tracking-tighter text-slate-900 uppercase">
                Shop<span className="text-blue-600">Sphere</span>
              </span>
            </div>
            <p className="text-slate-500 text-sm leading-relaxed">
              Redefining the digital shopping experience with premium gear and minimalist design. Your journey to better tech starts here.
            </p>
            <div className="flex gap-4">
              {[Instagram, Twitter, Facebook, Youtube].map((Icon, i) => (
                <a key={i} href="#" className="p-2 rounded-xl bg-slate-50 text-slate-400 hover:text-slate-900 hover:bg-slate-100 transition-all">
                  <Icon className="size-5" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-sm font-black uppercase tracking-widest text-slate-900 mb-6">Shop</h4>
            <ul className="space-y-4">
              {['All Products', 'Featured Gear', 'New Arrivals', 'Discounts'].map((link) => (
                <li key={link}>
                  <a href="#" className="text-slate-500 hover:text-blue-600 text-sm font-medium transition-colors">
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Support */}
          <div>
            <h4 className="text-sm font-black uppercase tracking-widest text-slate-900 mb-6">Support</h4>
            <ul className="space-y-4">
              {['Order Tracking', 'Shipping Policy', 'Returns & Exchanges', 'Privacy Policy'].map((link) => (
                <li key={link}>
                  <a href="#" className="text-slate-500 hover:text-blue-600 text-sm font-medium transition-colors">
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="text-sm font-black uppercase tracking-widest text-slate-900 mb-6">Stay Connected</h4>
            <p className="text-slate-500 text-sm mb-4 font-medium">
              Join our newsletter for early access to drops.
            </p>
            <div className="relative group">
              <input 
                type="email" 
                placeholder="Enter your email" 
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 pr-12 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900/5 focus:border-slate-900 transition-all"
              />
              <button className="absolute right-2 top-1.5 p-1.5 bg-slate-900 text-white rounded-lg hover:bg-blue-600 transition-colors">
                <ArrowRight className="size-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-6">
            <p className="text-slate-400 text-xs font-medium">
              © {currentYear} ShopSphere Inc. All rights reserved.
            </p>
          </div>
          
          {/* Payment Badges (Clean Icons) */}
          <div className="flex items-center gap-6 grayscale opacity-50">
            <div className="flex items-center gap-1.5">
              <div className="size-2 rounded-full bg-green-500"></div>
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-900">Cash on Delivery</span>
            </div>
            <div className="h-4 w-px bg-slate-200"></div>
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-900">SSL Encrypted</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;