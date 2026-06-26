import { useState, useEffect, FormEvent } from "react";
import { collection, query, orderBy, onSnapshot, addDoc } from "firebase/firestore";
import { db, defaultTeamMembers } from "../lib/firebase";
import { TeamMember } from "../types";
import { 
  Film, 
  Award, 
  Users, 
  Star, 
  ArrowUpRight, 
  Loader2, 
  Upload, 
  Check, 
  Link2, 
  UserPlus, 
  X 
} from "lucide-react";
import { motion } from "motion/react";

export default function About() {
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);

  // Application & Share states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [applySuccess, setApplySuccess] = useState(false);
  const [uploadError, setUploadError] = useState("");
  
  const [form, setForm] = useState({
    name: "",
    role: "",
    imageUrl: "",
    bio: ""
  });

  // Listen to Team Members in real-time
  useEffect(() => {
    const teamCol = collection(db, "team_members");
    const q = query(teamCol, orderBy("order", "asc"));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedTeam = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as TeamMember[];
      // Only display approved crew members or original founders (who aren't marked as applied)
      const visibleTeam = fetchedTeam.filter(
        (member) => member.applied !== true || member.approved === true
      );
      setTeam(visibleTeam);
      setLoading(false);
    }, (err) => {
      setTeam(defaultTeamMembers);
      console.warn("Using offline fallback for crew members list:", err.message || err);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Check URL query parameters for dynamic recruitment flow
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("join") === "crew" || params.get("apply") === "true") {
      setIsModalOpen(true);
      // Clean up URL parameters so it doesn't open on every manual page refresh
      window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  // Copy shareable URL
  const handleShareLink = () => {
    const applyUrl = window.location.origin + "?join=crew";
    navigator.clipboard.writeText(applyUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  // Helper to compress and convert the user's actual image to a compact Base64 JPEG
  const compressAndConvertToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement("canvas");
          const MAX_WIDTH = 400;
          const MAX_HEIGHT = 400;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            // 75% quality JPEG compression keeps document size small and well within Firestore 1MB limits
            const compressedBase64 = canvas.toDataURL("image/jpeg", 0.75);
            resolve(compressedBase64);
          } else {
            resolve(event.target?.result as string);
          }
        };
        img.onerror = (err) => {
          reject(err);
        };
      };
      reader.onerror = (err) => {
        reject(err);
      };
    });
  };

  // Profile image upload
  const uploadProfileImage = async (file: File) => {
    setUploading(true);
    setUploadError("");
    
    // Validate file size (max 25MB for image uploads)
    if (file.size > 25 * 1024 * 1024) {
      setUploadError("Image is too large. Maximum size allowed is 25MB.");
      setUploading(false);
      return;
    }

    let localBase64Fallback = "";
    try {
      // Pre-process and compress the user's actual image to Base64 in real-time
      localBase64Fallback = await compressAndConvertToBase64(file);
    } catch (compressErr) {
      console.warn("Client-side image processing notice:", compressErr);
    }

    const formData = new FormData();
    formData.append("image", file);
    try {
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      
      const responseText = await response.text();
      let data: any;
      try {
        data = JSON.parse(responseText);
      } catch (parseErr) {
        console.warn("Server upload response was not JSON, falling back to local base64:", responseText);
        if (localBase64Fallback) {
          setForm(prev => ({ ...prev, imageUrl: localBase64Fallback }));
        } else {
          setUploadError("Unable to process or upload image.");
        }
        return;
      }

      if (response.ok) {
        if (data.success && data.url) {
          setForm(prev => ({ ...prev, imageUrl: data.url }));
        } else {
          // If server reports failure but we have a valid local base64 fallback, use the user's actual image!
          if (localBase64Fallback) {
            setForm(prev => ({ ...prev, imageUrl: localBase64Fallback }));
          } else {
            setUploadError(data.error || "Failed to upload image.");
          }
        }
      } else {
        if (localBase64Fallback) {
          setForm(prev => ({ ...prev, imageUrl: localBase64Fallback }));
        } else {
          setUploadError(data.error || "Upload failed on the server.");
        }
      }
    } catch (err: any) {
      console.error("Profile image upload failed, falling back to client-side processed image: ", err);
      if (localBase64Fallback) {
        setForm(prev => ({ ...prev, imageUrl: localBase64Fallback }));
      } else {
        setUploadError(err.message || "Upload connection failed. Please ensure the server is active.");
      }
    } finally {
      setUploading(false);
    }
  };

  // Submit application to Firestore
  const handleApplySubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.role || !form.imageUrl || !form.bio) return;
    setSubmitting(true);
    try {
      const teamCol = collection(db, "team_members");
      await addDoc(teamCol, {
        name: form.name.trim(),
        role: form.role.trim(),
        imageUrl: form.imageUrl.trim(),
        bio: form.bio.trim(),
        order: Date.now(),
        applied: true,
        approved: false
      });
      setApplySuccess(true);
      setForm({ name: "", role: "", imageUrl: "", bio: "" });
      setTimeout(() => {
        setIsModalOpen(false);
        setApplySuccess(false);
      }, 2500);
    } catch (err) {
      console.error("Error submitting application: ", err);
    } finally {
      setSubmitting(false);
    }
  };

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
            <>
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

              {/* Recruitment Campaign CTA Section */}
              <div className="mt-16 text-center border-t border-white/5 pt-12 max-w-2xl mx-auto">
                <span className="text-[10px] uppercase tracking-[0.25em] text-gold font-semibold block mb-2">We Are Hiring</span>
                <p className="text-gray-400 font-light text-xs sm:text-sm mb-8 leading-relaxed">
                  We are always on the lookout for visionary filmmakers, drone specialists, audio recordists, and grading wizards to expand our roster. Share this link with someone, or join our crew directly.
                </p>
                
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                  {/* Copy Link Button */}
                  <button
                    onClick={handleShareLink}
                    className="w-full sm:w-auto group relative px-6 py-3.5 bg-white/5 hover:bg-white/10 text-white font-semibold text-xs uppercase tracking-widest rounded-xl border border-white/10 hover:border-gold/30 transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer select-none"
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4 text-gold animate-bounce" />
                        <span className="text-gold font-bold">Recruitment Link Copied!</span>
                      </>
                    ) : (
                      <>
                        <Link2 className="w-4 h-4 text-gray-400 group-hover:text-gold transition-colors" />
                        <span>Generate Application Link</span>
                      </>
                    )}
                  </button>

                  {/* Apply Directly Button */}
                  <button
                    onClick={() => setIsModalOpen(true)}
                    className="w-full sm:w-auto px-6 py-3.5 bg-gold hover:bg-gold/90 text-black font-bold text-xs uppercase tracking-widest rounded-xl transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer select-none shadow-lg shadow-gold/10"
                  >
                    <UserPlus className="w-4 h-4 text-black" />
                    <span>Join Our Crew</span>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Recruitment Modal Overlay */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 overflow-y-auto">
          {/* Backdrop blur click to close */}
          <div 
            className="fixed inset-0 bg-black/85 backdrop-blur-md transition-opacity duration-300 cursor-pointer"
            onClick={() => setIsModalOpen(false)}
          />
          
          {/* Form Modal Box */}
          <div className="relative bg-[#0E0E12] border border-white/10 rounded-2xl w-full max-w-md p-6 sm:p-8 shadow-2xl z-10 my-8 overflow-hidden transform scale-100 transition-all duration-300">
            {/* Ambient gold glow decoration */}
            <div className="absolute top-0 right-0 w-24 h-24 bg-gold/15 rounded-full blur-xl pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-24 h-24 bg-blue-900/15 rounded-full blur-xl pointer-events-none" />

            {/* Header */}
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/5">
              <div>
                <span className="text-[10px] uppercase tracking-[0.25em] text-gold font-semibold">Join The Roster</span>
                <h4 className="text-lg font-bold text-white uppercase tracking-wider mt-0.5">
                  Crew Registration
                </h4>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white rounded-lg transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Application Form */}
            <form onSubmit={handleApplySubmit} className="space-y-4">
              <div>
                <label className="text-gray-400 uppercase font-bold text-[9px] tracking-wider block mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Elena Rostova"
                  className="w-full bg-[#16161D] border border-white/5 rounded-xl px-4 py-2.5 text-white text-xs focus:outline-none focus:border-gold/30 transition-colors"
                />
              </div>

              <div>
                <label className="text-gray-400 uppercase font-bold text-[9px] tracking-wider block mb-1.5">
                  Desired Role / Specialization *
                </label>
                <input
                  type="text"
                  required
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  placeholder="e.g. Cinema-Drone Specialist"
                  className="w-full bg-[#16161D] border border-white/5 rounded-xl px-4 py-2.5 text-white text-xs focus:outline-none focus:border-gold/30 transition-colors"
                />
              </div>

              <div>
                <label className="text-gray-400 uppercase font-bold text-[9px] tracking-wider block mb-1.5">
                  Profile Photo *
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    required
                    value={form.imageUrl}
                    onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                    placeholder="Pexels link or upload local photo"
                    className="flex-1 bg-[#16161D] border border-white/5 rounded-xl px-4 py-2.5 text-white text-xs focus:outline-none focus:border-gold/30 transition-colors"
                  />
                  <label className="flex items-center justify-center bg-gold hover:bg-gold/90 text-black font-semibold text-xs p-3 rounded-xl cursor-pointer select-none transition-colors duration-200 shrink-0">
                    {uploading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Upload className="w-4 h-4" />
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      disabled={uploading}
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          uploadProfileImage(e.target.files[0]);
                        }
                      }}
                    />
                  </label>
                </div>
                {uploadError && (
                  <span className="text-[10px] text-rose-500 font-mono mt-1.5 block leading-tight">{uploadError}</span>
                )}
                {form.imageUrl && (
                  <div className="mt-2.5 flex items-center gap-3 bg-[#16161D]/50 border border-white/5 p-2 rounded-xl">
                    <img 
                      src={form.imageUrl} 
                      alt="Preview" 
                      className="w-10 h-10 object-cover rounded-lg"
                      referrerPolicy="no-referrer"
                    />
                    <span className="text-[10px] text-gray-500 truncate max-w-[200px]">Profile photo loaded!</span>
                  </div>
                )}
              </div>

              <div>
                <label className="text-gray-400 uppercase font-bold text-[9px] tracking-wider block mb-1.5">
                  Brief Professional Bio *
                </label>
                <textarea
                  required
                  rows={3}
                  value={form.bio}
                  onChange={(e) => setForm({ ...form, bio: e.target.value })}
                  placeholder="Cinematic projects, equipment and style..."
                  className="w-full bg-[#16161D] border border-white/5 rounded-xl px-4 py-2.5 text-white text-xs focus:outline-none focus:border-gold/30 resize-none transition-colors"
                />
              </div>

              {applySuccess && (
                <div className="bg-emerald-950/20 border border-emerald-500/20 text-emerald-400 p-3 rounded-xl text-[10px] flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Submitting success! Your profile is now live on the crew section.</span>
                </div>
              )}

              <div className="flex gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-2.5 bg-white/5 hover:bg-white/10 text-white font-semibold text-[10px] uppercase tracking-widest rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting || uploading}
                  className="flex-1 py-2.5 bg-gold hover:bg-gold/90 text-black font-bold text-[10px] uppercase tracking-widest rounded-xl transition-colors disabled:opacity-50 cursor-pointer flex items-center justify-center gap-1.5"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Applying...</span>
                    </>
                  ) : (
                    <span>Submit Application</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
