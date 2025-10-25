import React, { useState } from 'react';
import { Search, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';
import SearchBar from './SearchBar';

const Navbar = ({ onStockSelect }) => {
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-50"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="flex items-center cursor-pointer"
          >
            <img 
              src="/logo.svg" 
              alt="GIRAM Stock Market Predictions" 
              className="h-12 w-auto"
            />
          </motion.div>

          {/* Search Bar - Desktop */}
          <div className="hidden md:block flex-1 max-w-2xl mx-8">
            <SearchBar onStockSelect={onStockSelect} />
          </div>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center space-x-6">
            <NavLink href="#chart">Chart</NavLink>
            <NavLink href="#analysis">Analysis</NavLink>
            <NavLink href="#peers">Peers</NavLink>
            <NavLink href="#ratios">Ratios</NavLink>
          </div>

          {/* Mobile Search Toggle */}
          <button
            onClick={() => setIsSearchOpen(!isSearchOpen)}
            className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
          >
            <Search className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        {/* Mobile Search Bar */}
        {isSearchOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden pb-4"
          >
            <SearchBar onStockSelect={(stock) => {
              onStockSelect(stock);
              setIsSearchOpen(false);
            }} />
          </motion.div>
        )}
      </div>
    </motion.nav>
  );
};

const NavLink = ({ href, children }) => (
  <a
    href={href}
    className="text-sm text-gray-600 hover:text-blue-600 font-medium transition-colors"
  >
    {children}
  </a>
);

export default Navbar;
