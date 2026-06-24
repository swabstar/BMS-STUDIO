import { useState, useEffect } from "react";
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import { db } from "../lib/firebase";
import { TeamMember } from "../types";
import { Film, Award, Users, Star, ArrowUpRight } from "lucide-react";
import { motion } from "motion/react";

export default function About() {
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchTeam() {
      try {
        const teamCol = collection(db, "team_members");
        const q = query(teamCol, orderBy("order", "asc"));
        const snapshot = await getDocs(q);
        const fetchedTeam = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as TeamMember[];
        setTeam(fetchedTeam);
      } catch (err) {
        console.error("Error fetching team: ", err);
      } finally {
        setLoading(false);
      }
    }
    fetchTeam();
  }, []);

  return (
    <section
      id="about"
      className="py-24 sm:py-32 bg-[#050505] border-t border-white/5 relative overflow-hidden"
    >
      {/* Background Ornaments */}
      <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-gold/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-10 left-0 w-[350px] h-[350px] bg-blue-900/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 sm:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
          
          {/* Left Column - Philosophy */}
          <div className="lg:col-span-5 flex flex-col justify-center">
            <span className="text-xs font-semibold uppercase tracking-[0.3em] text-gold mb-3 flex items-center gap-2">
              <Film className="w-3.5 h-3.5" />
              <span>Our Legacy</span>
            </span>
            <h2 className="text-3xl sm:text-5xl font-sans font-bold text-white tracking-tight mb-6 uppercase">
              REDEFINING THE VISUAL MEDIUM
            </h2>
            <p className="text-gray-300 font-light leading-relaxed mb-6">
              Founded by our premier team—Blacko, Meltson, and Simon—BLACKO, MELTSON AND SIMON STUDIO [B.M.S STUDIO] is a boutique creative production agency that turns fleeting moments into breathtaking pieces of cinema. We operate at the intersection of high-end camera mechanics and deep human empathy.
            </p>
            <p className="text-gray-400 font-light text-sm leading-relaxed mb-8">
              Whether capturing the exquisite tension of a wedding ceremony, the roaring engineering of a supercar campaign, or the quiet honesty of an intimate documentary, we design custom lighting, audio soundscapes, and color grading for every unique project. We don't just record; we immortalize.
            </p>

            {/* Custom Quote Card */}
            <div className="border-l-2 border-gold pl-6 py-2 bg-gold/5 rounded-r-lg">
              <p className="text-white italic font-serif text-base tracking-wide leading-relaxed">
                "Every frame must tell a story; every transition must carry an emotion. If it doesn't move the soul, we re-shoot."
              </p>
              <span className="text-xs uppercase tracking-widest text-gold mt-2 block font-semibold">
                — Blacko Melson, Founder
              </span>
            </div>
          </div>

          {/* Right Column - Split visual showcasing core studio detail */}
          <div className="lg:col-span-7 grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="relative group overflow-hidden rounded-2xl border border-white/5 bg-[#0E0E12]/80 p-8 flex flex-col justify-between hover:border-gold/30 transition-all duration-500">
              <div className="flex justify-between items-start mb-6">
                <div className="p-3 bg-gold/10 rounded-xl text-gold">
                  <Award className="w-6 h-6" />
                </div>
                <ArrowUpRight className="w-4 h-4 text-gray-600 group-hover:text-gold transition-colors" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white uppercase tracking-wider mb-2">Cinematic Excellence</h3>
                <p className="text-xs text-gray-400 leading-relaxed font-light">
                  Recognized globally for luxury storytelling, dynamic camera setups, and award-winning post-production grading pipelines.
                </p>
              </div>
            </div>

            <div className="relative group overflow-hidden rounded-2xl border border-white/5 bg-[#0E0E12]/80 p-8 flex flex-col justify-between hover:border-gold/30 transition-all duration-500">
              <div className="flex justify-between items-start mb-6">
                <div className="p-3 bg-blue-900/25 rounded-xl text-blue-400">
                  <Users className="w-6 h-6" />
                </div>
                <ArrowUpRight className="w-4 h-4 text-gray-600 group-hover:text-blue-400 transition-colors" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white uppercase tracking-wider mb-2">Elite Filmmakers</h3>
                <p className="text-xs text-gray-400 leading-relaxed font-light">
                  A tight team of specialized directors, certified drone operators, audio engineers, and coloring pros working in unison.
                </p>
              </div>
            </div>

            {/* Cinematic visual banner showing standard lens setup or photo */}
            <div className="md:col-span-2 relative h-64 rounded-2xl overflow-hidden border border-white/5 group shadow-inner">
              <img
                src="https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&q=80&w=1200"
                alt="BMS Production Set"
                className="w-full h-full object-cover filter brightness-50 group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.25em] text-gold font-semibold">Behind The Lens</span>
                  <h4 className="text-white font-bold tracking-wider uppercase text-sm mt-1">Shot on RED V-Raptor 8K Cinema Rig</h4>
                </div>
                <div className="hidden sm:flex items-center space-x-1.5 bg-black/50 backdrop-blur-md px-3 py-1 rounded-full border border-white/10 text-xs text-gray-300">
                  <Star className="w-3.5 h-3.5 text-gold fill-gold" />
                  <span>Elite Class</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Dynamic Crew Showcase */}
        <div className="mt-28">
          <div className="text-center mb-16">
            <span className="text-xs uppercase tracking-[0.3em] text-gold block mb-3 font-semibold">The Film Crew</span>
            <h3 className="text-2xl sm:text-4xl font-sans font-bold text-white tracking-tight uppercase">
              MEET THE ARCHITECTS OF MOTION
            </h3>
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gold" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {team.map((member, idx) => (
                <div
                  key={member.id || idx}
                  className="bg-[#0E0E12] rounded-2xl overflow-hidden border border-white/5 group hover:border-gold/25 transition-all duration-500 flex flex-col justify-between"
                >
                  <div className="relative aspect-[4/5] overflow-hidden">
                    <img
                      src={member.imageUrl}
                      alt={member.name}
                      className="w-full h-full object-cover filter saturate-[0.85] contrast-105 group-hover:scale-105 transition-transform duration-700"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0E0E12] via-transparent to-transparent opacity-90" />
                    
                    {/* Hover bio overlay */}
                    <div className="absolute bottom-4 left-4 right-4 bg-black/45 backdrop-blur-md p-4 rounded-xl border border-white/5 transform translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300">
                      <p className="text-xs text-gray-200 leading-relaxed font-light">{member.bio}</p>
                    </div>
                  </div>

                  <div className="p-6 relative">
                    <span className="text-[10px] uppercase tracking-[0.25em] text-gold font-semibold block mb-1">
                      {member.role}
                    </span>
                    <h4 className="text-lg font-bold text-white tracking-wider uppercase group-hover:text-gold transition-colors">
                      {member.name}
                    </h4>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
