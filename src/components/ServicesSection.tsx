import { useState, useEffect } from "react";
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import { db, defaultServices } from "../lib/firebase";
import { Service } from "../types";
import { Heart, Tv, Music, Film, Check, Sparkles } from "lucide-react";
import { motion } from "motion/react";
import FAQ from "./FAQ";

const iconMap: { [key: string]: any } = {
  Heart,
  Tv,
  Music,
  Film
};

export default function ServicesSection() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchServices() {
      try {
        const servicesCol = collection(db, "services");
        const q = query(servicesCol, orderBy("order", "asc"));
        const snapshot = await getDocs(q);
        const fetchedServices = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Service[];
        if (fetchedServices.length === 0) {
          setServices(defaultServices);
        } else {
          setServices(fetchedServices);
        }
      } catch (err: any) {
        setServices(defaultServices);
        console.warn("Using offline fallback for services list:", err.message || err);
      } finally {
        setLoading(false);
      }
    }
    fetchServices();
  }, []);

  return (
    <section
      id="services"
      className="py-24 sm:py-32 bg-[#050505] border-t border-white/5 relative overflow-hidden"
    >
      {/* Background Ornaments */}
      <div className="absolute top-1/4 right-0 w-96 h-96 bg-gold/5 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-1/4 left-0 w-96 h-96 bg-blue-900/5 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 sm:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center mb-20">
          <span className="text-xs uppercase tracking-[0.3em] text-gold block mb-3 font-semibold">
            Production Offerings
          </span>
          <h2 className="text-3xl sm:text-5xl font-sans font-bold text-white tracking-tight uppercase">
            CINEMATIC SERVICES & PACKAGES
          </h2>
          <p className="text-gray-400 text-sm sm:text-base font-light tracking-wide max-w-xl mx-auto mt-4">
            Custom engineered packages built around your storytelling needs. We provide world-class technicians and cutting-edge cinema rigs.
          </p>
        </div>

        {/* Services Grid */}
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gold" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {services.map((service, idx) => {
              const IconComp = iconMap[service.iconName] || Film;
              return (
                <motion.div
                  key={service.id || idx}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: idx * 0.15 }}
                  className="bg-[#0E0E12] border border-white/5 rounded-3xl p-8 sm:p-10 relative group hover:border-gold/25 transition-all duration-500 flex flex-col justify-between"
                >
                  {/* Glowing background on hover */}
                  <div className="absolute -inset-px bg-gradient-to-r from-gold/10 to-blue-900/10 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 -z-10 pointer-events-none" />

                  <div>
                    {/* Top Header Row of Package */}
                    <div className="flex items-center justify-between mb-8">
                      <div className="p-4 bg-gold/10 rounded-2xl text-gold group-hover:bg-gold group-hover:text-black transition-all duration-500">
                        <IconComp className="w-6 h-6" />
                      </div>
                      <div className="flex items-center space-x-1 bg-white/5 border border-white/5 px-3 py-1.5 rounded-full text-xs text-gray-300 font-mono">
                        <span className="text-gold font-semibold text-xs mr-0.5">₦</span>
                        <span>{service.priceRange}</span>
                      </div>
                    </div>

                    {/* Service Meta Details */}
                    <h3 className="text-xl sm:text-2xl font-bold text-white uppercase tracking-wider mb-4 group-hover:text-gold transition-colors">
                      {service.title}
                    </h3>
                    <p className="text-sm text-gray-400 leading-relaxed font-light mb-8">
                      {service.description}
                    </p>

                    {/* Service Feature Checklists */}
                    <div className="border-t border-white/5 pt-8 mb-8">
                      <span className="text-[10px] uppercase tracking-[0.2em] text-gray-500 block mb-4 font-bold">
                        What's Included
                      </span>
                      <ul className="space-y-3.5 text-xs font-light text-gray-300">
                        {service.features.map((feature, fIdx) => (
                          <li key={fIdx} className="flex items-start space-x-3">
                            <div className="p-0.5 bg-gold/20 text-gold rounded-full mt-0.5">
                              <Check className="w-3 h-3" />
                            </div>
                            <span className="leading-tight">{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Booking Link inside Service Package */}
                  <button
                    onClick={() => {
                      document.getElementById("book")?.scrollIntoView({ behavior: "smooth" });
                    }}
                    className="w-full py-3.5 bg-white/5 hover:bg-gold hover:text-black text-white text-xs font-semibold tracking-widest uppercase rounded-full border border-white/10 hover:border-gold/30 transition-all duration-300 flex items-center justify-center space-x-2 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Inquire About Package</span>
                  </button>
                </motion.div>
              );
            })}
          </div>
        )}

        <FAQ />
      </div>
    </section>
  );
}
