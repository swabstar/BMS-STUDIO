import { useState, useEffect } from "react";
import { Menu, X, Lock, LogOut } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface NavbarProps {
  onOpenAdmin: () => void;
  isAdminLoggedIn: boolean;
  onLogout: () => void;
  activeSection: string;
  onPageChange: (page: string) => void;
}

export default function Navbar({ onOpenAdmin, isAdminLoggedIn, onLogout, activeSection, onPageChange }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [clickCount, setClickCount] = useState(0);
  const [scrolled, setScrolled] = useState(false);

  // Detect scroll to style Navbar
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Click logo 5 times to open admin panel
  const handleLogoClick = () => {
    const newCount = clickCount + 1;
    setClickCount(newCount);
    
    // Clear click count after 3 seconds of inactivity
    const timer = setTimeout(() => {
      setClickCount(0);
    }, 3000);

    if (newCount >= 5) {
      onOpenAdmin();
      setClickCount(0);
      clearTimeout(timer);
    }
  };

  const navLinks = [
    { name: "Home", page: "home" },
    { name: "About", page: "about" },
    { name: "Portfolio", page: "portfolio" },
    { name: "Services", page: "services" },
    { name: "Testimonials", page: "testimonials" },
    { name: "Book", page: "book" },
    { name: "Contact", page: "contact" }
  ];

  const handleNavClick = (page: string) => {
    setIsOpen(false);
    onPageChange(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <nav
      id="main-navbar"
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-500 ${
        scrolled 
          ? "bg-[#050505]/95 backdrop-blur-md border-b border-gold/10 py-4 shadow-lg shadow-black/40" 
          : "bg-transparent py-6"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 sm:px-8 flex items-center justify-between">
        {/* Brand Logo - Secret click trigger */}
        <div 
          id="navbar-logo-container"
          onClick={handleLogoClick}
          className="cursor-pointer select-none group flex items-center space-x-3"
        >
          <div className="w-9 h-9 border-2 border-gold flex items-center justify-center rotate-45 group-hover:scale-105 transition-transform duration-300">
            <span className="text-gold font-extrabold -rotate-45 text-xs sm:text-sm tracking-tighter">B.M.S</span>
          </div>
          <div className="flex flex-col">
            <span className="text-xs sm:text-sm font-semibold tracking-[0.1em] uppercase text-white group-hover:text-gold transition-colors duration-300 leading-tight">
              B.M.S Studio
            </span>
            <span className="text-[6px] sm:text-[7px] text-gray-400 tracking-[0.12em] uppercase mt-0.5">
              Blacko, Meltson & Simon
            </span>
          </div>
        </div>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center space-x-8">
          {navLinks.map((link) => (
            <button
              key={link.name}
              onClick={() => handleNavClick(link.page)}
              className={`text-sm tracking-widest uppercase transition-all duration-300 relative py-1 cursor-pointer font-medium ${
                activeSection === link.page
                  ? "text-gold font-bold"
                  : "text-gray-400 hover:text-white"
              }`}
            >
              {link.name}
              {activeSection === link.page && (
                <motion.span
                  layoutId="activeUnderline"
                  className="absolute bottom-0 left-0 w-full h-[2px] bg-gold"
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              )}
            </button>
          ))}

          {/* Admin Indicator */}
          {isAdminLoggedIn ? (
            <button
              onClick={onLogout}
              className="flex items-center space-x-2 border border-gold/30 hover:border-gold bg-gold/10 hover:bg-gold/20 text-gold px-4 py-2 rounded-full text-xs font-semibold tracking-wider uppercase transition-all duration-300"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          ) : (
            <button
              onClick={onOpenAdmin}
              className="text-gray-600 hover:text-gold/50 transition-colors p-1 rounded-full"
              title="Admin Panel (Or double tap Logo 5 times)"
            >
              <Lock className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Mobile menu button */}
        <div className="flex items-center space-x-4 md:hidden">
          {isAdminLoggedIn && (
            <button
              onClick={onLogout}
              className="border border-gold/30 bg-gold/10 text-gold p-2 rounded-full text-xs"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="text-white hover:text-gold transition-colors p-1"
          >
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="md:hidden bg-[#050505] border-b border-gold/10"
          >
            <div className="px-6 py-4 space-y-4 flex flex-col">
              {navLinks.map((link) => (
                <button
                  key={link.name}
                  onClick={() => handleNavClick(link.page)}
                  className={`text-left text-sm tracking-widest uppercase py-2 border-b border-white/5 ${
                    activeSection === link.page
                      ? "text-gold font-bold"
                      : "text-gray-300"
                  }`}
                >
                  {link.name}
                </button>
              ))}
              {!isAdminLoggedIn && (
                <button
                  onClick={() => {
                    setIsOpen(false);
                    onOpenAdmin();
                  }}
                  className="flex items-center space-x-2 text-gray-500 hover:text-gold text-xs tracking-widest uppercase py-2"
                >
                  <Lock className="w-3.5 h-3.5" />
                  <span>Admin Access</span>
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
