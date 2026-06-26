import { initializeApp } from "firebase/app";
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  createUserWithEmailAndPassword
} from "firebase/auth";
import { 
  getFirestore, 
  collection, 
  getDocs, 
  doc, 
  setDoc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  getDoc,
  query,
  where,
  orderBy
} from "firebase/firestore";
import { Project, Service, Testimonial, TeamMember, BlogPost, StudioSettings } from "../types";

// Firebase App Configuration from firebase-applet-config.json
const firebaseConfig = {
  projectId: "yodeling-sunlight-2bcl8",
  appId: "1:129881672085:web:96fbf07a87d974eecf8e9c",
  apiKey: "AIzaSyA-9IbgMigIgcaXz07IenqMY_lGeFQ8B7g",
  authDomain: "yodeling-sunlight-2bcl8.firebaseapp.com",
  databaseId: "ai-studio-ecbe0863-74e5-4e68-9185-ffafb1d0ab34",
  storageBucket: "yodeling-sunlight-2bcl8.firebasestorage.app",
  messagingSenderId: "129881672085"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, "ai-studio-ecbe0863-74e5-4e68-9185-ffafb1d0ab34");

// Default / Fallback Cinematic Datasets (for database seeding and offline fallbacks)
export const defaultSettings: StudioSettings = {
  studioName: "BLACKO, MELTSON AND SIMON STUDIO [B.M.S STUDIO]",
  address: "Edo State, Nigeria",
  email: "Shaffieswabstar@gmail.com",
  phone: "09023570518",
  instagramUrl: "https://instagram.com/bms_studios_films",
  youtubeUrl: "https://youtube.com/@bms_studios_films",
  facebookUrl: "https://facebook.com/bms_studios_films"
};

export const defaultProjects: Project[] = [
  {
    title: "Elysian Love: Clara & Julian",
    category: "weddings",
    description: "A luxury multi-day wedding celebration captured at the historic Villa d'Este in Lake Como. This film features premium anamorphic lenses, custom orchestral scoring, and intimate editorial storytelling.",
    videoUrl: "https://player.vimeo.com/external/371433846.sd.mp4?s=236da2f3c054363842345e6f3ffca91cf34fcd7d&profile_id=165&oauth2_token_id=57447761",
    imageUrl: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&q=80&w=1200",
    duration: "06:45",
    client: "Clara & Julian Vane",
    year: "2026",
    featured: true,
    createdAt: new Date().toISOString()
  },
  {
    title: "Chronicles of the Wind",
    category: "documentaries",
    description: "A breathtaking documentary capturing the life of a solo high-altitude glider pilot in the Swiss Alps. Explores human freedom, danger, and the visual grandeur of the mountain peaks.",
    videoUrl: "https://player.vimeo.com/external/435674703.sd.mp4?s=7f7b243b9df74581451f08e5e7715f5a6f23021f&profile_id=165&oauth2_token_id=57447761",
    imageUrl: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&q=80&w=1200",
    duration: "14:20",
    client: "AlpenAir Association",
    year: "2025",
    featured: true,
    createdAt: new Date().toISOString()
  },
  {
    title: "Ignition: The Ares supercar",
    category: "commercials",
    description: "A high-octane commercial campaign for Ares Automotive. Captured using precision tracking vehicles, custom gimbal arms, and a dramatic neon synthwave visual grade.",
    videoUrl: "https://player.vimeo.com/external/517602120.sd.mp4?s=d0a273bda8be41399f6cb00e57ba3b61070fc78f&profile_id=165&oauth2_token_id=57447761",
    imageUrl: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&q=80&w=1200",
    duration: "01:30",
    client: "Ares Automotive",
    year: "2026",
    featured: true,
    createdAt: new Date().toISOString()
  },
  {
    title: "Nocturnal Echoes - Neon Waves",
    category: "music_videos",
    description: "Official music video for Neon Waves' latest indie-synth single. Featuring creative light-painting, stylized choreography, and a retro-futuristic Tokyo aesthetic.",
    videoUrl: "https://player.vimeo.com/external/355447743.sd.mp4?s=9148d423cfec28bbfd534571f30e065365532a85&profile_id=165&oauth2_token_id=57447761",
    imageUrl: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&q=80&w=1200",
    duration: "03:52",
    client: "Neon Waves / Astral Records",
    year: "2026",
    featured: false,
    createdAt: new Date().toISOString()
  },
  {
    title: "Metropolitan Pulse: Expo 2026",
    category: "events",
    description: "The global launch event visual recap for TechPulse Expo. Immersive architectural coverage, speaker highlights, and dynamic hyperlapses of London's event hub.",
    videoUrl: "https://player.vimeo.com/external/456006411.sd.mp4?s=69f20e4b85da8815f9bbf44747c34fa39bcaef1c&profile_id=165&oauth2_token_id=57447761",
    imageUrl: "https://images.unsplash.com/photo-1511578314322-379afb476865?auto=format&fit=crop&q=80&w=1200",
    duration: "02:45",
    client: "TechPulse Global",
    year: "2026",
    featured: false,
    createdAt: new Date().toISOString()
  }
];

export const defaultServices: Service[] = [
  {
    title: "Cinematic Wedding Films",
    description: "Artistic, narrative-driven wedding films crafted with luxury sensibilities. We don't just record events; we compose a timeless heirloom with exquisite grades, anamorphic framing, and professional soundscapes.",
    iconName: "Heart",
    priceRange: "₦2,500,000 - ₦6,500,000",
    features: [
      "2 Master Cinematographers",
      "Up to 10 Hours of Continuous Coverage",
      "Cinematic Feature Film (10-15 mins)",
      "Teaser / Highlight Reel (2-3 mins)",
      "4K Anamorphic Delivery & Raw Footage",
      "Aerial Drone Videography (FAA Licensed)"
    ],
    order: 1
  },
  {
    title: "Commercials & Brand Campaigns",
    description: "High-impact visual commercials and digital campaigns designed to captivate audiences and elevate premium brands. Tailored production pipelines from conceptual storyboarding to sound design and coloring.",
    iconName: "Tv",
    priceRange: "₦5,000,000 - ₦15,000,000",
    features: [
      "Full Creative Pre-production & Scriptwriting",
      "Ultra-HD Cinema Cameras (RED / Arri)",
      "Commercial Lighting & Sound Crews",
      "Professional Color Grading (DaVinci Resolve)",
      "Multiple aspect ratios optimized for social & web",
      "Voiceover, licensing & sound design"
    ],
    order: 2
  },
  {
    title: "Creative Music Videos",
    description: "Stylized visual landscapes that bring musical frequencies to life. Specialized in high-concept lighting, dynamic camera motions, visual effects, and custom editorial matching.",
    iconName: "Music",
    priceRange: "₦3,000,000 - ₦10,000,000",
    features: [
      "Concept formulation & Location Scouting",
      "Stylized lighting setups (Neon, Led, Custom)",
      "Choreographer & Performance direction",
      "VFX, tracking, and stylistic transitions",
      "Behind the scenes recap module"
    ],
    order: 3
  },
  {
    title: "Luxury Event Documentaries",
    description: "Immersive event coverage for high-end galas, global product launches, summits, and grand private parties. We capture the true atmosphere, prestige, and energy of your landmark events.",
    iconName: "Film",
    priceRange: "₦2,000,000 - ₦8,000,000",
    features: [
      "Discreet high-end event shooters",
      "Next-day social highlight video",
      "Immersive ambient sound capture",
      "Keynote & performance archival",
      "Interviews & guest messages module"
    ],
    order: 4
  }
];

export const defaultTestimonials: Testimonial[] = [
  {
    clientName: "Eleanor & Vincent Sterling",
    role: "Wedding Clients",
    text: "BMS Studios didn't just film our wedding; they created a world-class cinematic masterpiece. The lighting, the music synchronization, the candid glances—it felt like watching an indie romance film on the big screen. Absolutely remarkable artistry.",
    rating: 5,
    imageUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=400",
    createdAt: new Date().toISOString()
  },
  {
    clientName: "Marcus Kaelen",
    role: "Marketing Director, Ares Automotive",
    text: "The commercial campaign produced by Blacko Melson and his team completely redefined our digital launch. The pacing was razor-sharp, the tracking shots of our vehicle were spectacular, and the final color grade made our supercar look otherworldly. 10/10.",
    rating: 5,
    imageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400",
    createdAt: new Date().toISOString()
  },
  {
    clientName: "Sofia Thorne",
    role: "Creative Producer, Astral Records",
    text: "Incredibly talented crew. They brought a highly complex neon dreamscape concept to life in a single weekend shoot. They have an unmatched eye for camera pacing and lighting. Will definitely produce our next three videos with BMS.",
    rating: 5,
    imageUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=400",
    createdAt: new Date().toISOString()
  }
];

export const defaultTeamMembers: TeamMember[] = [
  {
    name: "Blacko Melson",
    role: "Founder & Lead Director",
    imageUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=400",
    bio: "An award-winning cinematographer with over 12 years of experience. Driven by visual authenticity and cinematic timing, Blacko orchestrates the visual direction and creative edit of every major production. Phone: 09023570518",
    order: 1
  },
  {
    name: "Simon",
    role: "Director of Photography",
    imageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400",
    bio: "A master of light, camera motion, and visual contrast. Simon manages our high-end rigs, certified drone operations, and complex multi-camera setups. Phone: +234 913 840 4010",
    order: 2
  },
  {
    name: "Meltson",
    role: "Chief Editor & Colorist",
    imageUrl: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=400",
    bio: "A visual magician who brings raw rushes to life in the suite. Meltson is a DaVinci Resolve specialist who constructs our unique golden, filmic grades and tight storytelling structures. Phone: +234 812 031 2238",
    order: 3
  }
];

export const defaultBlogPosts: BlogPost[] = [
  {
    title: "The Art of Anamorphic: Why We Shoot Filmic aspect Ratios",
    excerpt: "An investigation into why anamorphic lenses create that unmistakable Hollywood aesthetic—exploring bokeh, flare characteristics, and dynamic fields of view.",
    content: "When you watch a film, you immediately distinguish it from standard home videos or television programs. A huge factor in this emotional distinction is the lens design. At BMS Studios, we specialize in anamorphic cinematography. Unlike spherical lenses, anamorphic lenses squeeze a wider field of view onto the sensor, create beautiful oval bokeh, horizontal flare lines, and a wide 2.39:1 aspect ratio that mimics the natural human peripheral vision. This article details how we leverage this lens technology to make weddings and brand videos feel like cinema blockbusters...",
    imageUrl: "https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&q=80&w=800",
    author: "Blacko Melson",
    date: "June 18, 2026",
    readTime: "5 min read",
    createdAt: new Date().toISOString()
  },
  {
    title: "Crafting Timeless Soundscapes for Wedding Documentaries",
    excerpt: "Why the audioscape of a wedding film is just as vital as the imagery, and how we record pristine vows and orchestrate custom musical compositions.",
    content: "Cinema is 50% sound. A visually stunning wedding trailer can fall flat if the music feels generic or the vows sound muffled or distant. In this guide, we dive deep into the micro-microphones we use to capture pristine high-frequency audio from the groom, bride, and officiant. We also cover our editorial philosophy: how we avoid cheesy radio pop and instead collaborate with classical and ambient composers to score custom soundtracks that elevate the real emotions of your milestone day...",
    imageUrl: "https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?auto=format&fit=crop&q=80&w=800",
    author: "Meltson",
    date: "May 29, 2026",
    readTime: "4 min read",
    createdAt: new Date().toISOString()
  }
];

// Dynamic Data Seeding
export async function seedInitialDataIfEmpty() {
  try {
    const seedStatusRef = doc(db, "settings", "seed_status");
    const seedSnap = await getDoc(seedStatusRef);
    if (seedSnap.exists() && seedSnap.data()?.seeded === true) {
      console.log("Database already seeded (verified by seed_status).");
      return;
    }

    const projectsCol = collection(db, "projects");
    const snapshot = await getDocs(projectsCol);
    if (!snapshot.empty) {
      console.log("Database contains existing projects. Marking as seeded.");
      await setDoc(seedStatusRef, { seeded: true });
      return;
    }

    console.log("Seeding initial premium cinematic data...");

    // 1. Projects
    for (const project of defaultProjects) {
      await addDoc(collection(db, "projects"), project);
    }

    // 2. Services
    for (const service of defaultServices) {
      await addDoc(collection(db, "services"), service);
    }

    // 3. Testimonials
    for (const testimonial of defaultTestimonials) {
      await addDoc(collection(db, "testimonials"), testimonial);
    }

    // 4. Team Members
    for (const member of defaultTeamMembers) {
      await addDoc(collection(db, "team_members"), member);
    }

    // 5. Blog Posts
    for (const post of defaultBlogPosts) {
      await addDoc(collection(db, "blog_posts"), post);
    }

    // 6. Settings
    await setDoc(doc(db, "settings", "global"), defaultSettings);

    // 7. Mark as seeded persistently
    await setDoc(seedStatusRef, { seeded: true });

    console.log("Database seeded successfully!");
  } catch (error: any) {
    if (error instanceof Error && (error.message.includes("offline") || error.message.includes("Could not reach"))) {
      console.warn("Operating in offline state, seeding will resume when online.");
    } else {
      console.warn("Graceful notice regarding initial data check/seeding: ", error.message || error);
    }
  }
}

// Migrate/Heal existing legacy database documents with new authentic data
export async function migrateLegacySeededData() {
  try {
    console.log("Running self-healing migration for authentic studio details...");
    
    // 1. Settings Document Check & Update
    const settingsRef = doc(db, "settings", "global");
    const settingsSnap = await getDoc(settingsRef);
    if (settingsSnap.exists()) {
      const data = settingsSnap.data();
      if (data.studioName !== "BLACKO, MELTSON AND SIMON STUDIO [B.M.S STUDIO]" || data.email === "contact@bmsstudios.com" || data.address?.includes("London") || !data.email) {
        console.log("Migrating outdated global settings in Firestore...");
        await setDoc(settingsRef, {
          studioName: "BLACKO, MELTSON AND SIMON STUDIO [B.M.S STUDIO]",
          address: "Edo State, Nigeria",
          email: "Shaffieswabstar@gmail.com",
          phone: "09023570518",
          instagramUrl: "https://instagram.com/bms_studios_films",
          youtubeUrl: "https://youtube.com/@bms_studios_films",
          facebookUrl: "https://facebook.com/bms_studios_films"
        }, { merge: true });
      }
    } else {
      await setDoc(settingsRef, {
        studioName: "BLACKO, MELTSON AND SIMON STUDIO [B.M.S STUDIO]",
        address: "Edo State, Nigeria",
        email: "Shaffieswabstar@gmail.com",
        phone: "09023570518",
        instagramUrl: "https://instagram.com/bms_studios_films",
        youtubeUrl: "https://youtube.com/@bms_studios_films",
        facebookUrl: "https://facebook.com/bms_studios_films"
      });
    }

    // 2. Team Members Check & Update (Self-Healing & Fake Member Removal)
    const teamCol = collection(db, "team_members");
    const teamSnap = await getDocs(teamCol);
    const seenFounders = new Set<string>();

    for (const d of teamSnap.docs) {
      const t = d.data();
      const name = t.name ? t.name.trim() : "";
      
      const isFounder = ["Blacko Melson", "Simon", "Meltson"].includes(name);
      const isApplied = t.applied === true;

      if (!isFounder && !isApplied) {
        console.log(`Deleting fake or legacy team member: ${name}`);
        await deleteDoc(doc(db, "team_members", d.id));
      } else if (isFounder) {
        if (seenFounders.has(name)) {
          console.log(`Deleting duplicate founder document for: ${name}`);
          await deleteDoc(doc(db, "team_members", d.id));
        } else {
          seenFounders.add(name);
          // Standardize founder profiles
          if (name === "Blacko Melson") {
            await updateDoc(doc(db, "team_members", d.id), {
              role: "Founder & Lead Director",
              imageUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=400",
              bio: "An award-winning cinematographer with over 12 years of experience. Driven by visual authenticity and cinematic timing, Blacko orchestrates the visual direction and creative edit of every major production. Phone: 09023570518",
              order: 1
            });
          } else if (name === "Simon") {
            await updateDoc(doc(db, "team_members", d.id), {
              role: "Director of Photography",
              imageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400",
              bio: "A master of light, camera motion, and visual contrast. Simon manages our high-end rigs, certified drone operations, and complex multi-camera setups. Phone: +234 913 840 4010",
              order: 2
            });
          } else if (name === "Meltson") {
            await updateDoc(doc(db, "team_members", d.id), {
              role: "Chief Editor & Colorist",
              imageUrl: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&q=80&w=400",
              bio: "A visual magician who brings raw rushes to life in the suite. Meltson is a DaVinci Resolve specialist who constructs our unique golden, filmic grades and tight storytelling structures. Phone: +234 812 031 2238",
              order: 3
            });
          }
        }
      }
    }
    
    // 3. Blog Author check for Kofi
    const blogCol = collection(db, "blog_posts");
    const blogSnap = await getDocs(blogCol);
    for (const d of blogSnap.docs) {
      const b = d.data();
      if (b.author === "Kofi Boateng") {
        console.log("Updating blog author from Kofi Boateng to Meltson...");
        await updateDoc(doc(db, "blog_posts", d.id), {
          author: "Meltson"
        });
      }
    }

    // 4. Services pricing migration from dollars to Naira
    const servicesCol = collection(db, "services");
    const servicesSnap = await getDocs(servicesCol);
    for (const d of servicesSnap.docs) {
      const s = d.data();
      if (s.priceRange && s.priceRange.includes("$")) {
        let newPrice = s.priceRange;
        if (s.title === "Cinematic Wedding Films") {
          newPrice = "₦2,500,000 - ₦6,500,000";
        } else if (s.title === "Commercials & Brand Campaigns") {
          newPrice = "₦5,000,000 - ₦15,000,000";
        } else if (s.title === "Creative Music Videos") {
          newPrice = "₦3,000,000 - ₦10,000,000";
        } else if (s.title === "Luxury Event Documentaries") {
          newPrice = "₦2,000,000 - ₦8,000,000";
        } else {
          newPrice = s.priceRange.replace(/\$/g, "₦");
        }
        console.log(`Migrating pricing for service ${s.title} to Naira...`);
        await updateDoc(doc(db, "services", d.id), {
          priceRange: newPrice
        });
      }
    }
    
    console.log("Self-healing migration complete!");
  } catch (err: any) {
    if (err instanceof Error && (err.message.includes("offline") || err.message.includes("Could not reach"))) {
      console.warn("Operating in offline state, migration will resume when online.");
    } else {
      console.warn("Graceful notice regarding self-healing migration: ", err.message || err);
    }
  }
}

// Validate connection
async function testConnection() {
  try {
    const testDoc = doc(db, 'test', 'connection');
    await setDoc(testDoc, { status: 'connected', timestamp: new Date().toISOString() });
    console.log("Firestore connection validated successfully!");
  } catch (error: any) {
    if (error instanceof Error && (error.message.includes("offline") || error.message.includes("Could not reach"))) {
      console.warn("Firestore client is operating in offline mode: ", error.message);
    } else {
      console.warn("Firestore connection check info: ", error.message || error);
    }
  }
}

testConnection();
seedInitialDataIfEmpty().then(() => {
  migrateLegacySeededData();
});
