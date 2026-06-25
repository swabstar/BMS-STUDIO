import { useState, useEffect } from "react";
import { Play, Calendar, ChevronDown, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import { doc, getDoc } from "firebase/firestore";
import { db, defaultSettings } from "../lib/firebase";
import { StudioSettings } from "../types";

interface HeroProps {
  onBookClick: () => void;
  onPortfolioClick: () => void;
}

export default function Hero({ onBookClick, onPortfolioClick }: HeroProps) {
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
        console.warn("Using offline fallback for video/studio settings:", err.message || err);
      }
    }
    fetchSettings();
  }, []);

  const defaultVideo = "https://player.vimeo.com/external/371433846.sd.mp4?s=236da2f3c054363842345e6f3ffca91cf34fcd7d&profile_id=165&oauth2_token_id=57447761";
  const videoSrc = settings?.backgroundVideoUrl || defaultVideo;

  return (
    <section
      id="home"
      className="relative min-h-screen flex items-center justify-center overflow-hidden bg-[#050505] text-white"
    >
      {/* Background Video */}
      <div className="absolute inset-0 z-0">
        <video
          key={videoSrc} // Force re-render of video element on src change
          autoPlay
          loop
          muted
          playsInline
          className="w-full h-full object-cover opacity-50 scale-105 filter brightness-50 contrast-110"
          src={videoSrc}
          poster="https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80&w=1920"
        />
        {/* Cinematic Vignette Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-black/60" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_30%,rgba(5,5,5,0.95)_100%)]" />
      </div>

      {/* Floating Ambient Light Flares */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-gold/5 rounded-full blur-[120px] pointer-events-none animate-pulse duration-10000" />
      <div className="absolute bottom-1/3 right-1/4 w-96 h-96 bg-blue-900/10 rounded-full blur-[150px] pointer-events-none animate-pulse duration-[15000ms]" />

      {/* Main Content */}
      <div className="relative z-10 max-w-5xl mx-auto px-6 sm:px-8 text-center flex flex-col items-center">
        {/* Premium Badge */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.2 }}
          className="mb-6 flex items-center space-x-2 bg-gold/10 backdrop-blur-md border border-gold/20 px-4 py-1.5 rounded-full"
        >
          <Sparkles className="w-3.5 h-3.5 text-gold animate-pulse" />
          <span className="text-xs uppercase tracking-[0.3em] text-gold font-semibold">
            Luxury Cinema & Visual Storytelling
          </span>
        </motion.div>

        {/* Cinematic Title */}
        <motion.h1
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
          className="text-4xl sm:text-6xl md:text-8xl font-sans font-extrabold tracking-tight mb-6 leading-tight uppercase"
        >
          Crafting <span className="text-gold font-serif italic font-normal tracking-wide block sm:inline">legacies</span> in motion
        </motion.h1>

        {/* Luxury Subtitle Description */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.4 }}
          className="text-gray-300 text-sm sm:text-lg md:text-xl max-w-2xl font-light tracking-wide leading-relaxed mb-10"
        >
          We translate high-end romance, prestige brand narratives, and epic documentaries into breathtaking, award-winning visual experiences. Based in Edo State, Nigeria, servicing worldwide.
        </motion.p>

        {/* CTA Buttons - Floating layout */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.6 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6 w-full max-w-md"
        >
          <button
            onClick={onBookClick}
            className="w-full sm:w-auto px-8 py-4 bg-gold hover:bg-white text-black font-semibold tracking-widest text-xs uppercase rounded-full shadow-lg shadow-gold/20 transform hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-center space-x-2 cursor-pointer"
          >
            <Calendar className="w-4 h-4" />
            <span>Book a Shoot</span>
          </button>

          <button
            onClick={onPortfolioClick}
            className="w-full sm:w-auto px-8 py-4 bg-white/5 hover:bg-white/10 text-white font-semibold tracking-widest text-xs uppercase rounded-full border border-white/10 hover:border-gold/30 backdrop-blur-md transform hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-center space-x-2 cursor-pointer"
          >
            <Play className="w-4 h-4 text-gold" />
            <span>View Portfolio</span>
          </button>
        </motion.div>

        {/* Floating Glassmorphism Hero stats card */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, delay: 0.8 }}
          className="mt-16 w-full max-w-4xl p-6 sm:p-8 bg-white/5 border border-white/10 backdrop-blur-xl rounded-2xl grid grid-cols-2 md:grid-cols-4 gap-6 text-center"
        >
          <div>
            <div className="text-2xl sm:text-4xl font-extrabold text-gold tracking-tight font-mono">150+</div>
            <div className="text-[10px] sm:text-xs text-gray-400 uppercase tracking-[0.2em] mt-1">Films Delivered</div>
          </div>
          <div className="border-l border-white/5">
            <div className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight font-mono">100%</div>
            <div className="text-[10px] sm:text-xs text-gray-400 uppercase tracking-[0.2em] mt-1">Happy Clients</div>
          </div>
          <div className="border-l border-white/5 col-span-1">
            <div className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight font-mono">8+</div>
            <div className="text-[10px] sm:text-xs text-gray-400 uppercase tracking-[0.2em] mt-1">Years Experience</div>
          </div>
          <div className="border-l border-white/5">
            <div className="text-2xl sm:text-4xl font-extrabold text-gold tracking-tight font-mono">12</div>
            <div className="text-[10px] sm:text-xs text-gray-400 uppercase tracking-[0.2em] mt-1">Global Awards</div>
          </div>
        </motion.div>
      </div>

      {/* Cinematic bottom scroll indicator */}
      <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 z-10 flex flex-col items-center">
        <span className="text-[9px] uppercase tracking-[0.4em] text-gray-500 mb-2">Explore Cinema</span>
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
          className="cursor-pointer"
          onClick={() => {
            document.getElementById("about")?.scrollIntoView({ behavior: "smooth" });
          }}
        >
          <ChevronDown className="w-5 h-5 text-gold/80" />
        </motion.div>
      </div>
    </section>
  );
}
