import React, { useState, useEffect, useRef } from "react";
import { collection, getDocs } from "firebase/firestore";
import { db, defaultProjects } from "../lib/firebase";
import { Project } from "../types";
import { Play, Search, Filter, X, Film, Eye, Calendar, Clock, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function Portfolio() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [filteredProjects, setFilteredProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [activeProject, setActiveProject] = useState<Project | null>(null);

  useEffect(() => {
    async function fetchProjects() {
      try {
        const projectsCol = collection(db, "projects");
        const snapshot = await getDocs(projectsCol);
        const fetchedProjects = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Project[];
        setProjects(fetchedProjects);
        setFilteredProjects(fetchedProjects);
      } catch (err: any) {
        setProjects(defaultProjects);
        setFilteredProjects(defaultProjects);
        console.warn("Using offline fallback for portfolio projects:", err.message || err);
      } finally {
        setLoading(false);
      }
    }
    fetchProjects();
  }, []);

  // Filter & Search Logic
  useEffect(() => {
    let results = projects;

    if (selectedCategory !== "all") {
      results = results.filter(
        p => p.category.toLowerCase() === selectedCategory.toLowerCase()
      );
    }

    if (searchQuery.trim() !== "") {
      const query = searchQuery.toLowerCase();
      results = results.filter(
        p =>
          p.title.toLowerCase().includes(query) ||
          p.description.toLowerCase().includes(query) ||
          p.client.toLowerCase().includes(query)
      );
    }

    setFilteredProjects(results);
  }, [selectedCategory, searchQuery, projects]);

  const categories = [
    { id: "all", name: "All Works" },
    { id: "weddings", name: "Weddings" },
    { id: "events", name: "Events" },
    { id: "music_videos", name: "Music Videos" },
    { id: "commercials", name: "Commercials" },
    { id: "documentaries", name: "Documentaries" }
  ];

  const isDirectVideo = (url: string) => {
    if (!url) return false;
    const cleanUrl = url.toLowerCase().trim();
    if (cleanUrl.startsWith("/uploads/") || cleanUrl.startsWith("uploads/")) return true;
    if (
      cleanUrl.endsWith(".mp4") ||
      cleanUrl.endsWith(".mov") ||
      cleanUrl.endsWith(".webm") ||
      cleanUrl.endsWith(".m4v") ||
      cleanUrl.endsWith(".ogv") ||
      cleanUrl.endsWith(".3gp")
    ) {
      return true;
    }
    if (!cleanUrl.includes("youtube.com") && !cleanUrl.includes("youtu.be") && !cleanUrl.includes("vimeo.com")) {
      if (
        cleanUrl.includes(".mp4?") ||
        cleanUrl.includes(".mov?") ||
        cleanUrl.includes(".webm?") ||
        cleanUrl.includes(".m4v?") ||
        cleanUrl.includes("/video/") ||
        cleanUrl.includes("external/371433846") ||
        cleanUrl.includes("external/")
      ) {
        return true;
      }
    }
    return false;
  };

  const getEmbedUrl = (url: string) => {
    if (url.includes("youtube.com") || url.includes("youtu.be")) {
      const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
      const match = url.match(regExp);
      if (match && match[2].length === 11) {
        return `https://www.youtube.com/embed/${match[2]}?autoplay=1`;
      }
    } else if (url.includes("vimeo.com")) {
      const regExp = /vimeo\.com\/(?:channels\/(?:\w+\/)?|groups\/([^\/]*)\/videos\/|album\/(\d+)\/video\/|)(\d+)(?:$|\/|\?)/;
      const match = url.match(regExp);
      if (match && match[3]) {
        return `https://player.vimeo.com/video/${match[3]}?autoplay=1`;
      }
    }
    return url; // Return direct video link or fallback
  };

  return (
    <section
      id="portfolio"
      className="py-24 sm:py-32 bg-[#050505] relative overflow-hidden border-t border-white/5"
    >
      {/* Background Ornaments */}
      <div className="absolute top-1/3 left-0 w-96 h-96 bg-gold/5 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-0 w-96 h-96 bg-blue-900/5 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 sm:px-8 relative z-10">
        
        {/* Header Block */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
          <div>
            <span className="text-xs uppercase tracking-[0.3em] text-gold mb-3 flex items-center gap-2 font-semibold">
              <Film className="w-3.5 h-3.5 animate-pulse" />
              <span>Cinematic Portfolio</span>
            </span>
            <h2 className="text-3xl sm:text-5xl font-sans font-bold text-white tracking-tight uppercase">
              FEATURED FILMS
            </h2>
          </div>

          {/* Search bar */}
          <div className="relative w-full max-w-sm">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input
              type="text"
              placeholder="Search cinematic works..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#0E0E12] border border-white/5 rounded-full pl-11 pr-5 py-3 text-xs text-white placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-gold focus:border-gold transition-all duration-300"
            />
          </div>
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap items-center gap-3 mb-12">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-5 py-2.5 rounded-full text-xs tracking-widest uppercase font-semibold transition-all duration-300 border cursor-pointer ${
                selectedCategory === cat.id
                  ? "bg-gold border-gold text-black shadow-lg shadow-gold/20"
                  : "bg-[#0E0E12] border-white/5 text-gray-400 hover:text-white hover:border-white/20"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Portfolio Showcase Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="relative aspect-[16/10] rounded-2xl overflow-hidden border border-white/5 bg-[#0E0E12]/80 animate-pulse flex flex-col justify-end p-6"
              >
                {/* Simulated Background shimmer */}
                <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent pointer-events-none" />

                {/* Simulated Floating duration tag (Top-Right) */}
                <div className="absolute top-4 right-4 bg-white/5 border border-white/5 px-3 py-1 rounded-full h-5 w-14 flex items-center justify-center">
                  <div className="h-2 w-8 bg-white/10 rounded" />
                </div>

                {/* Simulated Category tag (Top-Left) */}
                <div className="absolute top-4 left-4 bg-gold/5 border border-gold/10 px-3 py-1 rounded-full h-5 w-20 flex items-center justify-center">
                  <div className="h-1.5 w-12 bg-gold/20 rounded" />
                </div>

                {/* Details Container */}
                <div className="space-y-3 relative z-10">
                  {/* Client skeleton */}
                  <div className="h-2 w-24 bg-white/10 rounded" />
                  
                  {/* Title skeleton */}
                  <div className="h-4 w-48 bg-white/20 rounded" />

                  {/* Description skeleton */}
                  <div className="space-y-1.5 pt-1">
                    <div className="h-2 w-full bg-white/5 rounded" />
                    <div className="h-2 w-5/6 bg-white/5 rounded" />
                  </div>

                  {/* Simulated Play button */}
                  <div className="flex items-center space-x-2 pt-3">
                    <div className="w-7 h-7 bg-white/10 rounded-full flex items-center justify-center">
                      <div className="w-1.5 h-1.5 bg-white/20 rounded-full" />
                    </div>
                    <div className="h-2.5 w-24 bg-white/10 rounded" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="text-center py-20 bg-[#0E0E12] rounded-2xl border border-white/5">
            <Film className="w-10 h-10 text-gray-600 mx-auto mb-4" />
            <p className="text-gray-400 text-sm font-light">No custom films match your current selection.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProjects.map((project, idx) => (
              <PortfolioCard
                key={project.id || idx}
                project={project}
                idx={idx}
                onPlayClick={() => setActiveProject(project)}
              />
            ))}
          </div>
        )}
      </div>

      {/* Lightbox Video & Details Panel */}
      <AnimatePresence>
        {activeProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95 backdrop-blur-md overflow-y-auto"
          >
            {/* Close trigger */}
            <button
              onClick={() => setActiveProject(null)}
              className="absolute top-6 right-6 p-3 bg-[#0E0E12] border border-white/10 hover:border-gold hover:text-gold text-white rounded-full transition-all duration-300 z-50 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Lightbox container */}
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              transition={{ type: "spring", duration: 0.5 }}
              className="w-full max-w-5xl bg-[#0E0E12] border border-white/5 rounded-3xl overflow-hidden shadow-2xl relative my-8"
            >
              {/* Cinematic Video Iframe / Player */}
              <div className="aspect-video w-full bg-black relative">
                {isDirectVideo(activeProject.videoUrl) ? (
                  <video
                    src={activeProject.videoUrl}
                    controls
                    autoPlay
                    playsInline
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <iframe
                    src={getEmbedUrl(activeProject.videoUrl)}
                    title={activeProject.title}
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="w-full h-full"
                  />
                )}
              </div>

              {/* Lightbox Meta Details */}
              <div className="p-8 sm:p-12 grid grid-cols-1 md:grid-cols-12 gap-8 bg-gradient-to-t from-[#050505] to-[#0E0E12]">
                <div className="md:col-span-8">
                  <div className="flex items-center space-x-3 mb-3">
                    <span className="text-xs uppercase tracking-[0.25em] text-gold font-semibold bg-gold/10 px-3 py-1 rounded-full border border-gold/20">
                      {activeProject.category.replace("_", " ")}
                    </span>
                    <span className="text-xs text-gray-500 font-mono flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{activeProject.duration}</span>
                    </span>
                  </div>
                  <h3 className="text-xl sm:text-3xl font-sans font-extrabold text-white uppercase tracking-wider mb-4">
                    {activeProject.title}
                  </h3>
                  <p className="text-gray-300 font-light leading-relaxed text-sm sm:text-base">
                    {activeProject.description}
                  </p>
                </div>

                {/* Vertical project metadata column */}
                <div className="md:col-span-4 border-t md:border-t-0 md:border-l border-white/5 pt-6 md:pt-0 md:pl-8 flex flex-col justify-center space-y-4 text-xs font-light">
                  <div>
                    <span className="text-gray-500 uppercase tracking-widest block mb-1">CLIENT</span>
                    <span className="text-white font-semibold text-sm uppercase tracking-wide">{activeProject.client}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 uppercase tracking-widest block mb-1">RELEASE YEAR</span>
                    <span className="text-white font-mono text-sm">{activeProject.year}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 uppercase tracking-widest block mb-1">FILMED ON</span>
                    <span className="text-gold font-semibold flex items-center gap-1.5 mt-0.5">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>RED Cinematic Rig / Anamorphic</span>
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

// Cinematic Category Video Loops for hover state
const DEFAULT_LOOPS: Record<string, string> = {
  weddings: "https://assets.mixkit.co/videos/preview/mixkit-lens-flare-of-a-camera-at-sunset-12166-large.mp4",
  events: "https://assets.mixkit.co/videos/preview/mixkit-cinematic-shot-of-a-woman-under-the-rain-40010-large.mp4",
  music_videos: "https://assets.mixkit.co/videos/preview/mixkit-filmmaker-with-camera-on-a-gimbal-stabilizer-34289-large.mp4",
  commercials: "https://assets.mixkit.co/videos/preview/mixkit-forest-stream-in-the-sunlight-529-large.mp4",
  documentaries: "https://assets.mixkit.co/videos/preview/mixkit-forest-stream-in-the-sunlight-529-large.mp4",
};

const getPreviewVideoUrl = (project: Project) => {
  if (project.previewVideoUrl) return project.previewVideoUrl;
  
  // If the main video URL is a direct video file, we can play it directly as preview
  const cleanUrl = project.videoUrl.toLowerCase().trim();
  if (
    cleanUrl.startsWith("/uploads/") || 
    cleanUrl.startsWith("uploads/") || 
    cleanUrl.endsWith(".mp4") || 
    cleanUrl.endsWith(".webm") || 
    cleanUrl.endsWith(".mov")
  ) {
    return project.videoUrl;
  }
  
  // Fallback to high-quality category-specific stock loops
  const cat = project.category || "commercials";
  return DEFAULT_LOOPS[cat] || DEFAULT_LOOPS.commercials;
};

interface PortfolioCardProps {
  project: Project;
  idx: number;
  onPlayClick: () => void;
}

const PortfolioCard: React.FC<PortfolioCardProps> = ({ project, idx, onPlayClick }) => {
  const [isHovered, setIsHovered] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (videoRef.current) {
      if (isHovered) {
        // Reset playback and play
        videoRef.current.currentTime = 0;
        const playPromise = videoRef.current.play();
        if (playPromise !== undefined) {
          playPromise.catch(err => {
            console.log("Video auto-play prevented:", err);
          });
        }
      } else {
        videoRef.current.pause();
      }
    }
  }, [isHovered]);

  const previewUrl = getPreviewVideoUrl(project);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: idx * 0.1 }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group relative aspect-[16/10] rounded-2xl overflow-hidden border border-white/5 bg-[#0E0E12] shadow-2xl hover:border-gold/25 transition-all duration-500 flex flex-col justify-end cursor-pointer"
    >
      {/* Background image cover */}
      <img
        src={project.imageUrl}
        alt={project.title}
        className={`absolute inset-0 w-full h-full object-cover filter saturate-[0.9] contrast-105 transition-all duration-700 ${
          isHovered ? "scale-105 opacity-0" : "scale-100 opacity-100"
        }`}
        referrerPolicy="no-referrer"
      />

      {/* Hover Silent Video Loop Preview */}
      {previewUrl && (
        <video
          ref={videoRef}
          src={previewUrl}
          muted
          loop
          playsInline
          className={`absolute inset-0 w-full h-full object-cover filter saturate-[0.9] contrast-105 transition-opacity duration-500 pointer-events-none ${
            isHovered ? "opacity-100 scale-105" : "opacity-0 scale-100"
          }`}
        />
      )}
      
      {/* Visual shade overlays */}
      <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-black/20 group-hover:via-black/70 transition-all duration-500 pointer-events-none" />

      {/* Floating details on hover */}
      <div className="absolute top-4 right-4 bg-black/65 backdrop-blur-md px-3 py-1 rounded-full border border-white/10 flex items-center space-x-1 z-20 pointer-events-none">
        <Clock className="w-3 h-3 text-gold" />
        <span className="text-[10px] text-gray-200 tracking-wide font-mono">{project.duration}</span>
      </div>

      <div className="absolute top-4 left-4 bg-gold/10 backdrop-blur-md px-3 py-1 rounded-full border border-gold/20 z-20 pointer-events-none">
        <span className="text-[9px] uppercase tracking-widest text-gold font-semibold">{project.category.replace("_", " ")}</span>
      </div>

      {/* Inner Content details */}
      <div className="p-6 relative z-10 transform translate-y-3 group-hover:translate-y-0 transition-transform duration-500 pointer-events-none">
        <span className="text-[10px] uppercase tracking-[0.2em] text-gray-400 mb-1 block">{project.client}</span>
        <h3 className="text-lg font-bold text-white tracking-wide uppercase mb-2 group-hover:text-gold transition-colors">
          {project.title}
        </h3>
        <p className="text-xs text-gray-400 font-light leading-relaxed line-clamp-2 opacity-0 group-hover:opacity-100 transition-opacity duration-500 mb-4">
          {project.description}
        </p>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onPlayClick();
          }}
          className="flex items-center space-x-2 text-xs font-semibold uppercase tracking-wider text-gold hover:text-white transition-colors duration-300 pointer-events-auto"
        >
          <div className="p-2 bg-gold text-black rounded-full shadow-lg shadow-gold/20 group-hover:bg-white transition-all duration-300">
            <Play className="w-3 h-3 fill-black" />
          </div>
          <span>Play Film Trailer</span>
        </button>
      </div>
    </motion.div>
  );
}
