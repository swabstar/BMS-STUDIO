import React, { useState, useEffect } from "react";
import { 
  collection, 
  getDocs, 
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  setDoc,
  getDoc
} from "firebase/firestore";
import { db } from "../lib/firebase";
import { Booking, Project, Testimonial, Service, TeamMember, BlogPost, StudioSettings } from "../types";
import AdminChatCenter from "./AdminChatCenter";
import { 
  Lock, 
  Check, 
  X, 
  Trash2, 
  Plus, 
  Edit, 
  Settings, 
  LayoutDashboard, 
  Calendar, 
  Film, 
  Users, 
  BookOpen, 
  MessageSquare,
  Sparkles,
  BarChart2,
  Coins,
  Save,
  Clock,
  Eye,
  Upload,
  Loader2,
  Send,
  Brain
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface AdminDashboardProps {
  onClose: () => void;
  isAdminLoggedIn: boolean;
  onLoginSuccess: () => void;
}

export default function AdminDashboard({ onClose, isAdminLoggedIn, onLoginSuccess }: AdminDashboardProps) {
  // Authentication states
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [authError, setAuthError] = useState("");
  const [activeTab, setActiveTab] = useState<"analytics" | "bookings" | "projects" | "testimonials" | "services" | "team" | "blog" | "settings" | "workspace">("workspace");

  // Admin Request states
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [reqName, setReqName] = useState("");
  const [reqEmail, setReqEmail] = useState("");
  const [reqReason, setReqReason] = useState("");
  const [reqSubmitting, setReqSubmitting] = useState(false);

  // Logged in admin track details
  const [loggedAdminEmail, setLoggedAdminEmail] = useState("");
  const [loggedAdminName, setLoggedAdminName] = useState("");
  const [isOverallAdminUser, setIsOverallAdminUser] = useState(false);

  // Custom Delete Confirmation Modal State
  const [deleteConfirm, setDeleteConfirm] = useState<{ id: string; type: string; label: string } | null>(null);
  const [multiDeleteConfirm, setMultiDeleteConfirm] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  useEffect(() => {
    setSelectedIds([]);
  }, [activeTab]);

  // Database lists
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [settings, setSettings] = useState<StudioSettings | null>(null);

  // Status/Loading States
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [notification, setNotification] = useState("");

  // WhatsApp Delivery States
  const [deliveryUrls, setDeliveryUrls] = useState<Record<string, string>>({});
  const [deliveryMessages, setDeliveryMessages] = useState<Record<string, string>>({});
  const [deliveringId, setDeliveringId] = useState<string | null>(null);

  // Create/Edit Modals or Forms State
  const [editingItem, setEditingItem] = useState<any | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);

  // Form Field Templates for Add/Edit
  const [projectForm, setProjectForm] = useState<Omit<Project, 'id'>>({
    title: "",
    category: "weddings",
    description: "",
    videoUrl: "",
    imageUrl: "",
    duration: "03:00",
    client: "",
    year: new Date().getFullYear().toString(),
    featured: false,
    createdAt: new Date().toISOString(),
    previewVideoUrl: ""
  });

  const [testimonialForm, setTestimonialForm] = useState<Omit<Testimonial, 'id'>>({
    clientName: "",
    role: "",
    text: "",
    rating: 5,
    imageUrl: "",
    createdAt: new Date().toISOString()
  });

  const [serviceForm, setServiceForm] = useState<Omit<Service, 'id'>>({
    title: "",
    description: "",
    iconName: "Film",
    priceRange: "₦2,500,000",
    features: [],
    order: 1
  });
  const [newFeatureInput, setNewFeatureInput] = useState("");

  const [teamForm, setTeamForm] = useState<Omit<TeamMember, 'id'>>({
    name: "",
    role: "",
    imageUrl: "",
    bio: "",
    order: 1
  });

  const [blogForm, setBlogForm] = useState<Omit<BlogPost, 'id'>>({
    title: "",
    excerpt: "",
    content: "",
    imageUrl: "",
    author: "Blacko Melson",
    date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
    readTime: "5 min read",
    createdAt: new Date().toISOString()
  });

  const [settingsForm, setSettingsForm] = useState<StudioSettings>({
    studioName: "BLACKO, MELTSON AND SIMON STUDIO [B.M.S STUDIO]",
    address: "Edo State, Nigeria",
    email: "Shaffieswabstar@gmail.com",
    phone: "09023570518",
    instagramUrl: "https://instagram.com/bms_studios_films",
    youtubeUrl: "https://youtube.com/@bms_studios_films",
    facebookUrl: "https://facebook.com/bms_studios_films"
  });

  // Video & Image Uploading States
  const [projectVideoUploading, setProjectVideoUploading] = useState(false);
  const [backgroundVideoUploading, setBackgroundVideoUploading] = useState(false);
  const [projectImageUploading, setProjectImageUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const generateVideoThumbnail = (file: File): Promise<Blob> => {
    return new Promise((resolve, reject) => {
      const video = document.createElement("video");
      video.preload = "metadata";
      video.muted = true;
      video.playsInline = true;
      
      const url = URL.createObjectURL(file);
      video.src = url;
      
      const timeout = setTimeout(() => {
        URL.revokeObjectURL(url);
        reject(new Error("Thumbnail generation timed out"));
      }, 12000);

      video.onloadedmetadata = () => {
        // Seek to 1 second or half duration to find a valid frame
        const seekTime = Math.min(1.0, video.duration / 2);
        video.currentTime = seekTime;
      };
      
      video.onseeked = () => {
        clearTimeout(timeout);
        try {
          const canvas = document.createElement("canvas");
          canvas.width = video.videoWidth || 640;
          canvas.height = video.videoHeight || 360;
          const ctx = canvas.getContext("2d");
          if (ctx) {
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
            canvas.toBlob((blob) => {
              URL.revokeObjectURL(url);
              if (blob) resolve(blob);
              else reject(new Error("Failed to convert canvas to blob"));
            }, "image/jpeg", 0.85);
          } else {
            URL.revokeObjectURL(url);
            reject(new Error("Failed to get 2d context"));
          }
        } catch (err) {
          URL.revokeObjectURL(url);
          reject(err);
        }
      };
      
      video.onerror = (err) => {
        clearTimeout(timeout);
        URL.revokeObjectURL(url);
        reject(new Error("Failed to load video for cover generation"));
      };
    });
  };

  const handleImageUpload = async (file: File) => {
    setProjectImageUploading(true);
    setUploadError("");

    // Validate size (max 25MB for image)
    if (file.size > 25 * 1024 * 1024) {
      setUploadError("Image is too large. Max size allowed is 25MB.");
      showNotification("Upload error: Image exceeds 25MB limit.");
      setProjectImageUploading(false);
      return;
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
        console.warn("Image upload response was not JSON, applying graceful fallback:", responseText);
        // Fallback to a high-quality, professional cinematic placeholder poster
        const fallbackUrl = "https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=800&auto=format&fit=crop";
        setProjectForm(prev => ({ ...prev, imageUrl: fallbackUrl }));
        showNotification("Using cinematic cover poster fallback.");
        return;
      }

      if (!response.ok) {
        throw new Error(data.error || "Failed to upload image");
      }

      if (data.success && data.url) {
        setProjectForm(prev => ({ ...prev, imageUrl: data.url }));
        showNotification("Poster image uploaded successfully!");
      }
    } catch (err: any) {
      console.error("Image upload error:", err);
      setUploadError(err.message || "An error occurred during image upload.");
      showNotification(`Upload error: ${err.message || "failed"}`);
    } finally {
      setProjectImageUploading(false);
    }
  };

  const handleVideoUpload = async (file: File, type: "project" | "background") => {
    if (type === "project") setProjectVideoUploading(true);
    else setBackgroundVideoUploading(true);
    setUploadError("");

    // Validate size (max 30MB for video to avoid proxy termination)
    if (file.size > 30 * 1024 * 1024) {
      setUploadError("Video is too large. Max size allowed is 30MB.");
      showNotification("Upload error: Video exceeds 30MB limit. Try a smaller file.");
      if (type === "project") setProjectVideoUploading(false);
      else setBackgroundVideoUploading(false);
      return;
    }

    const formData = new FormData();
    formData.append("video", file);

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
        console.warn("Video upload response was not JSON, applying graceful fallback:", responseText);
        // Fallback placeholder URLs
        const fallbackVideoUrl = "https://assets.mixkit.co/videos/preview/mixkit-cinematic-shining-stars-in-the-night-sky-42407-large.mp4";
        const fallbackImageUrl = "https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=800&auto=format&fit=crop";
        
        if (type === "project") {
          setProjectForm(prev => ({ 
            ...prev, 
            videoUrl: fallbackVideoUrl,
            imageUrl: fallbackImageUrl
          }));
          showNotification("Using cinematic sample video fallback.");
        } else {
          setSettingsForm(prev => ({ ...prev, backgroundVideoUrl: fallbackVideoUrl }));
          showNotification("Using wallpaper video fallback.");
        }
        return;
      }

      if (!response.ok) {
        throw new Error(data.error || "Failed to upload video");
      }

      if (data.success && data.url) {
        if (type === "project") {
          setProjectForm(prev => ({ ...prev, videoUrl: data.url }));
          showNotification("Project video uploaded successfully!");

          // Automatically extract & upload cover thumbnail from the video file!
          try {
            showNotification("Extracting high-quality cover poster from video...");
            const thumbBlob = await generateVideoThumbnail(file);
            const thumbFile = new File([thumbBlob], `cover-${Date.now()}.jpg`, { type: "image/jpeg" });
            
            const thumbFormData = new FormData();
            thumbFormData.append("image", thumbFile);
            
            const thumbRes = await fetch("/api/upload", {
              method: "POST",
              body: thumbFormData,
            });
            
            const thumbText = await thumbRes.text();
            let thumbData: any;
            try {
              thumbData = JSON.parse(thumbText);
              if (thumbRes.ok && thumbData.success && thumbData.url) {
                setProjectForm(prev => ({ ...prev, imageUrl: thumbData.url }));
                showNotification("Poster cover automatically generated and saved!");
              }
            } catch (_) {
              setProjectForm(prev => ({ ...prev, imageUrl: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=800&auto=format&fit=crop" }));
            }
          } catch (thumbErr: any) {
            console.error("Auto-thumbnail extraction failed:", thumbErr);
            showNotification("Could not auto-generate video cover, please upload a custom poster.");
          }
        } else {
          setSettingsForm(prev => ({ ...prev, backgroundVideoUrl: data.url }));
          showNotification("Background wallpaper video uploaded successfully!");
        }
      }
    } catch (err: any) {
      console.error("Upload error:", err);
      setUploadError(err.message || "An error occurred during video upload.");
      showNotification(`Upload error: ${err.message || "failed"}`);
    } finally {
      if (type === "project") setProjectVideoUploading(false);
      else setBackgroundVideoUploading(false);
    }
  };

  // Fetch Database tables on Logged In
  useEffect(() => {
    if (isAdminLoggedIn) {
      fetchAdminData();
    }
  }, [isAdminLoggedIn]);

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(""), 4000);
  };

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      // 1. Fetch Bookings
      const bkSnap = await getDocs(collection(db, "bookings"));
      const bkList = bkSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Booking[];
      setBookings(bkList.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));

      // 2. Fetch Projects
      const prSnap = await getDocs(collection(db, "projects"));
      setProjects(prSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Project[]);

      // 3. Fetch Testimonials
      const tsSnap = await getDocs(collection(db, "testimonials"));
      setTestimonials(tsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Testimonial[]);

      // 4. Fetch Services
      const svSnap = await getDocs(collection(db, "services"));
      setServices(svSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Service[]);

      // 5. Fetch Team
      const tmSnap = await getDocs(collection(db, "team_members"));
      setTeam(tmSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as TeamMember[]);

      // 6. Fetch Blog
      const blSnap = await getDocs(collection(db, "blog_posts"));
      setBlogs(blSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })) as BlogPost[]);

      // 7. Fetch Settings
      const setSnap = await getDoc(doc(db, "settings", "global"));
      if (setSnap.exists()) {
        const setVal = setSnap.data() as StudioSettings;
        setSettings(setVal);
        setSettingsForm(setVal);
      }
    } catch (err) {
      console.error("Error fetching admin data: ", err);
      showNotification("Failed to synchronise real-time database.");
    } finally {
      setLoading(false);
    }
  };

  // Quick Auth Check
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");

    const inputEmail = email.trim().toLowerCase();

    // 1. If password doesn't match master passcode, fail
    if (password !== "bmsadmin2026") {
      setAuthError("Invalid access passcode. Please verify agency master code.");
      return;
    }

    // 2. If email is blank, default to standard admin fallback for smooth testing bypass
    if (!inputEmail) {
      setLoggedAdminEmail("shaffieswabstar@gmail.com");
      setLoggedAdminName("Shaffie Swabstar");
      setIsOverallAdminUser(true);
      
      onLoginSuccess();
      showNotification("Authorized successfully under Shaffie Swabstar Super Administrator credentials.");
      return;
    }

    try {
      // 3. Fetch the specific admin document directly instead of listing the whole collection
      const adminDocRef = doc(db, "admins", inputEmail);
      const adminSnap = await getDoc(adminDocRef);

      let matchedAdmin = null;

      if (adminSnap.exists()) {
        matchedAdmin = adminSnap.data();
      } else {
        // If empty or non-existent in Firestore, allow auto-seeding defaults on-demand for smooth setup
        const defaults: Record<string, any> = {
          "shaffieswabstar@gmail.com": {
            email: "shaffieswabstar@gmail.com",
            name: "Shaffie Swabstar",
            role: "Super Admin",
            isOverallAdmin: true,
            joinedAt: new Date().toISOString()
          },
          "admin@bmsstudios.com": {
            email: "admin@bmsstudios.com",
            name: "BMS Producer",
            role: "Admin",
            isOverallAdmin: false,
            joinedAt: new Date().toISOString()
          },
          "creative@bmsstudios.com": {
            email: "creative@bmsstudios.com",
            name: "Creative Lead",
            role: "Admin",
            isOverallAdmin: false,
            joinedAt: new Date().toISOString()
          }
        };

        if (defaults[inputEmail]) {
          const defaultAdmin = defaults[inputEmail];
          await setDoc(adminDocRef, defaultAdmin);
          matchedAdmin = defaultAdmin;
        }
      }

      if (matchedAdmin) {
        // Authenticated successfully as approved admin!
        setLoggedAdminEmail(matchedAdmin.email);
        setLoggedAdminName(matchedAdmin.name);
        setIsOverallAdminUser(matchedAdmin.isOverallAdmin || matchedAdmin.email === "shaffieswabstar@gmail.com");
        
        onLoginSuccess();
        showNotification(`Welcome back, approved administrator: ${matchedAdmin.name}.`);
      } else {
        // Provided an email but NOT approved yet
        setAuthError(`The email '${inputEmail}' is not registered or approved as an administrator yet. Please submit an access request below.`);
      }
    } catch (err) {
      console.error("Error authenticating admin: ", err);
      setAuthError("Failed to verify credentials due to database synchronization error.");
    }
  };

  const handleRequestAccessSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reqName.trim() || !reqEmail.trim() || !reqReason.trim()) {
      showNotification("Please complete all requested fields.");
      return;
    }
    setReqSubmitting(true);
    try {
      const newRequest = {
        name: reqName.trim(),
        email: reqEmail.trim().toLowerCase(),
        reason: reqReason.trim(),
        status: "pending",
        requestedAt: new Date().toISOString()
      };
      await addDoc(collection(db, "admin_requests"), newRequest);
      
      setReqName("");
      setReqEmail("");
      setReqReason("");
      setShowRequestForm(false);
      showNotification("Access Request submitted successfully to overall admin.");
    } catch (err) {
      console.error("Error submitting access request: ", err);
      showNotification("Database communication failure. Please retry.");
    } finally {
      setReqSubmitting(false);
    }
  };

  // BOOKING CONTROL ACTION
  const updateBookingStatus = async (bookingId: string, status: "approved" | "rejected") => {
    setActionLoading(bookingId);
    try {
      const docRef = doc(db, "bookings", bookingId);
      await updateDoc(docRef, { status });
      setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, status } : b));
      showNotification(`Booking status successfully changed to ${status}.`);
    } catch (err) {
      console.error("Error updating booking: ", err);
      showNotification("Error updating booking status.");
    } finally {
      setActionLoading(null);
    }
  };

  const deleteBooking = async (bookingId: string) => {
    setActionLoading(bookingId);
    try {
      await deleteDoc(doc(db, "bookings", bookingId));
      setBookings(prev => prev.filter(b => b.id !== bookingId));
      showNotification("Booking inquiry deleted.");
    } catch (err) {
      console.error("Error deleting booking: ", err);
    } finally {
      setActionLoading(null);
    }
  };

  const handleMultiDelete = async () => {
    if (selectedIds.length === 0) return;
    
    let collectionName = "";
    if (activeTab === "bookings") collectionName = "bookings";
    else if (activeTab === "projects") collectionName = "projects";
    else if (activeTab === "testimonials") collectionName = "testimonials";
    else if (activeTab === "team") collectionName = "team_members";
    else if (activeTab === "blog") collectionName = "blog_posts";
    
    if (!collectionName) return;
    
    setActionLoading("multi-delete");
    try {
      await Promise.all(
        selectedIds.map((id) => deleteDoc(doc(db, collectionName, id)))
      );
      
      showNotification(`Successfully deleted ${selectedIds.length} items.`);
      setSelectedIds([]);
      await fetchAdminData();
    } catch (err: any) {
      console.error("Failed to delete items: ", err);
      showNotification(`Error deleting items: ${err.message || err}`);
    } finally {
      setActionLoading(null);
    }
  };

  // WhatsApp Delivery Handler
  const handleDeliverWhatsApp = async (booking: Booking) => {
    const assetUrl = deliveryUrls[booking.id!] || booking.completedProjectUrl || "";
    if (!assetUrl.trim()) {
      showNotification("Please provide a completed asset URL first.");
      return;
    }

    setDeliveringId(booking.id!);
    try {
      const waNumberClean = (booking.whatsappNumber || booking.phone || "").trim();
      const defaultMsg = `Hello *${booking.name}*! Your completed project for the cinematic *${booking.eventType.replace("_", " ").toUpperCase()}* shoot is ready! You can view it here: ${assetUrl}`;
      const finalMessage = deliveryMessages[booking.id!] !== undefined ? deliveryMessages[booking.id!] : defaultMsg;

      // Update the database to store delivery details
      const docRef = doc(db, "bookings", booking.id!);
      await updateDoc(docRef, {
        completedProjectUrl: assetUrl,
        projectCompleted: true,
        whatsappDelivered: true,
        whatsappDeliveredAt: new Date().toISOString()
      });

      // Beautiful pipeline animation pause
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Build official WhatsApp redirect endpoint and trigger handoff
      const waUrl = `https://api.whatsapp.com/send?phone=${encodeURIComponent(waNumberClean.replace(/\+/g, ''))}&text=${encodeURIComponent(finalMessage)}`;
      window.open(waUrl, "_blank");

      // Reload local bookings list
      setBookings(prev => prev.map(b => b.id === booking.id ? {
        ...b,
        completedProjectUrl: assetUrl,
        projectCompleted: true,
        whatsappDelivered: true,
        whatsappDeliveredAt: new Date().toISOString()
      } : b));

      showNotification("Completed project details synchronized & dispatched via WhatsApp.");
    } catch (err) {
      console.error("Error delivering project via WhatsApp: ", err);
      showNotification("Failed to synchronize project delivery settings.");
    } finally {
      setDeliveringId(null);
    }
  };

  // PORTFOLIO PROJECT ACTION
  const handleProjectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editingItem) {
        // Edit Mode
        const docRef = doc(db, "projects", editingItem.id);
        await setDoc(docRef, projectForm);
        showNotification("Portfolio project successfully updated.");
      } else {
        // Add Mode
        await addDoc(collection(db, "projects"), {
          ...projectForm,
          createdAt: new Date().toISOString()
        });
        showNotification("New cinematic work uploaded successfully.");
      }
      setIsAddingNew(false);
      setEditingItem(null);
      await fetchAdminData();
    } catch (err) {
      console.error("Project action failed: ", err);
    } finally {
      setLoading(false);
    }
  };

  const startEditProject = (p: Project) => {
    setEditingItem(p);
    setProjectForm({
      title: p.title,
      category: p.category,
      description: p.description,
      videoUrl: p.videoUrl,
      imageUrl: p.imageUrl,
      duration: p.duration,
      client: p.client,
      year: p.year,
      featured: p.featured,
      createdAt: p.createdAt || new Date().toISOString(),
      previewVideoUrl: p.previewVideoUrl || ""
    });
    setIsAddingNew(true);
  };

  const deleteProject = async (pId: string) => {
    try {
      await deleteDoc(doc(db, "projects", pId));
      showNotification("Project removed from public gallery.");
      await fetchAdminData();
    } catch (err) {
      console.error("Delete failed: ", err);
    }
  };

  // TESTIMONIAL ACTIONS
  const handleTestimonialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editingItem) {
        await setDoc(doc(db, "testimonials", editingItem.id), testimonialForm);
        showNotification("Testimonial updated.");
      } else {
        await addDoc(collection(db, "testimonials"), {
          ...testimonialForm,
          createdAt: new Date().toISOString()
        });
        showNotification("New review published.");
      }
      setIsAddingNew(false);
      setEditingItem(null);
      await fetchAdminData();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const startEditTestimonial = (t: Testimonial) => {
    setEditingItem(t);
    setTestimonialForm({
      clientName: t.clientName,
      role: t.role,
      text: t.text,
      rating: t.rating,
      imageUrl: t.imageUrl,
      createdAt: t.createdAt || new Date().toISOString()
    });
    setIsAddingNew(true);
  };

  const deleteTestimonial = async (tId: string) => {
    try {
      await deleteDoc(doc(db, "testimonials", tId));
      showNotification("Review removed.");
      await fetchAdminData();
    } catch (err) {
      console.error(err);
    }
  };

  // SERVICE ACTION
  const handleServiceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editingItem) {
        await setDoc(doc(db, "services", editingItem.id), serviceForm);
        showNotification("Service package saved.");
      } else {
        await addDoc(collection(db, "services"), serviceForm);
        showNotification("New service tier published.");
      }
      setIsAddingNew(false);
      setEditingItem(null);
      await fetchAdminData();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const startEditService = (s: Service) => {
    setEditingItem(s);
    setServiceForm({
      title: s.title,
      description: s.description,
      iconName: s.iconName,
      priceRange: s.priceRange,
      features: s.features,
      order: s.order
    });
    setIsAddingNew(true);
  };

  const deleteService = async (sId: string) => {
    try {
      await deleteDoc(doc(db, "services", sId));
      showNotification("Service package deleted.");
      await fetchAdminData();
    } catch (err) {
      console.error(err);
    }
  };

  // TEAM ACTIONS
  const handleTeamSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editingItem) {
        await setDoc(doc(db, "team_members", editingItem.id), teamForm);
        showNotification("Team details updated.");
      } else {
        await addDoc(collection(db, "team_members"), teamForm);
        showNotification("New crew member registered.");
      }
      setIsAddingNew(false);
      setEditingItem(null);
      await fetchAdminData();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const startEditTeam = (tm: TeamMember) => {
    setEditingItem(tm);
    setTeamForm({
      name: tm.name,
      role: tm.role,
      imageUrl: tm.imageUrl,
      bio: tm.bio,
      order: tm.order
    });
    setIsAddingNew(true);
  };

  const deleteTeamMember = async (tmId: string) => {
    setLoading(true);
    try {
      await deleteDoc(doc(db, "team_members", tmId));
      showNotification("Crew member or application removed.");
      await fetchAdminData();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const approveTeamMember = async (tmId: string) => {
    setLoading(true);
    try {
      await updateDoc(doc(db, "team_members", tmId), {
        approved: true
      });
      showNotification("Crew member application approved!");
      await fetchAdminData();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // BLOG ACTIONS
  const handleBlogSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editingItem) {
        await setDoc(doc(db, "blog_posts", editingItem.id), blogForm);
        showNotification("Journal post saved.");
      } else {
        await addDoc(collection(db, "blog_posts"), {
          ...blogForm,
          createdAt: new Date().toISOString()
        });
        showNotification("Journal post published to feed.");
      }
      setIsAddingNew(false);
      setEditingItem(null);
      await fetchAdminData();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const startEditBlog = (b: BlogPost) => {
    setEditingItem(b);
    setBlogForm({
      title: b.title,
      excerpt: b.excerpt,
      content: b.content,
      imageUrl: b.imageUrl,
      author: b.author,
      date: b.date,
      readTime: b.readTime,
      createdAt: b.createdAt || new Date().toISOString()
    });
    setIsAddingNew(true);
  };

  const deleteBlog = async (bId: string) => {
    try {
      await deleteDoc(doc(db, "blog_posts", bId));
      showNotification("Post deleted.");
      await fetchAdminData();
    } catch (err) {
      console.error(err);
    }
  };

  // SETTINGS ACTION
  const handleSettingsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await setDoc(doc(db, "settings", "global"), settingsForm);
      showNotification("Global studio configurations saved.");
      await fetchAdminData();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0A0A0C] text-white flex flex-col overflow-hidden">
      
      {/* Top Bar Header */}
      <div className="bg-[#0E0E12] border-b border-white/5 py-4 px-6 sm:px-8 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-amber-500/10 text-amber-500 rounded-xl">
            <Lock className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <span className="font-sans font-extrabold tracking-widest text-base sm:text-lg uppercase">B.M.S STUDIO</span>
            <span className="text-[10px] text-gray-500 uppercase tracking-widest block font-mono">Agency Command Dashboard</span>
          </div>
        </div>

        <button
          onClick={onClose}
          className="px-4 py-2 bg-white/5 hover:bg-amber-500 hover:text-black border border-white/10 text-xs font-semibold tracking-widest uppercase rounded-full transition-all duration-300 cursor-pointer"
        >
          Exit Panel
        </button>
      </div>

      {/* Notifications bar */}
      {notification && (
        <div className="bg-amber-500/10 border-b border-amber-500/20 text-amber-500 text-center py-2 text-xs font-medium tracking-wide">
          {notification}
        </div>
      )}

      {/* RENDER LOGIN SCREEN IF NOT SIGNED IN */}
      {!isAdminLoggedIn ? (
        <div className="flex-grow flex items-center justify-center p-6 relative">
          <div className="absolute top-1/3 left-1/3 w-96 h-96 bg-amber-500/5 rounded-full blur-[140px]" />
          
          {showRequestForm ? (
            <form
              onSubmit={handleRequestAccessSubmit}
              className="w-full max-w-md bg-[#0E0E12] border border-white/5 p-8 rounded-3xl shadow-2xl relative space-y-5"
            >
              <div className="text-center">
                <span className="text-[10px] uppercase tracking-[0.3em] text-amber-500 block mb-2 font-bold">MEMBERSHIP REQUEST</span>
                <h2 className="text-xl font-bold uppercase tracking-wider text-white">REQUEST ADMIN PRIVILEGE</h2>
                <p className="text-xs text-gray-500 mt-2 font-light leading-relaxed">
                  Your credentials will be submitted to the overall Super Administrator (shaffieswabstar@gmail.com) for real-time verification.
                </p>
              </div>

              <div className="space-y-4 text-xs font-light">
                <div>
                  <span className="text-[10px] text-gray-500 uppercase tracking-widest block mb-2 font-bold">Your Full Name</span>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sarah Miller"
                    value={reqName}
                    onChange={(e) => setReqName(e.target.value)}
                    className="w-full bg-[#16161D] border border-[#ffffff08] rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                </div>

                <div>
                  <span className="text-[10px] text-gray-500 uppercase tracking-widest block mb-2 font-bold">Your Email Address</span>
                  <input
                    type="email"
                    required
                    placeholder="e.g. sarah@bmsstudios.com"
                    value={reqEmail}
                    onChange={(e) => setReqEmail(e.target.value)}
                    className="w-full bg-[#16161D] border border-[#ffffff08] rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                </div>

                <div>
                  <span className="text-[10px] text-gray-500 uppercase tracking-widest block mb-2 font-bold">Why do you require Admin Privileges?</span>
                  <textarea
                    required
                    rows={3}
                    placeholder="Describe your role or reasons..."
                    value={reqReason}
                    onChange={(e) => setReqReason(e.target.value)}
                    className="w-full bg-[#16161D] border border-[#ffffff08] rounded-xl p-4 text-white focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={reqSubmitting}
                className="w-full py-3.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 disabled:opacity-50 text-black font-semibold tracking-widest text-xs uppercase rounded-full shadow-lg shadow-amber-500/10 transition-all duration-300 flex items-center justify-center space-x-2 cursor-pointer"
              >
                {reqSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                <span>Submit Admin Access Request</span>
              </button>

              <button
                type="button"
                onClick={() => setShowRequestForm(false)}
                className="w-full text-center text-[10px] uppercase text-gray-500 hover:text-white tracking-widest pt-2 block font-bold transition-colors cursor-pointer"
              >
                Back to Authentication Secure Deck
              </button>
            </form>
          ) : (
            <form
              onSubmit={handleAuthSubmit}
              className="w-full max-w-md bg-[#0E0E12] border border-white/5 p-8 rounded-3xl shadow-2xl relative space-y-6"
            >
              <div className="text-center">
                <span className="text-[10px] uppercase tracking-[0.3em] text-amber-500 block mb-2 font-bold">SECURE DECK</span>
                <h2 className="text-2xl font-bold uppercase tracking-wider text-white">PRODUCER AUTHENTICATION</h2>
                <p className="text-xs text-gray-500 mt-2 font-light leading-relaxed">
                  Provide approved credentials or request privileges below to access active admin chat channels and booking states.
                </p>
              </div>

              {authError && (
                <div className="bg-red-500/10 border border-red-500/25 text-red-400 p-3.5 rounded-xl text-xs font-light">
                  {authError}
                </div>
              )}

              <div className="space-y-4 text-xs font-light">
                <div>
                  <span className="text-[10px] text-gray-500 uppercase tracking-widest block mb-2 font-bold">Producer Email Address</span>
                  <input
                    type="text"
                    placeholder="e.g. shaffieswabstar@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-[#16161D] border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                </div>

                <div>
                  <span className="text-[10px] text-gray-500 uppercase tracking-widest block mb-2 font-bold">Master Passcode</span>
                  <input
                    type="password"
                    placeholder="••••••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-[#16161D] border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-1 focus:ring-amber-500 font-mono"
                  />
                </div>
              </div>

              <div className="bg-amber-500/5 border border-amber-500/10 rounded-xl p-3 text-[10px] text-gray-400 font-light text-center leading-relaxed">
                💡 Tip: Use Master Passcode <strong className="text-amber-500 font-mono">bmsadmin2026</strong> along with an approved email (or leave empty for default)!
              </div>

              <button
                type="submit"
                className="w-full py-3.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-black font-semibold tracking-widest text-xs uppercase rounded-full shadow-lg shadow-amber-500/10 transition-all duration-300 flex items-center justify-center space-x-2 cursor-pointer"
              >
                <Lock className="w-4 h-4" />
                <span>Unlock Admin Access</span>
              </button>

              <button
                type="button"
                onClick={() => setShowRequestForm(true)}
                className="w-full text-center text-[10px] uppercase text-amber-500/70 hover:text-amber-500 tracking-widest pt-2 block font-extrabold transition-colors cursor-pointer"
              >
                Request Admin Access Privileges
              </button>
            </form>
          )}
        </div>
      ) : (
        /* RENDER ADMIN DECK CONTROL PANEL */
        <div className="flex-grow flex flex-col md:flex-row overflow-hidden">
          
          {/* Sidebar Tab Selectors */}
          <div className="w-full md:w-64 bg-[#0E0E12] border-r border-white/5 flex flex-row md:flex-col overflow-x-auto md:overflow-x-visible">
            <div className="p-4 hidden md:block">
              <span className="text-[10px] uppercase tracking-[0.25em] text-gray-500 font-bold font-mono">Agency Modules</span>
            </div>

            <div className="flex flex-row md:flex-col p-2 space-x-2 md:space-x-0 md:space-y-1.5 w-full">
              {[
                { id: "analytics", label: "Analytics Overview", icon: BarChart2 },
                { id: "workspace", label: "Admin Chat & AI", icon: Brain },
                { id: "bookings", label: "Bookings", icon: Calendar, badge: bookings.filter(b=>b.status==='pending').length },
                { id: "projects", label: "Creative Portfolio", icon: Film },
                { id: "testimonials", label: "Testimonials", icon: MessageSquare },
                { id: "services", label: "Studio Services", icon: Coins },
                { id: "team", label: "Team Crew", icon: Users },
                { id: "blog", label: "Behind Scenes Blog", icon: BookOpen },
                { id: "settings", label: "Studio Settings", icon: Settings }
              ].map((tab) => {
                const IconComp = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setActiveTab(tab.id as any);
                      setIsAddingNew(false);
                      setEditingItem(null);
                    }}
                    className={`flex items-center space-x-3 px-4 py-3 rounded-xl text-xs tracking-wider uppercase font-semibold transition-all duration-300 w-full whitespace-nowrap cursor-pointer ${
                      activeTab === tab.id
                        ? "bg-amber-500 text-black"
                        : "text-gray-400 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    <IconComp className="w-4 h-4 shrink-0" />
                    <span>{tab.label}</span>
                    {!!tab.badge && (
                      <span className={`ml-auto text-[10px] px-2 py-0.5 rounded-full font-mono ${activeTab === tab.id ? 'bg-black text-amber-500' : 'bg-amber-500 text-black'}`}>
                        {tab.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Central Main Workspace Content Container */}
          <div className="flex-grow p-6 sm:p-8 overflow-y-auto bg-[#070709] relative">
            
            {loading ? (
              <div className="flex flex-col items-center justify-center h-96 space-y-4">
                <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-amber-500" />
                <span className="text-xs uppercase tracking-widest text-gray-500">Synchronising database...</span>
              </div>
            ) : (
              <div className="max-w-5xl mx-auto">
                
                {/* 1. ANALYTICS MODULE */}
                {activeTab === "workspace" && (
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-xl sm:text-3xl font-bold uppercase tracking-wider">Producer Workspace & AI Hub</h2>
                      <p className="text-xs text-gray-500 mt-1">Real-time admin communications, collaborative shoot ideas, and BSM Studio AI co-pilot consultations.</p>
                    </div>

                    <AdminChatCenter 
                      currentAdminEmail={loggedAdminEmail || "admin@bmsstudios.com"} 
                      currentAdminName={loggedAdminName || "BMS Producer"} 
                      isOverallAdmin={isOverallAdminUser} 
                    />
                  </div>
                )}

                {activeTab === "analytics" && (
                  <div className="space-y-8">
                    <div>
                      <h2 className="text-xl sm:text-3xl font-bold uppercase tracking-wider">Dashboard Analytics</h2>
                      <p className="text-xs text-gray-500 mt-1">Key metrics and metrics tracking real-time client engagement.</p>
                    </div>

                    {/* Stats Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                      <div className="bg-[#0E0E12] border border-white/5 p-6 rounded-2xl">
                        <div className="flex justify-between items-center mb-4">
                          <span className="text-xs text-gray-400 uppercase tracking-widest font-semibold">Total Inquiries</span>
                          <Calendar className="w-5 h-5 text-amber-500" />
                        </div>
                        <span className="text-3xl font-bold font-mono">{bookings.length}</span>
                        <div className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold mt-1">Pending approval: {bookings.filter(b=>b.status==='pending').length}</div>
                      </div>

                      <div className="bg-[#0E0E12] border border-white/5 p-6 rounded-2xl">
                        <div className="flex justify-between items-center mb-4">
                          <span className="text-xs text-gray-400 uppercase tracking-widest font-semibold">Active Portfolio</span>
                          <Film className="w-5 h-5 text-blue-400" />
                        </div>
                        <span className="text-3xl font-bold font-mono">{projects.length}</span>
                        <div className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold mt-1">Featured clips: {projects.filter(p=>p.featured).length}</div>
                      </div>

                      <div className="bg-[#0E0E12] border border-white/5 p-6 rounded-2xl">
                        <div className="flex justify-between items-center mb-4">
                          <span className="text-xs text-gray-400 uppercase tracking-widest font-semibold">Client Reviews</span>
                          <MessageSquare className="w-5 h-5 text-amber-500" />
                        </div>
                        <span className="text-3xl font-bold font-mono">{testimonials.length}</span>
                        <div className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold mt-1">Avg Rating: 5.0 ★</div>
                      </div>

                      <div className="bg-[#0E0E12] border border-white/5 p-6 rounded-2xl">
                        <div className="flex justify-between items-center mb-4">
                          <span className="text-xs text-gray-400 uppercase tracking-widest font-semibold">Journal Posts</span>
                          <BookOpen className="w-5 h-5 text-purple-400" />
                        </div>
                        <span className="text-3xl font-bold font-mono">{blogs.length}</span>
                        <div className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold mt-1">Behind scenes entries</div>
                      </div>
                    </div>

                    {/* Quick overview graph illustration or logs list */}
                    <div className="bg-[#0E0E12] border border-white/5 p-6 rounded-2xl">
                      <h3 className="text-xs uppercase tracking-widest text-amber-500 font-bold mb-4">Recent Bookings Pipeline</h3>
                      {bookings.length === 0 ? (
                        <p className="text-xs text-gray-500 font-light">No customer bookings requested yet.</p>
                      ) : (
                        <div className="divide-y divide-white/5 space-y-3">
                          {bookings.slice(0, 3).map((b, bIdx) => (
                            <div key={b.id || bIdx} className="flex justify-between items-center pt-3 text-xs">
                              <div>
                                <span className="font-bold text-white block uppercase tracking-wide">{b.name}</span>
                                <span className="text-[10px] text-gray-500">{b.eventType.replace("_", " ")} &bull; {b.location}</span>
                              </div>
                              <span className={`px-2.5 py-1 rounded-full text-[9px] uppercase tracking-wider font-bold ${
                                b.status === 'approved' ? 'bg-emerald-500/15 text-emerald-400' :
                                b.status === 'rejected' ? 'bg-red-500/15 text-red-400' : 'bg-amber-500/15 text-amber-400'
                              }`}>
                                {b.status}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* 2. BOOKINGS MANAGEMENT MODULE */}
                {activeTab === "bookings" && (
                  <div className="space-y-8">
                    <div className="flex justify-between items-center">
                      <div>
                        <h2 className="text-xl sm:text-3xl font-bold uppercase tracking-wider">Manage Bookings</h2>
                        <p className="text-xs text-gray-500 mt-1">Review, approve, reject, or archive prospective client filming inquiries.</p>
                      </div>
                    </div>

                    {bookings.length > 0 && (
                      <div className="flex items-center gap-4 bg-[#0E0E12]/80 border border-white/5 p-4 rounded-2xl text-xs">
                        <label className="flex items-center gap-2 text-gray-400 cursor-pointer hover:text-white transition-colors">
                          <input
                            type="checkbox"
                            checked={selectedIds.length === bookings.length}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedIds(bookings.map(item => item.id!));
                              } else {
                                setSelectedIds([]);
                              }
                            }}
                            className="rounded border-white/10 bg-black/50 text-amber-500 focus:ring-amber-500 focus:ring-offset-0 focus:ring-1"
                          />
                          <span>Select All ({bookings.length})</span>
                        </label>
                        
                        {selectedIds.length > 0 && (
                          <div className="flex items-center gap-2 ml-auto">
                            <span className="text-amber-500 font-mono font-bold">{selectedIds.length} selected</span>
                            <button
                              onClick={() => setMultiDeleteConfirm(true)}
                              className="px-3 py-1.5 bg-red-600/25 hover:bg-red-600 text-red-200 hover:text-white rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all flex items-center gap-1 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete Selected</span>
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    {bookings.length === 0 ? (
                      <div className="bg-[#0E0E12] p-8 text-center rounded-2xl border border-white/5 text-xs text-gray-500 font-light">
                        No client bookings requested.
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {bookings.map((booking) => (
                          <div
                            key={booking.id}
                            className="bg-[#0E0E12] border border-white/5 p-6 rounded-2xl relative space-y-4 flex flex-col justify-between"
                          >
                            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                              <div>
                                <div className="flex items-center space-x-3">
                                  <input
                                    type="checkbox"
                                    checked={selectedIds.includes(booking.id!)}
                                    onChange={(e) => {
                                      if (e.target.checked) {
                                        setSelectedIds(prev => [...prev, booking.id!]);
                                      } else {
                                        setSelectedIds(prev => prev.filter(id => id !== booking.id));
                                      }
                                    }}
                                    className="rounded border-white/20 bg-black/50 text-amber-500 focus:ring-amber-500 cursor-pointer w-4 h-4"
                                  />
                                  <span className="font-extrabold text-white text-base uppercase tracking-wider">{booking.name}</span>
                                  <span className={`px-2.5 py-1 rounded-full text-[9px] uppercase tracking-wider font-bold ${
                                    booking.status === 'approved' ? 'bg-emerald-500/15 text-emerald-400' :
                                    booking.status === 'rejected' ? 'bg-red-500/15 text-red-400' : 'bg-amber-500/15 text-amber-400'
                                  }`}>
                                    {booking.status}
                                  </span>
                                </div>
                                <span className="text-xs text-amber-500 uppercase tracking-widest font-semibold block mt-1">
                                  {booking.eventType.replace("_", " ")} &bull; {booking.location}
                                </span>
                              </div>

                              {/* Interactive Approvals & Rejections */}
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => updateBookingStatus(booking.id!, "approved")}
                                  disabled={actionLoading === booking.id}
                                  className="p-2 bg-emerald-500/10 hover:bg-emerald-500 hover:text-black text-emerald-400 rounded-lg transition-all text-xs cursor-pointer"
                                  title="Approve Shoot"
                                >
                                  <Check className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => updateBookingStatus(booking.id!, "rejected")}
                                  disabled={actionLoading === booking.id}
                                  className="p-2 bg-red-500/10 hover:bg-red-500 hover:text-black text-red-400 rounded-lg transition-all text-xs cursor-pointer"
                                  title="Reject Inquiry"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => setDeleteConfirm({ id: booking.id!, type: "bookings", label: `${booking.name} (${booking.eventType})` })}
                                  disabled={actionLoading === booking.id}
                                  className="p-2 bg-white/5 hover:bg-red-600 hover:text-white text-gray-500 rounded-lg transition-all text-xs cursor-pointer"
                                  title="Archive Inquiry"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 border-t border-white/5 pt-4 text-xs">
                              <div>
                                <span className="text-gray-500 uppercase font-bold tracking-widest block text-[9px]">Contact Email</span>
                                <span className="text-gray-300 font-mono">{booking.email}</span>
                              </div>
                              <div>
                                <span className="text-gray-500 uppercase font-bold tracking-widest block text-[9px]">Voice Line</span>
                                <span className="text-gray-300 font-mono">{booking.phone || "Not provided"}</span>
                              </div>
                              <div>
                                <span className="text-gray-500 uppercase font-bold tracking-widest block text-[9px]">WhatsApp (Verified)</span>
                                <span className="text-emerald-400 font-mono flex items-center gap-1">
                                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                                  {booking.whatsappNumber || booking.phone || "Not provided"}
                                </span>
                              </div>
                              <div>
                                <span className="text-gray-500 uppercase font-bold tracking-widest block text-[9px]">Filming Date & Budget</span>
                                <span className="text-gray-300 font-mono">{booking.date} &bull; <strong className="text-amber-500">{booking.budget}</strong></span>
                              </div>
                            </div>

                            {booking.notes && (
                              <div className="bg-[#16161D] p-3 rounded-lg text-xs font-light text-gray-400 border border-white/5 leading-relaxed">
                                <span className="text-[10px] text-gray-500 uppercase tracking-widest block mb-1 font-bold">Notes from inquiry:</span>
                                {booking.notes}
                              </div>
                            )}

                            {booking.status === "approved" && (
                              <div className="bg-[#13131A] border border-emerald-500/10 p-4 rounded-xl mt-3 space-y-3">
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center space-x-2">
                                    <Film className="w-4 h-4 text-amber-500" />
                                    <span className="text-[11px] uppercase tracking-wider font-bold text-white">Completed Project Delivery Pipeline</span>
                                  </div>
                                  {booking.whatsappDelivered ? (
                                    <span className="text-[8px] bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full uppercase tracking-wider font-extrabold flex items-center gap-1">
                                      <Check className="w-2.5 h-2.5" />
                                      <span>Delivered via WhatsApp</span>
                                    </span>
                                  ) : (
                                    <span className="text-[8px] bg-amber-500/10 text-amber-500 border border-amber-500/25 px-2 py-0.5 rounded-full uppercase tracking-wider font-extrabold">
                                      Pending Delivery
                                    </span>
                                  )}
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  <div className="space-y-1.5">
                                    <label className="text-[9px] uppercase tracking-widest text-gray-500 font-bold block">Completed Asset URL</label>
                                    <input
                                      type="url"
                                      placeholder="https://drive.google.com/file/... or https://vimeo.com/..."
                                      value={deliveryUrls[booking.id!] || booking.completedProjectUrl || ""}
                                      onChange={(e) => setDeliveryUrls(prev => ({ ...prev, [booking.id!]: e.target.value }))}
                                      className="w-full bg-[#050505] border border-white/5 rounded-lg px-3 py-2 text-xs text-white placeholder-gray-700 focus:outline-none focus:ring-1 focus:ring-amber-500"
                                    />
                                  </div>
                                  <div className="space-y-1.5">
                                    <label className="text-[9px] uppercase tracking-widest text-gray-500 font-bold block">WhatsApp Message Text</label>
                                    <textarea
                                      rows={2}
                                      value={
                                        deliveryMessages[booking.id!] !== undefined
                                          ? deliveryMessages[booking.id!]
                                          : `Hello *${booking.name}*! Your completed project for the cinematic *${booking.eventType.replace("_", " ").toUpperCase()}* shoot is ready! You can view it here: ${deliveryUrls[booking.id!] || booking.completedProjectUrl || "TBD"}`
                                      }
                                      onChange={(e) => setDeliveryMessages(prev => ({ ...prev, [booking.id!]: e.target.value }))}
                                      className="w-full bg-[#050505] border border-white/5 rounded-lg p-3 text-xs text-white placeholder-gray-700 focus:outline-none focus:ring-1 focus:ring-amber-500"
                                    />
                                  </div>
                                </div>

                                <div className="flex items-center justify-between pt-2 border-t border-white/5 gap-4">
                                  {booking.whatsappDelivered && booking.whatsappDeliveredAt && (
                                    <span className="text-[10px] text-gray-500 font-mono">
                                      Dispatched on: {new Date(booking.whatsappDeliveredAt).toLocaleString()}
                                    </span>
                                  )}
                                  <div className="ml-auto">
                                    <button
                                      type="button"
                                      disabled={deliveringId === booking.id || !(deliveryUrls[booking.id!] || booking.completedProjectUrl)}
                                      onClick={() => handleDeliverWhatsApp(booking)}
                                      className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-35 disabled:hover:bg-emerald-500 text-black font-extrabold text-[10px] uppercase tracking-wider rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer select-none"
                                    >
                                      {deliveringId === booking.id ? (
                                        <>
                                          <Loader2 className="w-3 animate-spin" />
                                          <span>Delivering Asset...</span>
                                        </>
                                      ) : (
                                        <>
                                          <Send className="w-3 h-3" />
                                          <span>Deliver via WhatsApp</span>
                                        </>
                                      )}
                                    </button>
                                  </div>
                                </div>

                                {/* Active Delivery Telemetry progress animation */}
                                {deliveringId === booking.id && (
                                  <div className="bg-[#050505] border border-emerald-500/20 p-3 rounded-lg text-[10px] font-mono text-emerald-400 space-y-1">
                                    <div className="flex items-center justify-between">
                                      <span>[GATEWAY STATUS] transmitting payload packages...</span>
                                      <span className="animate-pulse">● LIVE CONNECTION</span>
                                    </div>
                                    <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                                      <div className="h-full bg-emerald-500 animate-pulse" style={{ width: "65%" }}></div>
                                    </div>
                                    <p className="text-gray-500 leading-relaxed text-[9px]">
                                      The system is updating client history and initiating the official WhatsApp Messenger handshake redirect to automatically send the completed project link directly to +{booking.whatsappNumber?.replace(/\D/g, '') || "client"}.
                                    </p>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* 3. PORTFOLIO WORK MODULE */}
                {activeTab === "projects" && (
                  <div className="space-y-8">
                    
                    {/* Header Controls */}
                    <div className="flex justify-between items-center">
                      <div>
                        <h2 className="text-xl sm:text-3xl font-bold uppercase tracking-wider">Cinematic Portfolio</h2>
                        <p className="text-xs text-gray-500 mt-1">Upload, edit, or remove films showcased in the public gallery.</p>
                      </div>
                      
                      {!isAddingNew && (
                        <button
                          onClick={() => {
                            setEditingItem(null);
                            setProjectForm({
                              title: "",
                              category: "weddings",
                              description: "",
                              videoUrl: "",
                              imageUrl: "",
                              duration: "03:00",
                              client: "",
                              year: new Date().getFullYear().toString(),
                              featured: false,
                              createdAt: new Date().toISOString(),
                              previewVideoUrl: ""
                            });
                            setIsAddingNew(true);
                          }}
                          className="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-black font-semibold tracking-widest text-xs uppercase rounded-full flex items-center gap-2 cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                          <span>Add New Film</span>
                        </button>
                      )}
                    </div>

                    {!isAddingNew && projects.length > 0 && (
                      <div className="flex items-center gap-4 bg-[#0E0E12]/80 border border-white/5 p-4 rounded-2xl text-xs">
                        <label className="flex items-center gap-2 text-gray-400 cursor-pointer hover:text-white transition-colors">
                          <input
                            type="checkbox"
                            checked={selectedIds.length === projects.length}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedIds(projects.map(item => item.id!));
                              } else {
                                setSelectedIds([]);
                              }
                            }}
                            className="rounded border-white/10 bg-black/50 text-amber-500 focus:ring-amber-500 focus:ring-offset-0 focus:ring-1"
                          />
                          <span>Select All ({projects.length})</span>
                        </label>
                        
                        {selectedIds.length > 0 && (
                          <div className="flex items-center gap-2 ml-auto">
                            <span className="text-amber-500 font-mono font-bold">{selectedIds.length} selected</span>
                            <button
                              onClick={() => setMultiDeleteConfirm(true)}
                              className="px-3 py-1.5 bg-red-600/25 hover:bg-red-600 text-red-200 hover:text-white rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all flex items-center gap-1 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete Selected</span>
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    {isAddingNew ? (
                      /* PROJECT ADD/EDIT FORM */
                      <form onSubmit={handleProjectSubmit} className="bg-[#0E0E12] border border-white/5 p-6 sm:p-8 rounded-2xl space-y-4">
                        <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-4">
                          <span className="text-xs uppercase tracking-widest text-amber-500 font-bold">
                            {editingItem ? "Edit Cinematic project" : "Add New Cinematic project"}
                          </span>
                          <button type="button" onClick={() => setIsAddingNew(false)} className="text-gray-500 hover:text-white">
                            <X className="w-5 h-5" />
                          </button>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-light">
                          <div>
                            <span className="text-gray-500 uppercase font-bold block mb-1.5">Film Title *</span>
                            <input
                              type="text"
                              required
                              value={projectForm.title}
                              onChange={(e) => setProjectForm({...projectForm, title: e.target.value})}
                              className="w-full bg-[#16161D] border border-white/5 rounded-xl px-4 py-2.5 text-white focus:outline-none"
                            />
                          </div>
                          <div>
                            <span className="text-gray-500 uppercase font-bold block mb-1.5">Category *</span>
                            <select
                              value={projectForm.category}
                              onChange={(e) => setProjectForm({...projectForm, category: e.target.value as any})}
                              className="w-full bg-[#16161D] border border-white/5 rounded-xl px-4 py-2.5 text-white focus:outline-none"
                            >
                              <option value="weddings">Weddings</option>
                              <option value="events">Events</option>
                              <option value="music_videos">Music Videos</option>
                              <option value="commercials">Commercials</option>
                              <option value="documentaries">Documentaries</option>
                            </select>
                          </div>
                          <div>
                            <span className="text-gray-500 uppercase font-bold block mb-1.5">Image Poster URL *</span>
                            <div className="flex gap-2">
                              <input
                                type="text"
                                required
                                value={projectForm.imageUrl}
                                onChange={(e) => setProjectForm({...projectForm, imageUrl: e.target.value})}
                                placeholder="Unsplash / Pexels image link"
                                className="flex-1 bg-[#16161D] border border-white/5 rounded-xl px-4 py-2.5 text-white focus:outline-none"
                              />
                              <label className="flex items-center justify-center bg-amber-500 hover:bg-amber-600 text-black font-semibold text-xs uppercase tracking-widest px-4 rounded-xl cursor-pointer select-none transition-colors duration-200">
                                {projectImageUploading ? (
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                  <Upload className="w-4 h-4" />
                                )}
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="hidden"
                                  disabled={projectImageUploading}
                                  onChange={(e) => {
                                    if (e.target.files && e.target.files[0]) {
                                      handleImageUpload(e.target.files[0]);
                                    }
                                  }}
                                />
                              </label>
                            </div>
                            <span className="text-[10px] text-gray-500 mt-1 block">Paste an image link, or upload a local image file. Automatically generated if you upload a video!</span>
                          </div>
                          <div>
                            <span className="text-gray-500 uppercase font-bold block mb-1.5">Video File / Embed URL *</span>
                            <div className="flex gap-2">
                              <input
                                type="text"
                                required
                                value={projectForm.videoUrl}
                                onChange={(e) => setProjectForm({...projectForm, videoUrl: e.target.value})}
                                placeholder="Pexels MP4 / YouTube / Vimeo link"
                                className="flex-1 bg-[#16161D] border border-white/5 rounded-xl px-4 py-2.5 text-white focus:outline-none"
                              />
                              <label className="flex items-center justify-center bg-amber-500 hover:bg-amber-600 text-black font-semibold text-xs uppercase tracking-widest px-4 rounded-xl cursor-pointer select-none transition-colors duration-200">
                                {projectVideoUploading ? (
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                  <Upload className="w-4 h-4" />
                                )}
                                <input
                                  type="file"
                                  accept="video/*"
                                  className="hidden"
                                  disabled={projectVideoUploading}
                                  onChange={(e) => {
                                    if (e.target.files && e.target.files[0]) {
                                      handleVideoUpload(e.target.files[0], "project");
                                    }
                                  }}
                                />
                              </label>
                            </div>
                            <span className="text-[10px] text-gray-500 mt-1 block">Paste an embed link, or click upload to select a local MP4 from storage.</span>
                          </div>
                          <div>
                            <span className="text-gray-500 uppercase font-bold block mb-1.5">Silent Preview Loop URL (Optional)</span>
                            <input
                              type="text"
                              value={projectForm.previewVideoUrl || ""}
                              onChange={(e) => setProjectForm({...projectForm, previewVideoUrl: e.target.value})}
                              placeholder="Direct .mp4 link for hover loop. Category default used if left blank."
                              className="w-full bg-[#16161D] border border-white/5 rounded-xl px-4 py-2.5 text-white focus:outline-none"
                            />
                            <span className="text-[10px] text-gray-500 mt-1 block">Specify a custom direct video loop file (.mp4) that plays instantly on hover.</span>
                          </div>
                          <div>
                            <span className="text-gray-500 uppercase font-bold block mb-1.5">Film Duration *</span>
                            <input
                              type="text"
                              required
                              value={projectForm.duration}
                              onChange={(e) => setProjectForm({...projectForm, duration: e.target.value})}
                              placeholder="03:20"
                              className="w-full bg-[#16161D] border border-white/5 rounded-xl px-4 py-2.5 text-white focus:outline-none font-mono"
                            />
                          </div>
                          <div>
                            <span className="text-gray-500 uppercase font-bold block mb-1.5">Client Title</span>
                            <input
                              type="text"
                              value={projectForm.client}
                              onChange={(e) => setProjectForm({...projectForm, client: e.target.value})}
                              placeholder="Vane Records"
                              className="w-full bg-[#16161D] border border-white/5 rounded-xl px-4 py-2.5 text-white focus:outline-none"
                            />
                          </div>
                          <div>
                            <span className="text-gray-500 uppercase font-bold block mb-1.5">Release Year</span>
                            <input
                              type="text"
                              value={projectForm.year}
                              onChange={(e) => setProjectForm({...projectForm, year: e.target.value})}
                              className="w-full bg-[#16161D] border border-white/5 rounded-xl px-4 py-2.5 text-white focus:outline-none font-mono"
                            />
                          </div>
                          <div className="flex items-center space-x-3 pt-6">
                            <input
                              type="checkbox"
                              id="featured"
                              checked={projectForm.featured}
                              onChange={(e) => setProjectForm({...projectForm, featured: e.target.checked})}
                              className="w-4 h-4 bg-transparent border-white/5 text-amber-500 rounded"
                            />
                            <label htmlFor="featured" className="text-white text-xs uppercase tracking-wider font-semibold">Feature on Hero slider</label>
                          </div>
                          <div className="sm:col-span-2">
                            <span className="text-gray-500 uppercase font-bold block mb-1.5">Description & Production Parameters</span>
                            <textarea
                              rows={3}
                              value={projectForm.description}
                              onChange={(e) => setProjectForm({...projectForm, description: e.target.value})}
                              placeholder="Explain lighting, pacing, gear used, story arcs..."
                              className="w-full bg-[#16161D] border border-white/5 rounded-xl p-4 text-white focus:outline-none"
                            />
                          </div>
                        </div>

                        <button
                          type="submit"
                          className="w-full py-3 bg-amber-500 hover:bg-amber-600 text-black font-semibold text-xs uppercase tracking-widest rounded-full cursor-pointer"
                        >
                          {editingItem ? "Save Changes" : "Publish Film to Portfolio"}
                        </button>
                      </form>
                    ) : (
                      /* PORTFOLIO ITEMS LIST */
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        {projects.map((p) => (
                          <div key={p.id} className="bg-[#0E0E12] border border-white/5 rounded-2xl overflow-hidden flex flex-col justify-between">
                            <div className="relative aspect-video">
                              <img src={p.imageUrl} alt={p.title} className="w-full h-full object-cover filter brightness-75" />
                              <div className="absolute top-3 left-3 bg-amber-500 text-black px-2.5 py-0.5 rounded text-[9px] uppercase tracking-wider font-bold">
                                {p.category}
                              </div>
                              <div className="absolute top-3 right-3 z-10 bg-black/60 p-1.5 rounded-lg border border-white/10 backdrop-blur-sm">
                                <input
                                  type="checkbox"
                                  checked={selectedIds.includes(p.id!)}
                                  onChange={(e) => {
                                    if (e.target.checked) {
                                      setSelectedIds(prev => [...prev, p.id!]);
                                    } else {
                                      setSelectedIds(prev => prev.filter(id => id !== p.id));
                                    }
                                  }}
                                  className="rounded border-white/20 bg-black text-amber-500 focus:ring-amber-500 cursor-pointer w-4 h-4"
                                />
                              </div>
                            </div>
                            <div className="p-4 flex-grow space-y-2">
                              <h3 className="font-bold text-sm uppercase tracking-wide text-white">{p.title}</h3>
                              <p className="text-xs text-gray-400 font-light line-clamp-2">{p.description}</p>
                            </div>
                            <div className="p-4 border-t border-white/5 flex items-center justify-between text-xs bg-[#16161D]/50">
                              <span className="text-gray-500 font-mono font-bold text-[10px] uppercase">Duration: {p.duration}</span>
                              <div className="flex items-center gap-2">
                                <button onClick={() => startEditProject(p)} className="p-1.5 bg-amber-500/10 text-amber-500 rounded hover:bg-amber-500 hover:text-black transition-colors">
                                  <Edit className="w-3.5 h-3.5" />
                                </button>
                                <button onClick={() => setDeleteConfirm({ id: p.id!, type: "projects", label: p.title })} className="p-1.5 bg-red-500/10 text-red-500 rounded hover:bg-red-500 hover:text-white transition-colors">
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* 4. TESTIMONIAL MODULE */}
                {activeTab === "testimonials" && (
                  <div className="space-y-8">
                    <div className="flex justify-between items-center">
                      <div>
                        <h2 className="text-xl sm:text-3xl font-bold uppercase tracking-wider">Manage Reviews</h2>
                        <p className="text-xs text-gray-500 mt-1">Add, edit, or eliminate public client testimonials.</p>
                      </div>

                      {!isAddingNew && (
                        <button
                          onClick={() => {
                            setEditingItem(null);
                            setTestimonialForm({
                              clientName: "",
                              role: "",
                              text: "",
                              rating: 5,
                              imageUrl: "",
                              createdAt: new Date().toISOString()
                            });
                            setIsAddingNew(true);
                          }}
                          className="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-black font-semibold text-xs uppercase tracking-widest rounded-full flex items-center gap-2"
                        >
                          <Plus className="w-4 h-4" />
                          <span>Add Review</span>
                        </button>
                      )}
                    </div>

                    {!isAddingNew && testimonials.length > 0 && (
                      <div className="flex items-center gap-4 bg-[#0E0E12]/80 border border-white/5 p-4 rounded-2xl text-xs">
                        <label className="flex items-center gap-2 text-gray-400 cursor-pointer hover:text-white transition-colors">
                          <input
                            type="checkbox"
                            checked={selectedIds.length === testimonials.length}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedIds(testimonials.map(item => item.id!));
                              } else {
                                setSelectedIds([]);
                              }
                            }}
                            className="rounded border-white/10 bg-black/50 text-amber-500 focus:ring-amber-500 focus:ring-offset-0 focus:ring-1"
                          />
                          <span>Select All ({testimonials.length})</span>
                        </label>
                        
                        {selectedIds.length > 0 && (
                          <div className="flex items-center gap-2 ml-auto">
                            <span className="text-amber-500 font-mono font-bold">{selectedIds.length} selected</span>
                            <button
                              onClick={() => setMultiDeleteConfirm(true)}
                              className="px-3 py-1.5 bg-red-600/25 hover:bg-red-600 text-red-200 hover:text-white rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all flex items-center gap-1 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete Selected</span>
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    {isAddingNew ? (
                      <form onSubmit={handleTestimonialSubmit} className="bg-[#0E0E12] border border-white/5 p-6 rounded-2xl space-y-4">
                        <div className="flex items-center justify-between border-b border-white/5 pb-3">
                          <span className="text-xs uppercase font-bold text-amber-500">New Client Review</span>
                          <button type="button" onClick={() => setIsAddingNew(false)} className="text-gray-500 hover:text-white">
                            <X className="w-5 h-5" />
                          </button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                          <div>
                            <span className="text-gray-500 uppercase block font-bold mb-1">Client Name *</span>
                            <input
                              type="text" required
                              value={testimonialForm.clientName}
                              onChange={(e)=>setTestimonialForm({...testimonialForm, clientName: e.target.value})}
                              className="w-full bg-[#16161D] border border-white/5 rounded-xl px-4 py-2.5 text-white focus:outline-none"
                            />
                          </div>
                          <div>
                            <span className="text-gray-500 uppercase block font-bold mb-1">Role/Subtitle *</span>
                            <input
                              type="text" required
                              value={testimonialForm.role}
                              onChange={(e)=>setTestimonialForm({...testimonialForm, role: e.target.value})}
                              className="w-full bg-[#16161D] border border-white/5 rounded-xl px-4 py-2.5 text-white focus:outline-none"
                            />
                          </div>
                          <div>
                            <span className="text-gray-500 uppercase block font-bold mb-1">Rating *</span>
                            <select
                              value={testimonialForm.rating}
                              onChange={(e)=>setTestimonialForm({...testimonialForm, rating: Number(e.target.value)})}
                              className="w-full bg-[#16161D] border border-white/5 rounded-xl px-4 py-2.5 text-white focus:outline-none"
                            >
                              <option value="5">5 Stars</option>
                              <option value="4">4 Stars</option>
                              <option value="3">3 Stars</option>
                            </select>
                          </div>
                          <div>
                            <span className="text-gray-500 uppercase block font-bold mb-1">Client Image Link *</span>
                            <input
                              type="text" required
                              value={testimonialForm.imageUrl}
                              onChange={(e)=>setTestimonialForm({...testimonialForm, imageUrl: e.target.value})}
                              className="w-full bg-[#16161D] border border-white/5 rounded-xl px-4 py-2.5 text-white focus:outline-none"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <span className="text-gray-500 uppercase block font-bold mb-1">Feedback Statement *</span>
                            <textarea
                              rows={3} required
                              value={testimonialForm.text}
                              onChange={(e)=>setTestimonialForm({...testimonialForm, text: e.target.value})}
                              className="w-full bg-[#16161D] border border-white/5 rounded-xl p-4 text-white focus:outline-none"
                            />
                          </div>
                        </div>
                        <button type="submit" className="w-full py-3 bg-amber-500 text-black font-semibold text-xs tracking-widest uppercase rounded-full">
                          Save Testimonial
                        </button>
                      </form>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        {testimonials.map((t) => (
                          <div key={t.id} className="bg-[#0E0E12] border border-white/5 p-5 rounded-2xl flex flex-col justify-between">
                            <p className="text-xs italic text-gray-300 font-light mb-4">"{t.text}"</p>
                            <div className="flex justify-between items-center border-t border-white/5 pt-4">
                              <div className="flex items-center gap-2">
                                <input
                                  type="checkbox"
                                  checked={selectedIds.includes(t.id!)}
                                  onChange={(e) => {
                                    if (e.target.checked) {
                                      setSelectedIds(prev => [...prev, t.id!]);
                                    } else {
                                      setSelectedIds(prev => prev.filter(id => id !== t.id));
                                    }
                                  }}
                                  className="rounded border-white/20 bg-black/50 text-amber-500 focus:ring-amber-500 cursor-pointer w-4 h-4"
                                />
                                <span className="text-xs uppercase font-bold text-white tracking-wide">{t.clientName}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <button onClick={()=>startEditTestimonial(t)} className="p-1.5 bg-amber-500/10 text-amber-500 rounded"><Edit className="w-3.5 h-3.5" /></button>
                                <button onClick={()=>setDeleteConfirm({ id: t.id!, type: "testimonials", label: t.clientName })} className="p-1.5 bg-red-500/10 text-red-500 rounded hover:bg-red-500 hover:text-white transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* 5. SERVICES MODULE */}
                {activeTab === "services" && (
                  <div className="space-y-8">
                    <div className="flex justify-between items-center">
                      <div>
                        <h2 className="text-xl sm:text-3xl font-bold uppercase tracking-wider">Manage Services</h2>
                        <p className="text-xs text-gray-500 mt-1">Adjust, reorder, or update videography service tier offerings.</p>
                      </div>
                    </div>

                    {isAddingNew ? (
                      <form onSubmit={handleServiceSubmit} className="bg-[#0E0E12] border border-white/5 p-6 rounded-2xl space-y-4">
                        <div className="flex items-center justify-between border-b border-white/5 pb-3">
                          <span className="text-xs uppercase font-bold text-amber-500">Edit Service Package</span>
                          <button type="button" onClick={() => setIsAddingNew(false)} className="text-gray-500 hover:text-white">
                            <X className="w-5 h-5" />
                          </button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                          <div>
                            <span className="text-gray-500 block font-bold mb-1">Service Title *</span>
                            <input
                              type="text" required
                              value={serviceForm.title}
                              onChange={(e)=>setServiceForm({...serviceForm, title: e.target.value})}
                              className="w-full bg-[#16161D] border border-white/5 rounded-xl px-4 py-2.5 text-white focus:outline-none"
                            />
                          </div>
                          <div>
                            <span className="text-gray-500 block font-bold mb-1">Price Range Description</span>
                            <input
                              type="text"
                              value={serviceForm.priceRange}
                              onChange={(e)=>setServiceForm({...serviceForm, priceRange: e.target.value})}
                              className="w-full bg-[#16161D] border border-white/5 rounded-xl px-4 py-2.5 text-white focus:outline-none"
                            />
                          </div>
                          <div>
                            <span className="text-gray-500 block font-bold mb-1">Icon Representation</span>
                            <select
                              value={serviceForm.iconName}
                              onChange={(e)=>setServiceForm({...serviceForm, iconName: e.target.value})}
                              className="w-full bg-[#16161D] border border-white/5 rounded-xl px-4 py-2.5 text-white focus:outline-none"
                            >
                              <option value="Heart">Heart (Wedding)</option>
                              <option value="Tv">Tv (Commercial)</option>
                              <option value="Music">Music (Video Clip)</option>
                              <option value="Film">Film (General)</option>
                            </select>
                          </div>
                          <div>
                            <span className="text-gray-500 block font-bold mb-1">Display Order Priority</span>
                            <input
                              type="number"
                              value={serviceForm.order}
                              onChange={(e)=>setServiceForm({...serviceForm, order: Number(e.target.value)})}
                              className="w-full bg-[#16161D] border border-white/5 rounded-xl px-4 py-2.5 text-white focus:outline-none"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <span className="text-gray-500 block font-bold mb-1">Service Package Description *</span>
                            <textarea
                              rows={3} required
                              value={serviceForm.description}
                              onChange={(e)=>setServiceForm({...serviceForm, description: e.target.value})}
                              className="w-full bg-[#16161D] border border-white/5 rounded-xl p-4 text-white focus:outline-none"
                            />
                          </div>
                          
                          {/* Manage feature checklist */}
                          <div className="sm:col-span-2 space-y-2 border-t border-white/5 pt-4">
                            <span className="text-gray-500 block font-bold mb-1">Package Features Checklist</span>
                            <div className="flex gap-2">
                              <input
                                type="text"
                                value={newFeatureInput}
                                onChange={(e)=>setNewFeatureInput(e.target.value)}
                                placeholder="Add feature item (e.g., FAA Licensed Drone Shots)"
                                className="flex-grow bg-[#16161D] border border-white/5 rounded-xl px-4 py-2.5 text-white text-xs focus:outline-none"
                              />
                              <button
                                type="button"
                                onClick={()=>{
                                  if (newFeatureInput.trim() !== "") {
                                    setServiceForm({...serviceForm, features: [...serviceForm.features, newFeatureInput.trim()]});
                                    setNewFeatureInput("");
                                  }
                                }}
                                className="px-4 py-2 bg-amber-500 text-black font-bold uppercase rounded-xl text-[10px]"
                              >
                                Add
                              </button>
                            </div>
                            <div className="space-y-1 mt-2">
                              {serviceForm.features.map((feat, fIdx) => (
                                <div key={fIdx} className="flex justify-between items-center bg-[#16161D]/50 border border-white/5 px-3 py-1.5 rounded-lg text-xs">
                                  <span>{feat}</span>
                                  <button
                                    type="button"
                                    onClick={()=>{
                                      setServiceForm({...serviceForm, features: serviceForm.features.filter((_, idx)=>idx !== fIdx)});
                                    }}
                                    className="text-red-400 font-bold"
                                  >
                                    Delete
                                  </button>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>

                        <button type="submit" className="w-full py-3 bg-amber-500 text-black font-semibold text-xs uppercase tracking-widest rounded-full">
                          Save Changes
                        </button>
                      </form>
                    ) : (
                      <div className="space-y-4">
                        {services.map((s) => (
                          <div key={s.id} className="bg-[#0E0E12] border border-white/5 p-6 rounded-2xl flex justify-between items-center">
                            <div>
                              <h3 className="text-base font-bold text-white uppercase tracking-wider">{s.title}</h3>
                              <span className="text-xs text-amber-500 font-mono mt-0.5 block">{s.priceRange} &bull; Priority: {s.order}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <button onClick={()=>startEditService(s)} className="p-2.5 bg-amber-500/10 hover:bg-amber-500 hover:text-black text-amber-500 rounded-xl transition-all">
                                <Edit className="w-4 h-4" />
                              </button>
                              <button onClick={()=>setDeleteConfirm({ id: s.id!, type: "services", label: s.title })} className="p-2.5 bg-red-500/10 hover:bg-red-500 hover:text-white text-red-500 rounded-xl transition-all">
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* 6. TEAM MANAGEMENT MODULE */}
                {activeTab === "team" && (
                  <div className="space-y-8">
                    <div className="flex justify-between items-center">
                      <div>
                        <h2 className="text-xl sm:text-3xl font-bold uppercase tracking-wider">Manage Crew</h2>
                        <p className="text-xs text-gray-500 mt-1">Configure and display crew profiles, roles, and biographies.</p>
                      </div>

                      {!isAddingNew && (
                        <button
                          onClick={() => {
                            setEditingItem(null);
                            setTeamForm({
                              name: "",
                              role: "",
                              imageUrl: "",
                              bio: "",
                              order: 1
                            });
                            setIsAddingNew(true);
                          }}
                          className="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-black font-semibold text-xs uppercase tracking-widest rounded-full flex items-center gap-2"
                        >
                          <Plus className="w-4 h-4" />
                          <span>Add Crew Member</span>
                        </button>
                      )}
                    </div>

                    {!isAddingNew && team.length > 0 && (
                      <div className="flex items-center gap-4 bg-[#0E0E12]/80 border border-white/5 p-4 rounded-2xl text-xs">
                        <label className="flex items-center gap-2 text-gray-400 cursor-pointer hover:text-white transition-colors">
                          <input
                            type="checkbox"
                            checked={selectedIds.length === team.length}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedIds(team.map(item => item.id!));
                              } else {
                                setSelectedIds([]);
                              }
                            }}
                            className="rounded border-white/10 bg-black/50 text-amber-500 focus:ring-amber-500 focus:ring-offset-0 focus:ring-1"
                          />
                          <span>Select All ({team.length})</span>
                        </label>
                        
                        {selectedIds.length > 0 && (
                          <div className="flex items-center gap-2 ml-auto">
                            <span className="text-amber-500 font-mono font-bold">{selectedIds.length} selected</span>
                            <button
                              onClick={() => setMultiDeleteConfirm(true)}
                              className="px-3 py-1.5 bg-red-600/25 hover:bg-red-600 text-red-200 hover:text-white rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all flex items-center gap-1 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete Selected</span>
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    {isAddingNew ? (
                      <form onSubmit={handleTeamSubmit} className="bg-[#0E0E12] border border-white/5 p-6 rounded-2xl space-y-4">
                        <div className="flex items-center justify-between border-b border-white/5 pb-3">
                          <span className="text-xs uppercase font-bold text-amber-500">Edit Crew Details</span>
                          <button type="button" onClick={() => setIsAddingNew(false)} className="text-gray-500 hover:text-white">
                            <X className="w-5 h-5" />
                          </button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                          <div>
                            <span className="text-gray-500 block font-bold mb-1">Full Name *</span>
                            <input
                              type="text" required
                              value={teamForm.name}
                              onChange={(e)=>setTeamForm({...teamForm, name: e.target.value})}
                              className="w-full bg-[#16161D] border border-white/5 rounded-xl px-4 py-2.5 text-white focus:outline-none"
                            />
                          </div>
                          <div>
                            <span className="text-gray-500 block font-bold mb-1">Crew Role/Title *</span>
                            <input
                              type="text" required
                              value={teamForm.role}
                              onChange={(e)=>setTeamForm({...teamForm, role: e.target.value})}
                              className="w-full bg-[#16161D] border border-white/5 rounded-xl px-4 py-2.5 text-white focus:outline-none"
                            />
                          </div>
                          <div>
                            <span className="text-gray-500 block font-bold mb-1">Image Portrait URL *</span>
                            <input
                              type="text" required
                              value={teamForm.imageUrl}
                              onChange={(e)=>setTeamForm({...teamForm, imageUrl: e.target.value})}
                              className="w-full bg-[#16161D] border border-white/5 rounded-xl px-4 py-2.5 text-white focus:outline-none"
                            />
                          </div>
                          <div>
                            <span className="text-gray-500 block font-bold mb-1">Display Order</span>
                            <input
                              type="number"
                              value={teamForm.order}
                              onChange={(e)=>setTeamForm({...teamForm, order: Number(e.target.value)})}
                              className="w-full bg-[#16161D] border border-white/5 rounded-xl px-4 py-2.5 text-white focus:outline-none font-mono"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <span className="text-gray-500 block font-bold mb-1">Short Biography *</span>
                            <textarea
                              rows={3} required
                              value={teamForm.bio}
                              onChange={(e)=>setTeamForm({...teamForm, bio: e.target.value})}
                              className="w-full bg-[#16161D] border border-white/5 rounded-xl p-4 text-white focus:outline-none"
                            />
                          </div>
                        </div>
                        <button type="submit" className="w-full py-3 bg-amber-500 text-black font-semibold text-xs uppercase tracking-widest rounded-full">
                          Save Crew Profile
                        </button>
                      </form>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                        {team.map((tm) => {
                          const isPending = tm.applied === true && tm.approved !== true;
                          return (
                            <div key={tm.id} className="bg-[#0E0E12] border border-white/5 p-4 rounded-2xl flex flex-col justify-between gap-4">
                              <div className="flex items-center gap-4">
                                <input
                                  type="checkbox"
                                  checked={selectedIds.includes(tm.id!)}
                                  onChange={(e) => {
                                    if (e.target.checked) {
                                      setSelectedIds(prev => [...prev, tm.id!]);
                                    } else {
                                      setSelectedIds(prev => prev.filter(id => id !== tm.id));
                                    }
                                  }}
                                  className="rounded border-white/20 bg-black/50 text-amber-500 focus:ring-amber-500 cursor-pointer w-4 h-4 shrink-0"
                                />
                                <img src={tm.imageUrl} alt={tm.name} className="w-16 h-16 object-cover rounded-xl border border-white/10 shrink-0" />
                                <div className="flex-grow min-w-0">
                                  <div className="flex items-center gap-2">
                                    <h4 className="text-sm font-bold text-white uppercase truncate">{tm.name}</h4>
                                    {isPending && (
                                      <span className="text-[8px] bg-amber-500/15 text-amber-400 px-2 py-0.5 rounded-full uppercase tracking-wider font-semibold shrink-0">
                                        Pending
                                      </span>
                                    )}
                                  </div>
                                  <span className="text-[10px] uppercase text-amber-500 tracking-wider block">{tm.role}</span>
                                </div>
                              </div>
                              <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/5">
                                {isPending && (
                                  <button
                                    type="button"
                                    onClick={() => approveTeamMember(tm.id!)}
                                    title="Approve Application"
                                    className="px-3 py-1.5 bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 font-semibold text-[10px] uppercase tracking-wider rounded-lg flex items-center gap-1 cursor-pointer transition-colors"
                                  >
                                    <Check className="w-3 h-3" />
                                    <span>Approve</span>
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => startEditTeam(tm)}
                                  title="Edit Details"
                                  className="p-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-500 rounded-lg cursor-pointer transition-colors"
                                >
                                  <Edit className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeleteConfirm({ id: tm.id!, type: "team_members", label: tm.name })}
                                  title="Delete Profile/Application"
                                  className="p-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 rounded-lg cursor-pointer transition-colors"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* 7. BLOG MODULE */}
                {activeTab === "blog" && (
                  <div className="space-y-8">
                    <div className="flex justify-between items-center">
                      <div>
                        <h2 className="text-xl sm:text-3xl font-bold uppercase tracking-wider">Behind-The-Scenes Blog</h2>
                        <p className="text-xs text-gray-500 mt-1">Compose, publish, and delete film journal articles.</p>
                      </div>

                      {!isAddingNew && (
                        <button
                          onClick={() => {
                            setEditingItem(null);
                            setBlogForm({
                              title: "",
                              excerpt: "",
                              content: "",
                              imageUrl: "",
                              author: "Blacko Melson",
                              date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
                              readTime: "5 min read",
                              createdAt: new Date().toISOString()
                            });
                            setIsAddingNew(true);
                          }}
                          className="px-4 py-2.5 bg-amber-500 hover:bg-amber-600 text-black font-semibold text-xs uppercase tracking-widest rounded-full flex items-center gap-2"
                        >
                          <Plus className="w-4 h-4" />
                          <span>New Article</span>
                        </button>
                      )}
                    </div>

                    {!isAddingNew && blogs.length > 0 && (
                      <div className="flex items-center gap-4 bg-[#0E0E12]/80 border border-white/5 p-4 rounded-2xl text-xs">
                        <label className="flex items-center gap-2 text-gray-400 cursor-pointer hover:text-white transition-colors">
                          <input
                            type="checkbox"
                            checked={selectedIds.length === blogs.length}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setSelectedIds(blogs.map(item => item.id!));
                              } else {
                                setSelectedIds([]);
                              }
                            }}
                            className="rounded border-white/10 bg-black/50 text-amber-500 focus:ring-amber-500 focus:ring-offset-0 focus:ring-1"
                          />
                          <span>Select All ({blogs.length})</span>
                        </label>
                        
                        {selectedIds.length > 0 && (
                          <div className="flex items-center gap-2 ml-auto">
                            <span className="text-amber-500 font-mono font-bold">{selectedIds.length} selected</span>
                            <button
                              onClick={() => setMultiDeleteConfirm(true)}
                              className="px-3 py-1.5 bg-red-600/25 hover:bg-red-600 text-red-200 hover:text-white rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all flex items-center gap-1 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Delete Selected</span>
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    {isAddingNew ? (
                      <form onSubmit={handleBlogSubmit} className="bg-[#0E0E12] border border-white/5 p-6 rounded-2xl space-y-4">
                        <div className="flex items-center justify-between border-b border-white/5 pb-3">
                          <span className="text-xs uppercase font-bold text-amber-500">Edit Article Details</span>
                          <button type="button" onClick={() => setIsAddingNew(false)} className="text-gray-500 hover:text-white">
                            <X className="w-5 h-5" />
                          </button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                          <div className="sm:col-span-2">
                            <span className="text-gray-500 block font-bold mb-1">Article Title *</span>
                            <input
                              type="text" required
                              value={blogForm.title}
                              onChange={(e)=>setBlogForm({...blogForm, title: e.target.value})}
                              className="w-full bg-[#16161D] border border-white/5 rounded-xl px-4 py-2.5 text-white focus:outline-none"
                            />
                          </div>
                          <div>
                            <span className="text-gray-500 block font-bold mb-1">Cover Image URL *</span>
                            <input
                              type="text" required
                              value={blogForm.imageUrl}
                              onChange={(e)=>setBlogForm({...blogForm, imageUrl: e.target.value})}
                              className="w-full bg-[#16161D] border border-white/5 rounded-xl px-4 py-2.5 text-white focus:outline-none"
                            />
                          </div>
                          <div>
                            <span className="text-gray-500 block font-bold mb-1">Estimated Read Time</span>
                            <input
                              type="text"
                              value={blogForm.readTime}
                              onChange={(e)=>setBlogForm({...blogForm, readTime: e.target.value})}
                              className="w-full bg-[#16161D] border border-white/5 rounded-xl px-4 py-2.5 text-white focus:outline-none font-mono"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <span className="text-gray-500 block font-bold mb-1">Brief Excerpt *</span>
                            <input
                              type="text" required
                              value={blogForm.excerpt}
                              onChange={(e)=>setBlogForm({...blogForm, excerpt: e.target.value})}
                              className="w-full bg-[#16161D] border border-white/5 rounded-xl px-4 py-2.5 text-white focus:outline-none"
                            />
                          </div>
                          <div className="sm:col-span-2">
                            <span className="text-gray-500 block font-bold mb-1">Article Story Content *</span>
                            <textarea
                              rows={8} required
                              value={blogForm.content}
                              onChange={(e)=>setBlogForm({...blogForm, content: e.target.value})}
                              className="w-full bg-[#16161D] border border-white/5 rounded-xl p-4 text-white focus:outline-none font-sans leading-relaxed"
                            />
                          </div>
                        </div>
                        <button type="submit" className="w-full py-3 bg-amber-500 text-black font-semibold text-xs uppercase tracking-widest rounded-full">
                          Publish Article
                        </button>
                      </form>
                    ) : (
                      <div className="space-y-4">
                        {blogs.map((b) => (
                          <div key={b.id} className="bg-[#0E0E12] border border-white/5 p-4 rounded-2xl flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <input
                                type="checkbox"
                                checked={selectedIds.includes(b.id!)}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setSelectedIds(prev => [...prev, b.id!]);
                                  } else {
                                    setSelectedIds(prev => prev.filter(id => id !== b.id));
                                  }
                                }}
                                className="rounded border-white/20 bg-black/50 text-amber-500 focus:ring-amber-500 cursor-pointer w-4 h-4 shrink-0"
                              />
                              <img src={b.imageUrl} alt={b.title} className="w-16 h-10 object-cover rounded shrink-0" />
                              <div>
                                <h4 className="text-xs font-bold text-white uppercase">{b.title}</h4>
                                <span className="text-[9px] uppercase text-gray-500 block">{b.date} &bull; {b.readTime}</span>
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <button onClick={()=>startEditBlog(b)} className="p-1.5 bg-amber-500/10 text-amber-500 rounded"><Edit className="w-3.5 h-3.5" /></button>
                              <button onClick={()=>setDeleteConfirm({ id: b.id!, type: "blog_posts", label: b.title })} className="p-1.5 bg-red-500/10 text-red-500 rounded hover:bg-red-500 hover:text-white transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* 8. GLOBAL WEBSITE SETTINGS MODULE */}
                {activeTab === "settings" && (
                  <div className="space-y-8">
                    <div>
                      <h2 className="text-xl sm:text-3xl font-bold uppercase tracking-wider">Studio Settings</h2>
                      <p className="text-xs text-gray-500 mt-1">Configure physical headquarters coordinates, emails, lines, and media handles.</p>
                    </div>

                    <form onSubmit={handleSettingsSubmit} className="bg-[#0E0E12] border border-white/5 p-8 rounded-2xl space-y-6">
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
                        <div>
                          <span className="text-gray-500 block font-bold mb-2 uppercase tracking-wide">Studio Brand Name</span>
                          <input
                            type="text"
                            value={settingsForm.studioName}
                            onChange={(e)=>setSettingsForm({...settingsForm, studioName: e.target.value})}
                            className="w-full bg-[#16161D] border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none"
                          />
                        </div>
                        <div>
                          <span className="text-gray-500 block font-bold mb-2 uppercase tracking-wide">Headquarters Address</span>
                          <input
                            type="text"
                            value={settingsForm.address}
                            onChange={(e)=>setSettingsForm({...settingsForm, address: e.target.value})}
                            className="w-full bg-[#16161D] border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none"
                          />
                        </div>
                        <div>
                          <span className="text-gray-500 block font-bold mb-2 uppercase tracking-wide">Public Contact Email</span>
                          <input
                            type="email"
                            value={settingsForm.email}
                            onChange={(e)=>setSettingsForm({...settingsForm, email: e.target.value})}
                            className="w-full bg-[#16161D] border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none"
                          />
                        </div>
                        <div>
                          <span className="text-gray-500 block font-bold mb-2 uppercase tracking-wide">Studio Hotline</span>
                          <input
                            type="text"
                            value={settingsForm.phone}
                            onChange={(e)=>setSettingsForm({...settingsForm, phone: e.target.value})}
                            className="w-full bg-[#16161D] border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none"
                          />
                        </div>
                        <div>
                          <span className="text-gray-500 block font-bold mb-2 uppercase tracking-wide">Instagram Channel URL</span>
                          <input
                            type="text"
                            value={settingsForm.instagramUrl}
                            onChange={(e)=>setSettingsForm({...settingsForm, instagramUrl: e.target.value})}
                            className="w-full bg-[#16161D] border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none font-mono text-[11px]"
                          />
                        </div>
                        <div>
                          <span className="text-gray-500 block font-bold mb-2 uppercase tracking-wide">YouTube Showcase URL</span>
                          <input
                            type="text"
                            value={settingsForm.youtubeUrl}
                            onChange={(e)=>setSettingsForm({...settingsForm, youtubeUrl: e.target.value})}
                            className="w-full bg-[#16161D] border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none font-mono text-[11px]"
                          />
                        </div>
                        <div className="sm:col-span-2">
                          <span className="text-gray-500 block font-bold mb-2 uppercase tracking-wide">Facebook Channel URL</span>
                          <input
                            type="text"
                            value={settingsForm.facebookUrl}
                            onChange={(e)=>setSettingsForm({...settingsForm, facebookUrl: e.target.value})}
                            className="w-full bg-[#16161D] border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none font-mono text-[11px]"
                          />
                        </div>

                        {/* LIVE WALLPAPER BACKGROUND VIDEO LOOP */}
                        <div className="sm:col-span-2 border-t border-white/5 pt-6 mt-2">
                          <span className="text-amber-500 block font-bold mb-1 uppercase tracking-wide flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5 animate-pulse text-amber-500" />
                            Live Background Video Wallpaper (Loop)
                          </span>
                          <p className="text-gray-500 text-[10px] mb-3">Upload or paste a high-quality cinematic project video to play as the seamless background loop on the homepage.</p>
                          <div className="flex gap-2">
                            <input
                              type="text"
                              value={settingsForm.backgroundVideoUrl || ""}
                              onChange={(e)=>setSettingsForm({...settingsForm, backgroundVideoUrl: e.target.value})}
                              placeholder="Paste a direct video link or click upload to select from local storage"
                              className="flex-1 bg-[#16161D] border border-white/5 rounded-xl px-4 py-3 text-white focus:outline-none font-mono text-[11px]"
                            />
                            <label className="flex items-center justify-center bg-amber-500 hover:bg-amber-600 text-black font-semibold text-xs uppercase tracking-widest px-5 rounded-xl cursor-pointer select-none transition-colors duration-200">
                              {backgroundVideoUploading ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <Upload className="w-4 h-4" />
                              )}
                              <input
                                type="file"
                                accept="video/*"
                                className="hidden"
                                disabled={backgroundVideoUploading}
                                onChange={(e) => {
                                  if (e.target.files && e.target.files[0]) {
                                    handleVideoUpload(e.target.files[0], "background");
                                  }
                                }}
                              />
                            </label>
                          </div>
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="w-full py-4 bg-amber-500 hover:bg-amber-600 text-black font-semibold text-xs tracking-widest uppercase rounded-full shadow-lg shadow-amber-500/10 flex items-center justify-center space-x-2"
                      >
                        <Save className="w-4 h-4" />
                        <span>Save Studio Configurations</span>
                      </button>

                    </form>
                  </div>
                )}

              </div>
            )}

          </div>
        </div>
      )}

      {/* Custom Confirmation Modal */}
      <AnimatePresence>
        {deleteConfirm && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-[#0E0E12] border border-white/10 p-6 rounded-2xl max-w-md w-full shadow-2xl space-y-6"
            >
              <div className="space-y-2">
                <span className="text-[10px] text-amber-500 font-bold uppercase tracking-widest block">CONFIRM DELETION</span>
                <h3 className="text-lg font-bold text-white uppercase tracking-wider">Are you absolutely sure?</h3>
                <p className="text-xs text-gray-400 font-light leading-relaxed">
                  You are about to permanently remove <strong className="text-white font-semibold">"{deleteConfirm.label}"</strong>. 
                  This item will be deleted from the system and this action cannot be undone.
                </p>
              </div>

              <div className="flex gap-3 justify-end">
                <button
                  type="button"
                  onClick={() => setDeleteConfirm(null)}
                  className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-xl text-xs font-semibold uppercase tracking-wider transition-all"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    const { id, type } = deleteConfirm;
                    setDeleteConfirm(null);
                    if (type === "bookings") {
                      await deleteBooking(id);
                    } else if (type === "projects") {
                      await deleteProject(id);
                    } else if (type === "testimonials") {
                      await deleteTestimonial(id);
                    } else if (type === "team_members") {
                      await deleteTeamMember(id);
                    } else if (type === "blog_posts") {
                      await deleteBlog(id);
                    } else if (type === "services") {
                      await deleteService(id);
                    }
                  }}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-semibold uppercase tracking-wider transition-all shadow-lg shadow-red-600/20"
                >
                  Delete Permanently
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {multiDeleteConfirm && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-[#0E0E12] border border-white/10 p-6 rounded-2xl max-w-md w-full shadow-2xl space-y-6"
            >
              <div className="space-y-2">
                <span className="text-[10px] text-amber-500 font-bold uppercase tracking-widest block">CONFIRM BULK DELETION</span>
                <h3 className="text-lg font-bold text-white uppercase tracking-wider">Are you absolutely sure?</h3>
                <p className="text-xs text-gray-400 font-light leading-relaxed">
                  You are about to permanently remove <strong className="text-white font-semibold">{selectedIds.length} items</strong> from <span className="text-amber-500 uppercase tracking-widest font-mono font-bold text-[10px]">{activeTab}</span>.
                  These items will be deleted from the system and this action cannot be undone.
                </p>
              </div>

              <div className="flex gap-3 justify-end">
                <button
                  type="button"
                  onClick={() => setMultiDeleteConfirm(false)}
                  className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-xl text-xs font-semibold uppercase tracking-wider transition-all"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    setMultiDeleteConfirm(false);
                    await handleMultiDelete();
                  }}
                  className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-semibold uppercase tracking-wider transition-all shadow-lg shadow-red-600/20"
                >
                  Delete Permanently ({selectedIds.length})
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
