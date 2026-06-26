import { useState, useEffect } from "react";
import { collection, getDocs, query, orderBy } from "firebase/firestore";
import { db, defaultBlogPosts } from "../lib/firebase";
import { BlogPost } from "../types";
import { BookOpen, Calendar, User, Clock, ArrowRight, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function BlogSection() {
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeBlog, setActiveBlog] = useState<BlogPost | null>(null);

  useEffect(() => {
    async function fetchBlogs() {
      try {
        const blogsCol = collection(db, "blog_posts");
        const q = query(blogsCol, orderBy("createdAt", "desc"));
        const snapshot = await getDocs(q);
        const fetchedBlogs = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as BlogPost[];
        setBlogs(fetchedBlogs);
      } catch (err: any) {
        setBlogs(defaultBlogPosts);
        console.warn("Using offline fallback for blog posts:", err.message || err);
      } finally {
        setLoading(false);
      }
    }
    fetchBlogs();
  }, []);

  return (
    <section
      id="blog"
      className="py-24 sm:py-32 bg-[#050505] border-t border-white/5 relative overflow-hidden"
    >
      <div className="absolute top-1/2 left-0 w-80 h-80 bg-blue-900/5 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 sm:px-8 relative z-10">
        
        {/* Header Block */}
        <div className="text-center mb-20">
          <span className="text-xs uppercase tracking-[0.3em] text-gold block mb-3 font-semibold">
            Behind the Scenes
          </span>
          <h2 className="text-3xl sm:text-5xl font-sans font-bold text-white tracking-tight uppercase">
            STUDIO JOURNAL & INSIGHTS
          </h2>
          <p className="text-gray-400 text-sm sm:text-base font-light tracking-wide max-w-xl mx-auto mt-4">
            Explorations of high-end lenses, lighting principles, audio engineering, and visual stories from our international sets.
          </p>
        </div>

        {/* Blogs Deck Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="bg-[#0E0E12]/80 border border-white/5 rounded-2xl overflow-hidden animate-pulse flex flex-col justify-between"
              >
                {/* Image Placeholder */}
                <div className="relative aspect-[16/9] w-full bg-white/5">
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0E0E12] via-transparent to-transparent" />
                </div>

                {/* Content Placeholder */}
                <div className="p-6 sm:p-8 flex-grow flex flex-col justify-between space-y-6">
                  <div>
                    {/* Meta Row */}
                    <div className="flex items-center space-x-6">
                      <div className="flex items-center space-x-2">
                        <div className="w-3.5 h-3.5 rounded bg-white/10" />
                        <div className="h-2.5 w-16 bg-white/10 rounded" />
                      </div>
                      <div className="flex items-center space-x-2">
                        <div className="w-3.5 h-3.5 rounded bg-white/10" />
                        <div className="h-2.5 w-12 bg-white/10 rounded" />
                      </div>
                    </div>

                    {/* Title */}
                    <div className="h-4.5 w-3/4 bg-white/20 rounded mt-5" />

                    {/* Excerpt */}
                    <div className="space-y-2 mt-4">
                      <div className="h-2.5 w-full bg-white/5 rounded" />
                      <div className="h-2.5 w-full bg-white/5 rounded" />
                      <div className="h-2.5 w-4/5 bg-white/5 rounded" />
                    </div>
                  </div>

                  {/* Read More button placeholder */}
                  <div className="flex items-center space-x-2 pt-2">
                    <div className="h-3 w-28 bg-white/10 rounded" />
                    <div className="w-3.5 h-3.5 rounded-full bg-white/10" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : blogs.length === 0 ? (
          <div className="text-center py-12 bg-[#0E0E12] rounded-2xl border border-white/5">
            <p className="text-gray-500 text-sm">No journal entries written yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {blogs.map((post, idx) => (
              <motion.div
                key={post.id || idx}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: idx * 0.1 }}
                className="bg-[#0E0E12] border border-white/5 rounded-2xl overflow-hidden group hover:border-gold/25 transition-all duration-300 flex flex-col justify-between"
              >
                <div className="relative aspect-[16/9] overflow-hidden">
                  <img
                    src={post.imageUrl}
                    alt={post.title}
                    className="w-full h-full object-cover filter saturate-[0.85] contrast-105 group-hover:scale-105 transition-all duration-700"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0E0E12] via-transparent to-transparent" />
                </div>

                <div className="p-6 sm:p-8 flex-grow flex flex-col justify-between">
                  <div>
                    {/* Meta Info */}
                    <div className="flex items-center space-x-4 text-[10px] text-gray-500 uppercase tracking-widest font-semibold mb-4">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-gold" />
                        <span>{post.date}</span>
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-gold" />
                        <span>{post.readTime}</span>
                      </span>
                    </div>

                    <h3 className="text-lg sm:text-xl font-bold text-white tracking-wide uppercase mb-3 group-hover:text-gold transition-colors">
                      {post.title}
                    </h3>
                    <p className="text-xs text-gray-400 font-light leading-relaxed mb-6 line-clamp-3">
                      {post.excerpt}
                    </p>
                  </div>

                  <button
                    onClick={() => setActiveBlog(post)}
                    className="flex items-center space-x-2 text-xs font-semibold uppercase tracking-widest text-gold hover:text-white transition-colors cursor-pointer group/btn"
                  >
                    <span>Read Full Story</span>
                    <ArrowRight className="w-3.5 h-3.5 transform group-hover/btn:translate-x-1 transition-transform" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Full Blog Reader Overlay */}
      <AnimatePresence>
        {activeBlog && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/95 backdrop-blur-md overflow-y-auto"
          >
            {/* Close trigger */}
            <button
              onClick={() => setActiveBlog(null)}
              className="absolute top-6 right-6 p-3 bg-[#0E0E12] border border-white/10 hover:border-gold hover:text-gold text-white rounded-full transition-all duration-300 z-50 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="w-full max-w-3xl bg-[#0E0E12] border border-white/5 rounded-3xl overflow-hidden shadow-2xl relative my-8"
            >
              <div className="aspect-[21/9] w-full bg-black relative">
                <img
                  src={activeBlog.imageUrl}
                  alt={activeBlog.title}
                  className="w-full h-full object-cover filter brightness-75"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0E0E12] via-black/20 to-transparent" />
              </div>

              <div className="p-8 sm:p-12 space-y-6">
                <div className="flex items-center space-x-4 text-[10px] text-gray-500 uppercase tracking-widest font-semibold">
                  <span className="flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-gold" />
                    <span>By {activeBlog.author}</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-gold" />
                    <span>{activeBlog.date}</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-gold" />
                    <span>{activeBlog.readTime}</span>
                  </span>
                </div>

                <h3 className="text-xl sm:text-3xl font-sans font-extrabold text-white uppercase tracking-wider">
                  {activeBlog.title}
                </h3>

                <div className="border-t border-white/5 pt-6 text-gray-300 font-light text-sm sm:text-base leading-relaxed space-y-4 whitespace-pre-line">
                  {activeBlog.content}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
