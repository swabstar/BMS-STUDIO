import React, { useState, useEffect } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db, defaultSettings } from "../lib/firebase";
import { StudioSettings } from "../types";
import { MessageCircle, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function WhatsAppButton() {
  const [settings, setSettings] = useState<StudioSettings | null>(null);
  const [showTooltip, setShowTooltip] = useState(false);

  useEffect(() => {
    async function fetchSettings() {
      try {
        const docRef = doc(db, "settings", "global");
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setSettings(docSnap.data() as StudioSettings);
        } else {
          setSettings(defaultSettings);
        }
      } catch (err: any) {
        setSettings(defaultSettings);
        console.warn("Using offline fallback for WhatsApp settings:", err.message || err);
      }
    }
    fetchSettings();
  }, []);

  const defaultPhone = "09023570518";
  const phone = settings?.phone || defaultPhone;

  // Clean phone number for WhatsApp API: international format without symbols
  const getWhatsAppLink = () => {
    let cleaned = phone.replace(/[^\d]/g, "");
    
    // Convert local Nigerian format (e.g., 09023570518) to international (2349023570518)
    if (cleaned.startsWith("0") && cleaned.length === 11) {
      cleaned = "234" + cleaned.slice(1);
    } else if (cleaned.length === 10 && !cleaned.startsWith("234")) {
      cleaned = "234" + cleaned;
    } else if (!cleaned.startsWith("234") && cleaned.startsWith("913")) {
      cleaned = "234" + cleaned;
    } else if (!cleaned.startsWith("234") && cleaned.startsWith("812")) {
      cleaned = "234" + cleaned;
    }
    
    const message = encodeURIComponent("Hello B.M.S Studio! I'm interested in booking a cinematic shoot. Could I get more information?");
    return `https://wa.me/${cleaned}?text=${message}`;
  };

  // Show tooltip after a small delay
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowTooltip(true);
      // Automatically hide after 6 seconds
      const hideTimer = setTimeout(() => setShowTooltip(false), 6000);
      return () => clearTimeout(hideTimer);
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end pointer-events-none">
      <AnimatePresence>
        {showTooltip && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.3 }}
            className="mb-3 mr-1 bg-black/90 border border-gold/20 text-white text-xs py-2 px-4 rounded-xl shadow-2xl flex items-center space-x-2 backdrop-blur-md pointer-events-auto"
          >
            <Sparkles className="w-3 h-3 text-gold animate-pulse" />
            <span className="font-light tracking-wide text-[11px] uppercase text-gray-300">
              Need instant booking advice? <strong className="text-gold font-semibold">Chat with B.M.S Crew</strong>
            </span>
            <button 
              onClick={() => setShowTooltip(false)}
              className="text-gray-500 hover:text-white ml-1 font-mono text-[10px] cursor-pointer"
            >
              &times;
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.a
        href={getWhatsAppLink()}
        target="_blank"
        rel="noopener noreferrer"
        onMouseEnter={() => setShowTooltip(true)}
        initial={{ scale: 0, rotate: -45 }}
        animate={{ scale: 1, rotate: 0 }}
        whileHover={{ scale: 1.1, rotate: 5 }}
        whileTap={{ scale: 0.9 }}
        transition={{ type: "spring", stiffness: 260, damping: 20 }}
        className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-emerald-600 text-white rounded-full flex items-center justify-center shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40 border border-emerald-400/20 cursor-pointer pointer-events-auto relative group"
        title="Chat on WhatsApp"
      >
        {/* Ambient Ring Wave */}
        <span className="absolute inset-0 rounded-full bg-emerald-500/30 animate-ping opacity-75 pointer-events-none" />
        
        {/* Highlight ring */}
        <span className="absolute -inset-[2px] rounded-full border border-gold/10 group-hover:border-gold/30 transition-colors duration-300 pointer-events-none" />

        <MessageCircle className="w-7 h-7 text-white fill-white/10 group-hover:fill-white/20 transition-all duration-300" />
      </motion.a>
    </div>
  );
}
