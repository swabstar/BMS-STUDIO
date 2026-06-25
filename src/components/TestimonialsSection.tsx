import { useState, useEffect } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db, defaultTestimonials } from "../lib/firebase";
import { Testimonial } from "../types";
import { Star, MessageSquare } from "lucide-react";
import { motion } from "motion/react";

export default function TestimonialsSection() {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchTestimonials() {
      try {
        const testimonialsCol = collection(db, "testimonials");
        const snapshot = await getDocs(testimonialsCol);
        const fetchedTestimonials = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Testimonial[];
        if (fetchedTestimonials.length === 0) {
          setTestimonials(defaultTestimonials);
        } else {
          setTestimonials(fetchedTestimonials);
        }
      } catch (err: any) {
        setTestimonials(defaultTestimonials);
        console.warn("Using offline fallback for testimonials:", err.message || err);
      } finally {
        setLoading(false);
      }
    }
    fetchTestimonials();
  }, []);

  return (
    <section
      id="testimonials"
      className="py-24 sm:py-32 bg-[#050505] border-t border-white/5 relative overflow-hidden"
    >
      {/* Background Ornaments */}
      <div className="absolute top-1/4 left-1/3 w-[500px] h-[500px] bg-gold/5 rounded-full blur-[140px] pointer-events-none animate-pulse" />

      <div className="max-w-7xl mx-auto px-6 sm:px-8 relative z-10">
        
        {/* Section Header */}
        <div className="text-center mb-20">
          <span className="text-xs uppercase tracking-[0.3em] text-gold block mb-3 font-semibold">
            Client Voices
          </span>
          <h2 className="text-3xl sm:text-5xl font-sans font-bold text-white tracking-tight uppercase">
            REVIEWS FROM THE SET
          </h2>
          <p className="text-gray-400 text-sm sm:text-base font-light tracking-wide max-w-xl mx-auto mt-4">
            Hear from the luxury couples, brands, and creative directors who have experienced the BLACKO, MELTSON AND SIMON STUDIO [B.M.S STUDIO] cinematic pipeline.
          </p>
        </div>

        {/* Testimonials Deck Grid */}
        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gold" />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {testimonials.map((testimonial, idx) => (
              <motion.div
                key={testimonial.id || idx}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: idx * 0.1 }}
                className="bg-[#0E0E12] border border-white/5 p-8 rounded-2xl relative flex flex-col justify-between hover:border-gold/25 transition-all duration-300"
              >
                {/* Decorative absolute quotes */}
                <MessageSquare className="absolute right-6 top-6 w-10 h-10 text-gold/10 pointer-events-none" />

                <div>
                  {/* Star Rating Panel */}
                  <div className="flex items-center space-x-1 mb-6">
                    {Array.from({ length: testimonial.rating }).map((_, rIdx) => (
                      <Star key={rIdx} className="w-4 h-4 text-gold fill-gold" />
                    ))}
                  </div>

                  {/* Feedback Text Content */}
                  <p className="text-gray-300 font-light text-sm leading-relaxed mb-8 italic">
                    "{testimonial.text}"
                  </p>
                </div>

                {/* Client Profile details */}
                <div className="flex items-center space-x-4 border-t border-white/5 pt-6">
                  <div className="w-12 h-12 rounded-full overflow-hidden border border-gold/25">
                    <img
                      src={testimonial.imageUrl || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400"}
                      alt={testimonial.clientName}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div>
                    <h4 className="text-white font-bold text-sm tracking-wide uppercase">
                      {testimonial.clientName}
                    </h4>
                    <span className="text-[10px] uppercase tracking-widest text-gold font-semibold block mt-0.5">
                      {testimonial.role}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
