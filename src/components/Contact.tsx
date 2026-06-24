import { useState, useEffect } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "../lib/firebase";
import { StudioSettings } from "../types";
import { Phone, Mail, MapPin, Film, Sparkles } from "lucide-react";
import { motion } from "motion/react";

export default function Contact() {
  const [settings, setSettings] = useState<StudioSettings | null>(null);

  useEffect(() => {
    async function fetchSettings() {
      try {
        const docRef = doc(db, "settings", "global");
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setSettings(docSnap.data() as StudioSettings);
        }
      } catch (err) {
        console.error("Error fetching settings: ", err);
      }
    }
    fetchSettings();
  }, []);

  const defaultSettings = {
    studioName: "BLACKO, MELTSON AND SIMON STUDIO [B.M.S STUDIO]",
    address: "Edo State, Nigeria",
    email: "Shaffieswabstar@gmail.com",
    phone: "09023570518"
  };

  const studioData = settings || defaultSettings;

  return (
    <section
      id="contact"
      className="py-24 sm:py-32 bg-[#050505] border-t border-white/5 relative overflow-hidden"
    >
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-gold/5 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 sm:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
          
          {/* Left Block */}
          <div className="lg:col-span-6 space-y-8">
            <div>
              <span className="text-xs uppercase tracking-[0.3em] text-gold mb-3 block font-semibold">
                Studio Channels
              </span>
              <h2 className="text-3xl sm:text-5xl font-sans font-bold text-white tracking-tight uppercase">
                ESTABLISH CONNECTION
              </h2>
              <p className="text-gray-400 font-light text-sm sm:text-base leading-relaxed mt-4 max-w-lg">
                Have an upcoming wedding, creative commercial campaign, or documentary treatment in mind? Our producers and technicians are available worldwide. Let's design your visual history.
              </p>
            </div>

            {/* List Contact Elements */}
            <div className="space-y-6">
              
              <div className="flex items-start space-x-4">
                <div className="p-3 bg-gold/10 text-gold rounded-xl">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] uppercase tracking-widest text-gray-500 block mb-1 font-semibold">Location Headquarters</span>
                  <span className="text-white text-sm font-light leading-relaxed">{studioData.address}</span>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="p-3 bg-gold/10 text-gold rounded-xl">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] uppercase tracking-widest text-gray-500 block mb-1 font-semibold">Direct Email Inbox</span>
                  <a href={`mailto:${studioData.email}`} className="text-white text-sm font-light hover:text-gold transition-colors">{studioData.email}</a>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="p-3 bg-gold/10 text-gold rounded-xl">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] uppercase tracking-widest text-gray-500 block mb-1 font-semibold">Voice & Booking Desk</span>
                  <a href={`tel:${studioData.phone}`} className="text-white text-sm font-mono font-light hover:text-gold transition-colors">{studioData.phone}</a>
                </div>
              </div>

            </div>
          </div>

          {/* Right Block - Interactive map illustration or cinematic design element */}
          <div className="lg:col-span-6 relative">
            <div className="bg-[#0E0E12] border border-white/5 rounded-3xl p-8 sm:p-10 shadow-2xl relative overflow-hidden flex flex-col justify-between h-96">
              {/* Overlay lines and graphics */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-gold/5 rounded-full blur-[60px]" />
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-blue-900/5 rounded-full blur-[60px]" />

              <div className="space-y-6">
                <div className="p-4 bg-gold/10 rounded-2xl text-gold inline-flex">
                  <Film className="w-8 h-8 animate-pulse" />
                </div>
                <h3 className="text-xl sm:text-2xl font-bold text-white uppercase tracking-wider">
                  Ready to Start?
                </h3>
                <p className="text-sm text-gray-400 font-light leading-relaxed">
                  Our calendar fills up exceptionally fast—especially for peak wedding seasons and commercial quarterly slots. Launch our booking portal to register your shoot parameters today.
                </p>
              </div>

              <button
                onClick={() => {
                  document.getElementById("book")?.scrollIntoView({ behavior: "smooth" });
                }}
                className="w-full py-4 bg-gold hover:bg-white text-black font-semibold tracking-widest text-xs uppercase rounded-full shadow-lg shadow-gold/20 flex items-center justify-center space-x-2 cursor-pointer transition-all duration-300"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Launch Booking Inquiry</span>
              </button>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
