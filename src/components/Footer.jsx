import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Mail, Github, Linkedin, Twitter } from 'lucide-react';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-white border-t border-gray-200 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1 md:col-span-2">
            <div className="mb-4">
              <img 
                src="/logo.svg" 
                alt="GIRAM Stock Market Predictions" 
                className="h-12 w-auto"
              />
            </div>
            <p className="text-sm text-gray-600 mb-4 max-w-md">
              Advanced AI-powered stock price prediction platform for Indian markets (NSE/BSE). 
              Leveraging LSTM neural networks to forecast next-day closing prices.
            </p>
            <div className="flex space-x-4">
              <SocialLink href="#" icon={<Github className="w-5 h-5" />} />
              <SocialLink href="#" icon={<Linkedin className="w-5 h-5" />} />
              <SocialLink href="#" icon={<Twitter className="w-5 h-5" />} />
              <SocialLink href="#" icon={<Mail className="w-5 h-5" />} />
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <FooterLink href="#chart">Chart</FooterLink>
              <FooterLink href="#analysis">Analysis</FooterLink>
              <FooterLink href="#peers">Peers</FooterLink>
              <FooterLink href="#ratios">Ratios</FooterLink>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="text-sm font-semibold text-gray-900 mb-4">Legal</h3>
            <ul className="space-y-2">
              <FooterLink href="#terms">Terms of Service</FooterLink>
              <FooterLink href="#privacy">Privacy Policy</FooterLink>
              <FooterLink href="#disclaimer">Disclaimer</FooterLink>
              <FooterLink href="#contact">Contact Us</FooterLink>
            </ul>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="mt-8 pt-8 border-t border-gray-200">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
            <p className="text-xs text-yellow-800">
              <strong>Investment Disclaimer:</strong> The predictions and information provided on this platform 
              are for educational and informational purposes only. They should not be considered as financial 
              advice or recommendations to buy or sell securities. Stock market investments are subject to market 
              risks. Always consult with a qualified financial advisor before making investment decisions.
            </p>
          </div>
          
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <p className="text-sm text-gray-600">
              © {currentYear} StockPredict AI. All rights reserved.
            </p>
            <p className="text-xs text-gray-500">
              Data provided for NSE & BSE listed securities
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

const FooterLink = ({ href, children }) => (
  <li>
    <a
      href={href}
      className="text-sm text-gray-600 hover:text-blue-600 transition-colors"
    >
      {children}
    </a>
  </li>
);

const SocialLink = ({ href, icon }) => (
  <motion.a
    href={href}
    whileHover={{ scale: 1.1 }}
    whileTap={{ scale: 0.95 }}
    className="p-2 bg-gray-100 rounded-lg hover:bg-blue-500 hover:text-white 
             text-gray-600 transition-all"
  >
    {icon}
  </motion.a>
);

export default Footer;
