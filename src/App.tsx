import { useState, useEffect } from "react";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import About from "./components/About";
import Portfolio from "./components/Portfolio";
import ServicesSection from "./components/ServicesSection";
import TestimonialsSection from "./components/TestimonialsSection";
import BookingForm from "./components/BookingForm";
import BlogSection from "./components/BlogSection";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import AdminDashboard from "./components/AdminDashboard";
import WhatsAppButton from "./components/WhatsAppButton";
import MotionBackground from "./components/MotionBackground";
import { AnimatePresence, motion } from "motion/react";

export default function App() {
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    // Real-time automatic cleanup of incorrect generated crew profile images in team_members
    const cleanupIncorrectTeamMembers = async () => {
      try {
        const { collection, getDocs, deleteDoc, doc } = await import("firebase/firestore");
        const { db } = await import("./lib/firebase");
        const snap = await getDocs(collection(db, "team_members"));
        snap.forEach(async (document) => {
          const data = document.data();
          if (data && data.imageUrl && (
            data.imageUrl.includes("photo-1534528741775-53994a69daeb") ||
            data.imageUrl.includes("1534528741775-53994a69daeb")
          )) {
            console.log(`[Real-time Cleanup] Deleting incorrect team member profile: ${document.id} (${data.name})`);
            await deleteDoc(doc(db, "team_members", document.id));
          }
        });
      } catch (err) {
        console.warn("Real-time cleanup error: ", err);
      }
    };
    cleanupIncorrectTeamMembers();
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
      if (totalScroll > 0) {
        const progress = (window.scrollY / totalScroll) * 100;
        setScrollProgress(progress);
      } else {
        setScrollProgress(0);
      }
    };

    window.addEventListener("scroll", handleScroll);
    // Trigger initially in case of cached scroll positions
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, [activeSection]); // recalculate when switching sections since content height changes

  const handleLogout = () => {
    setIsAdminLoggedIn(false);
    setIsAdminOpen(false);
  };

  const handlePageChange = (page: string) => {
    setActiveSection(page);
  };

  return (
    <div className="bg-[#050505] min-h-screen text-white font-sans selection:bg-gold selection:text-black relative overflow-x-hidden flex flex-col justify-between">
      {/* Horizontal Cinematic Scroll Progress Bar */}
      <div 
        id="viewport-scroll-progress"
        className="fixed top-0 left-0 h-[3px] bg-gradient-to-r from-gold via-gold-hover to-gold z-[100] transition-all duration-100 ease-out pointer-events-none"
        style={{ width: `${scrollProgress}%` }}
      />

      <div>
        {/* Dynamic Interactive Graphic Motion Background */}
        <MotionBackground />

        <Navbar 
          onOpenAdmin={() => setIsAdminOpen(true)}
          isAdminLoggedIn={isAdminLoggedIn}
          onLogout={handleLogout}
          activeSection={activeSection}
          onPageChange={handlePageChange}
        />

        <main className="relative z-20">
          <AnimatePresence mode="wait">
            {activeSection === "home" && (
              <motion.div
                key="home"
                initial={{ opacity: 0, y: 20, filter: "blur(12px)", scale: 0.99 }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)", scale: 1 }}
                exit={{ opacity: 0, y: -20, filter: "blur(8px)", scale: 1.01 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              >
                <Hero 
                  onBookClick={() => handlePageChange("book")}
                  onPortfolioClick={() => handlePageChange("portfolio")}
                />
                <BlogSection />
              </motion.div>
            )}

            {activeSection === "about" && (
              <motion.div
                key="about"
                initial={{ opacity: 0, y: 20, filter: "blur(12px)", scale: 0.99 }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)", scale: 1 }}
                exit={{ opacity: 0, y: -20, filter: "blur(8px)", scale: 1.01 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="pt-16"
              >
                <About />
              </motion.div>
            )}

            {activeSection === "portfolio" && (
              <motion.div
                key="portfolio"
                initial={{ opacity: 0, y: 20, filter: "blur(12px)", scale: 0.99 }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)", scale: 1 }}
                exit={{ opacity: 0, y: -20, filter: "blur(8px)", scale: 1.01 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="pt-16"
              >
                <Portfolio />
              </motion.div>
            )}

            {activeSection === "services" && (
              <motion.div
                key="services"
                initial={{ opacity: 0, y: 20, filter: "blur(12px)", scale: 0.99 }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)", scale: 1 }}
                exit={{ opacity: 0, y: -20, filter: "blur(8px)", scale: 1.01 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="pt-16"
              >
                <ServicesSection />
              </motion.div>
            )}

            {activeSection === "testimonials" && (
              <motion.div
                key="testimonials"
                initial={{ opacity: 0, y: 20, filter: "blur(12px)", scale: 0.99 }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)", scale: 1 }}
                exit={{ opacity: 0, y: -20, filter: "blur(8px)", scale: 1.01 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="pt-16"
              >
                <TestimonialsSection />
              </motion.div>
            )}

            {activeSection === "book" && (
              <motion.div
                key="book"
                initial={{ opacity: 0, y: 20, filter: "blur(12px)", scale: 0.99 }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)", scale: 1 }}
                exit={{ opacity: 0, y: -20, filter: "blur(8px)", scale: 1.01 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="pt-16"
              >
                <BookingForm />
              </motion.div>
            )}

            {activeSection === "contact" && (
              <motion.div
                key="contact"
                initial={{ opacity: 0, y: 20, filter: "blur(12px)", scale: 0.99 }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)", scale: 1 }}
                exit={{ opacity: 0, y: -20, filter: "blur(8px)", scale: 1.01 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="pt-16"
              >
                <Contact />
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>

      <Footer />

      <WhatsAppButton />

      {/* Hidden Admin Dashboard overlay */}
      {isAdminOpen && (
        <AdminDashboard 
          onClose={() => setIsAdminOpen(false)}
          isAdminLoggedIn={isAdminLoggedIn}
          onLoginSuccess={() => setIsAdminLoggedIn(true)}
        />
      )}
    </div>
  );
}
