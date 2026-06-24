import React from "react";
import { motion } from "motion/react";

export default function MotionBackground() {
  // Generate random particles mimicking camera lens bokeh
  const particles = Array.from({ length: 24 }).map((_, i) => ({
    id: i,
    size: Math.random() * 6 + 2, // 2px to 8px
    x: Math.random() * 100, // percentage
    y: Math.random() * 100, // percentage
    duration: Math.random() * 20 + 20, // 20s to 40s
    delay: Math.random() * -20, // start immediately at random offset
    opacity: Math.random() * 0.25 + 0.05,
  }));

  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#030303]">
      {/* 1. Interactive Morphing Color Spheres (Ambient Lights) */}
      <div className="absolute inset-0 opacity-[0.22] mix-blend-screen filter blur-[100px] md:blur-[140px]">
        {/* Luxury Gold/Bronze Ambient Light */}
        <motion.div
          animate={{
            x: ["-20%", "20%", "-10%", "-20%"],
            y: ["-10%", "30%", "10%", "-10%"],
            scale: [1, 1.25, 0.9, 1],
            rotate: [0, 120, 240, 360],
          }}
          transition={{
            duration: 35,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute -top-[20%] -left-[10%] w-[70vw] h-[70vw] rounded-full bg-gradient-to-tr from-amber-600/30 via-amber-500/10 to-transparent"
        />

        {/* Anamorphic Blue Ambient Flare Light */}
        <motion.div
          animate={{
            x: ["20%", "-30%", "15%", "20%"],
            y: ["20%", "-10%", "40%", "20%"],
            scale: [1.1, 0.85, 1.2, 1.1],
            rotate: [360, 240, 120, 0],
          }}
          transition={{
            duration: 40,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute -bottom-[15%] -right-[15%] w-[80vw] h-[80vw] rounded-full bg-gradient-to-bl from-blue-900/40 via-cyan-800/10 to-transparent"
        />

        {/* Cinematic Deep Crimson Light Accent */}
        <motion.div
          animate={{
            x: ["-30%", "30%", "-20%", "-30%"],
            y: ["40%", "-30%", "10%", "40%"],
            scale: [0.9, 1.15, 0.8, 0.9],
          }}
          transition={{
            duration: 30,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute top-[25%] left-[25%] w-[50vw] h-[50vw] rounded-full bg-gradient-to-r from-red-900/15 via-purple-950/5 to-transparent"
        />
      </div>

      {/* 2. Drifting Lens Bokeh Particles */}
      <div className="absolute inset-0">
        {particles.map((p) => (
          <motion.div
            key={p.id}
            className="absolute rounded-full bg-white"
            style={{
              width: p.size,
              height: p.size,
              left: `${p.x}%`,
              top: `${p.y}%`,
              opacity: p.opacity,
              boxShadow: "0 0 10px 2px rgba(255, 255, 255, 0.15)",
            }}
            animate={{
              y: ["0vh", "-100vh"],
              x: ["0vw", `${Math.random() * 80 - 40}px`],
            }}
            transition={{
              duration: p.duration,
              repeat: Infinity,
              ease: "linear",
              delay: p.delay,
            }}
          />
        ))}
      </div>

      {/* 3. Cinematic Viewfinder Camera Grid Lines & Marks */}
      <div className="absolute inset-0 opacity-[0.04]">
        {/* Vertical Rule of Thirds */}
        <div className="absolute top-0 bottom-0 left-1/3 w-[1px] bg-white border-dashed border-white/20" />
        <div className="absolute top-0 bottom-0 right-1/3 w-[1px] bg-white border-dashed border-white/20" />

        {/* Horizontal Rule of Thirds */}
        <div className="absolute left-0 right-0 top-1/3 h-[1px] bg-white border-dashed border-white/20" />
        <div className="absolute left-0 right-0 bottom-1/3 h-[1px] bg-white border-dashed border-white/20" />

        {/* Corner Crops Marks */}
        <div className="absolute top-8 left-8 w-6 h-6 border-t-2 border-l-2 border-white" />
        <div className="absolute top-8 right-8 w-6 h-6 border-t-2 border-r-2 border-white" />
        <div className="absolute bottom-8 left-8 w-6 h-6 border-b-2 border-l-2 border-white" />
        <div className="absolute bottom-8 right-8 w-6 h-6 border-b-2 border-r-2 border-white" />
      </div>

      {/* 4. Rotating Technical Center Reticle (Floating Motion) */}
      <div className="absolute inset-0 flex items-center justify-center opacity-[0.03]">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 120, repeat: Infinity, ease: "linear" }}
          className="w-[280px] h-[280px] rounded-full border border-white flex items-center justify-center relative"
        >
          {/* Inner tick marks */}
          <div className="absolute top-0 bottom-0 left-1/2 w-[1px] bg-white" />
          <div className="absolute left-0 right-0 top-1/2 h-[1px] bg-white" />
          <div className="w-[240px] h-[240px] rounded-full border border-dashed border-white" />
          <div className="absolute w-4 h-4 bg-white rounded-full opacity-50" />
        </motion.div>
      </div>

      {/* 5. Slow Downward Ambient Flare/Scanline Sweep */}
      <motion.div
        animate={{
          y: ["-10vh", "110vh"],
        }}
        transition={{
          duration: 15,
          repeat: Infinity,
          ease: "linear",
        }}
        className="absolute left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-amber-500/20 to-transparent blur-[1px] mix-blend-screen opacity-20"
      />
    </div>
  );
}
