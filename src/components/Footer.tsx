import { useState, useEffect } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db, defaultSettings } from "../lib/firebase";
import { StudioSettings } from "../types";
import { ArrowUp, Instagram, Youtube, Facebook, Film } from "lucide-react";

export default function Footer() {
  const [settings, setSettings] = useState<StudioSettings | null>(null);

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
        console.warn("Using offline fallback for social footer settings:", err.message || err);
      }
    }
    fetchSettings();
  }, []);

  const defaultSettings = {
    instagramUrl: "https://instagram.com/bmsstudios",
    youtubeUrl: "https://youtube.com/bmsstudios",
    facebookUrl: "https://facebook.com/bmsstudios"
  };

  const socialData = settings || defaultSettings;

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <footer className="bg-[#050505] border-t border-white/5 py-12 sm:py-16 relative">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 flex flex-col md:flex-row items-center justify-between gap-8">
        
        {/* Brand Details */}
        <div className="flex flex-col items-center md:items-start text-center md:text-left">
          <div className="flex flex-col">
            <span className="font-sans font-bold text-sm tracking-[0.08em] text-white">
              BLACKO, MELTSON AND SIMON STUDIO
            </span>
            <span className="text-[10px] text-gold tracking-[0.2em] mt-1 font-semibold font-mono">
              [B.M.S STUDIO]
            </span>
          </div>
          <p className="text-[11px] text-gray-600 mt-4 max-w-xs font-light tracking-wide leading-relaxed">
            Crafting luxury, narrative-driven visual statements worldwide. All rights reserved.
          </p>
        </div>

        {/* Social Media Links */}
        <div className="flex items-center space-x-4">
          <a
            href={socialData.instagramUrl}
            target="_blank"
            rel="noreferrer"
            className="p-3 bg-[#0E0E12] hover:bg-gold hover:text-black border border-white/5 rounded-full text-gray-400 transition-all duration-300"
            title="Instagram"
          >
            <Instagram className="w-4 h-4" />
          </a>
          <a
            href={socialData.youtubeUrl}
            target="_blank"
            rel="noreferrer"
            className="p-3 bg-[#0E0E12] hover:bg-gold hover:text-black border border-white/5 rounded-full text-gray-400 transition-all duration-300"
            title="YouTube"
          >
            <Youtube className="w-4 h-4" />
          </a>
          <a
            href={socialData.facebookUrl}
            target="_blank"
            rel="noreferrer"
            className="p-3 bg-[#0E0E12] hover:bg-gold hover:text-black border border-white/5 rounded-full text-gray-400 transition-all duration-300"
            title="Facebook"
          >
            <Facebook className="w-4 h-4" />
          </a>
        </div>

        {/* Back to top scroll widget */}
        <button
          onClick={scrollToTop}
          className="p-3 bg-[#0E0E12] hover:bg-gold hover:text-black border border-white/5 rounded-full text-gray-400 hover:text-white transition-all duration-300 cursor-pointer"
          title="Scroll to top"
        >
          <ArrowUp className="w-4 h-4" />
        </button>

      </div>

      <div className="max-w-7xl mx-auto px-6 sm:px-8 mt-12 pt-8 border-t border-white/5 flex flex-col sm:flex-row justify-between items-center gap-4 text-[10px] text-gray-600 uppercase tracking-widest font-mono">
        <span>&copy; {new Date().getFullYear()} BLACKO, MELTSON AND SIMON STUDIO [B.M.S STUDIO]</span>
        <span className="text-gray-700">Artistry &bull; Precision &bull; Legacy</span>
      </div>
    </footer>
  );
}
