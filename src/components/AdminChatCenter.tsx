import React, { useState, useEffect, useRef } from "react";
import { 
  collection, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  setDoc, 
  query, 
  orderBy, 
  getDocs 
} from "firebase/firestore";
import { db } from "../lib/firebase";
import { Admin, AdminRequest, AdminMessage, AdminIdea } from "../types";
import { 
  MessageSquare, 
  Send, 
  Brain, 
  Sparkles, 
  Trash2, 
  Check, 
  X, 
  UserPlus, 
  ShieldCheck, 
  Lightbulb, 
  ThumbsUp, 
  Plus, 
  Loader2, 
  Shield,
  Clock,
  UserCheck
} from "lucide-react";

interface AdminChatCenterProps {
  currentAdminEmail: string;
  currentAdminName: string;
  isOverallAdmin: boolean;
}

export default function AdminChatCenter({ 
  currentAdminEmail, 
  currentAdminName, 
  isOverallAdmin 
}: AdminChatCenterProps) {
  // Navigation tabs inside Chat Center
  const [activeSubTab, setActiveSubTab] = useState<"chat" | "ideas" | "members">("chat");

  // Real-time Firestore states
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [requests, setRequests] = useState<AdminRequest[]>([]);
  const [messages, setMessages] = useState<AdminMessage[]>([]);
  const [ideas, setIdeas] = useState<AdminIdea[]>([]);

  // Input fields
  const [chatInput, setChatInput] = useState("");
  const [ideaTitle, setIdeaTitle] = useState("");
  const [ideaContent, setIdeaContent] = useState("");
  
  // Custom manual admin registration (for super admin)
  const [newAdminEmail, setNewAdminEmail] = useState("");
  const [newAdminName, setNewAdminName] = useState("");

  // Loading & status states
  const [aiGenerating, setAiGenerating] = useState(false);
  const [submittingIdea, setSubmittingIdea] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [notification, setNotification] = useState("");

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Toast helper
  const showLocalNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(""), 4000);
  };

  // 1. Seed default admins if empty and listen to collections
  useEffect(() => {
    // Seed initial admins if they do not exist
    const seedAdmins = async () => {
      const snap = await getDocs(collection(db, "admins"));
      if (snap.empty) {
        const defaults: Admin[] = [
          {
            email: "shaffieswabstar@gmail.com",
            name: "Shaffie Swabstar",
            role: "Super Admin",
            isOverallAdmin: true,
            joinedAt: new Date().toISOString()
          },
          {
            email: "admin@bmsstudios.com",
            name: "BMS Producer",
            role: "Admin",
            isOverallAdmin: false,
            joinedAt: new Date().toISOString()
          },
          {
            email: "creative@bmsstudios.com",
            name: "Creative Lead",
            role: "Admin",
            isOverallAdmin: false,
            joinedAt: new Date().toISOString()
          }
        ];
        for (const item of defaults) {
          await setDoc(doc(db, "admins", item.email), item);
        }
      }
    };
    seedAdmins();

    // Listen to approved admins
    const unsubAdmins = onSnapshot(collection(db, "admins"), (snap) => {
      const list = snap.docs.map(d => ({ id: d.id, ...d.data() })) as Admin[];
      setAdmins(list);
    });

    // Listen to admin privilege requests
    const unsubRequests = onSnapshot(
      query(collection(db, "admin_requests"), orderBy("requestedAt", "desc")), 
      (snap) => {
        const list = snap.docs.map(d => ({ id: d.id, ...d.data() })) as AdminRequest[];
        setRequests(list);
      }
    );

    // Listen to chat messages
    const unsubMessages = onSnapshot(
      query(collection(db, "admin_messages"), orderBy("createdAt", "asc")), 
      (snap) => {
        const list = snap.docs.map(d => ({ id: d.id, ...d.data() })) as AdminMessage[];
        setMessages(list);
      }
    );

    // Listen to ideas board
    const unsubIdeas = onSnapshot(
      query(collection(db, "admin_ideas"), orderBy("createdAt", "desc")), 
      (snap) => {
        const list = snap.docs.map(d => ({ id: d.id, ...d.data() })) as AdminIdea[];
        setIdeas(list);
      }
    );

    return () => {
      unsubAdmins();
      unsubRequests();
      unsubMessages();
      unsubIdeas();
    };
  }, []);

  // CHAT ACTIONS
  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!chatInput.trim()) return;

    try {
      const newMessage: Omit<AdminMessage, 'id'> = {
        senderEmail: currentAdminEmail,
        senderName: currentAdminName,
        content: chatInput.trim(),
        createdAt: new Date().toISOString()
      };
      setChatInput("");
      await addDoc(collection(db, "admin_messages"), newMessage);
    } catch (err) {
      console.error(err);
      showLocalNotification("Error transmitting message.");
    }
  };

  // BSM Studio AI Co-pilot Trigger
  const handleAskBSMStudioAI = async () => {
    // Determine the discussion theme based on input, fallback to last few messages
    const queryPrompt = chatInput.trim() || "Analyze our latest chat log and suggest a compromise or next production step.";
    setAiGenerating(true);
    setChatInput("");

    try {
      // Build message context
      const contextMessages = messages.slice(-10).map(m => ({
        senderName: m.senderName,
        content: m.content
      }));

      const res = await fetch("/api/gemini/suggest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: contextMessages,
          prompt: queryPrompt
        })
      });

      const data = await res.json();
      if (data.success && data.text) {
        // Post the AI response as a special message
        const aiMessage: Omit<AdminMessage, 'id'> = {
          senderEmail: "ai@bmsstudios.com",
          senderName: "BSM Studio AI",
          content: data.text,
          createdAt: new Date().toISOString(),
          isAiSuggestion: true
        };
        await addDoc(collection(db, "admin_messages"), aiMessage);
        showLocalNotification("BSM Studio AI has posted a suggestion.");
      } else {
        showLocalNotification("Could not load AI feedback.");
      }
    } catch (err) {
      console.error(err);
      showLocalNotification("Communication error with BSM AI Gateway.");
    } finally {
      setAiGenerating(false);
    }
  };

  // IDEAS & THOUGHTS ACTIONS
  const handleAddIdea = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ideaTitle.trim() || !ideaContent.trim()) return;

    setSubmittingIdea(true);
    try {
      const newIdea: Omit<AdminIdea, 'id'> = {
        title: ideaTitle.trim(),
        content: ideaContent.trim(),
        creatorEmail: currentAdminEmail,
        creatorName: currentAdminName,
        createdAt: new Date().toISOString(),
        likes: []
      };
      setIdeaTitle("");
      setIdeaContent("");
      await addDoc(collection(db, "admin_ideas"), newIdea);
      showLocalNotification("Idea successfully dispatched to the creative board.");
    } catch (err) {
      console.error(err);
      showLocalNotification("Failed to post idea.");
    } finally {
      setSubmittingIdea(false);
    }
  };

  // AI-Enhance Idea Trigger
  const handleAiEnhanceIdea = async (ideaId: string, ideaTitle: string, currentContent: string) => {
    setActionLoading(ideaId);
    try {
      const systemPrompt = `Enhance this rough cinematic idea into a highly structured, premium commercial treatmemt, shot-list overview, or creative brief. Make it sound extremely high-end and cinematic.`;
      
      const res = await fetch("/api/gemini/suggest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: `Theme: ${ideaTitle}\nRaw Description: ${currentContent}\n\n${systemPrompt}`
        })
      });

      const data = await res.json();
      if (data.success && data.text) {
        // Update the idea with enhanced content
        const docRef = doc(db, "admin_ideas", ideaId);
        await updateDoc(docRef, {
          content: `${currentContent}\n\n=== ✨ BSM STUDIO AI ENHANCEMENT ===\n${data.text}`
        });
        showLocalNotification("Idea enhanced with BSM Studio AI Treatment.");
      } else {
        showLocalNotification("Failed to enhance idea.");
      }
    } catch (err) {
      console.error(err);
      showLocalNotification("AI enhance gateway unavailable.");
    } finally {
      setActionLoading(null);
    }
  };

  const handleDeleteIdea = async (ideaId: string) => {
    if (!window.confirm("Permanently archive this cinematic idea?")) return;
    try {
      await deleteDoc(doc(db, "admin_ideas", ideaId));
      showLocalNotification("Idea removed from the active board.");
    } catch (err) {
      console.error(err);
    }
  };

  const handleLikeIdea = async (idea: AdminIdea) => {
    const likes = idea.likes || [];
    const updatedLikes = likes.includes(currentAdminEmail)
      ? likes.filter(e => e !== currentAdminEmail)
      : [...likes, currentAdminEmail];
    
    try {
      const docRef = doc(db, "admin_ideas", idea.id!);
      await updateDoc(docRef, { likes: updatedLikes });
    } catch (err) {
      console.error(err);
    }
  };

  // PRIVILEGE REQUESTS & MEMBERSHIP ACTIONS
  const handleApproveRequest = async (request: AdminRequest) => {
    setActionLoading(request.id!);
    try {
      // 1. Add email as Admin in Firestore
      await setDoc(doc(db, "admins", request.email), {
        email: request.email,
        name: request.name,
        role: "Admin",
        isOverallAdmin: false,
        joinedAt: new Date().toISOString()
      });

      // 2. Mark request as approved
      const reqRef = doc(db, "admin_requests", request.id!);
      await updateDoc(reqRef, {
        status: "approved",
        reviewedBy: currentAdminEmail,
        reviewedAt: new Date().toISOString()
      });

      showLocalNotification(`Admin privileges successfully assigned to ${request.name}.`);
    } catch (err) {
      console.error(err);
      showLocalNotification("Failed to approve access request.");
    } finally {
      setActionLoading(null);
    }
  };

  const handleRejectRequest = async (request: AdminRequest) => {
    setActionLoading(request.id!);
    try {
      const reqRef = doc(db, "admin_requests", request.id!);
      await updateDoc(reqRef, {
        status: "rejected",
        reviewedBy: currentAdminEmail,
        reviewedAt: new Date().toISOString()
      });
      showLocalNotification("Access request denied.");
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(null);
    }
  };

  // Direct Privilege Grant (Super Admin only)
  const handleDirectAssignAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminEmail.trim() || !newAdminName.trim()) return;

    setActionLoading("direct_assign");
    try {
      await setDoc(doc(db, "admins", newAdminEmail.trim()), {
        email: newAdminEmail.trim(),
        name: newAdminName.trim(),
        role: "Admin",
        isOverallAdmin: false,
        joinedAt: new Date().toISOString()
      });

      showLocalNotification(`Directly assigned admin role to ${newAdminName}.`);
      setNewAdminEmail("");
      setNewAdminName("");
    } catch (err) {
      console.error(err);
      showLocalNotification("Error assigning role directly.");
    } finally {
      setActionLoading(null);
    }
  };

  // Direct Privilege Revocation (Super Admin only)
  const handleRevokeAdmin = async (adminEmail: string) => {
    if (adminEmail === currentAdminEmail) {
      alert("You cannot revoke your own overall super admin privileges.");
      return;
    }
    if (!window.confirm(`Revoke all admin privileges and deny console access for ${adminEmail}?`)) return;

    setActionLoading(`revoke_${adminEmail}`);
    try {
      await deleteDoc(doc(db, "admins", adminEmail));
      showLocalNotification(`Successfully revoked admin privileges from ${adminEmail}.`);
    } catch (err) {
      console.error(err);
      showLocalNotification("Failed to revoke privileges.");
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="bg-[#0A0A0C] border border-white/5 rounded-2xl flex flex-col h-[70vh] min-h-[500px] overflow-hidden">
      
      {/* Toast Alert */}
      {notification && (
        <div className="bg-amber-500/10 text-amber-400 border border-amber-500/15 p-3 text-center text-xs tracking-wide uppercase font-bold animate-pulse shrink-0">
          {notification}
        </div>
      )}

      {/* Admin Workspace Header Tab Selectors */}
      <div className="bg-[#0E0E12] border-b border-white/5 px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4 shrink-0">
        <div>
          <span className="text-[11px] font-bold text-amber-500 tracking-[0.25em] uppercase block">B.M.S Workspace Hub</span>
          <span className="text-[10px] text-gray-500 font-mono">Active Admin: <strong className="text-gray-300">{currentAdminName}</strong> ({isOverallAdmin ? "Overall Admin" : "Standard Admin"})</span>
        </div>

        <div className="flex bg-black/40 p-1 rounded-xl border border-white/5">
          {[
            { id: "chat", label: "Admin Lounge", icon: MessageSquare },
            { id: "ideas", label: "Ideas Board", icon: Lightbulb },
            { id: "members", label: "Access & Requests", icon: ShieldCheck }
          ].map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveSubTab(tab.id as any)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-[11px] uppercase tracking-wider font-extrabold transition-all cursor-pointer select-none ${
                  activeSubTab === tab.id 
                    ? "bg-amber-500 text-black shadow" 
                    : "text-gray-400 hover:text-white"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span className="hidden xs:inline">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Workspace Inner Contents */}
      <div className="flex-grow overflow-y-auto p-5">
        
        {/* TAB 1: ADMIN LOUNGE (CHAT) */}
        {activeSubTab === "chat" && (
          <div className="flex flex-col h-full justify-between gap-4">
            {/* Messages Log area */}
            <div className="flex-grow overflow-y-auto space-y-3.5 pr-2 max-h-[45vh] bg-black/20 p-4 rounded-xl border border-white/5">
              {messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center text-gray-600 py-12">
                  <MessageSquare className="w-8 h-8 mb-2 opacity-30" />
                  <p className="text-xs font-light uppercase tracking-widest">No conversation logs yet.</p>
                  <p className="text-[10px] text-gray-500 mt-1 max-w-xs">Start typing below to communicate with all approved agency administrators.</p>
                </div>
              ) : (
                messages.map((m) => {
                  const isSelf = m.senderEmail === currentAdminEmail;
                  const isAi = m.isAiSuggestion;
                  
                  return (
                    <div 
                      key={m.id} 
                      className={`flex flex-col ${
                        isAi 
                          ? "w-full border border-amber-500/10 bg-amber-500/5 p-4 rounded-xl" 
                          : isSelf 
                            ? "items-end" 
                            : "items-start"
                      }`}
                    >
                      {/* Message header info */}
                      <div className="flex items-center space-x-2 mb-1 text-[10px]">
                        <span className={`font-semibold ${isSelf ? "text-amber-500" : isAi ? "text-cyan-400 font-extrabold flex items-center gap-1" : "text-gray-400"}`}>
                          {isAi && <Brain className="w-3 h-3 text-cyan-400 animate-pulse" />}
                          {m.senderName}
                        </span>
                        <span className="text-gray-600 text-[9px] font-mono">
                          {m.createdAt ? new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ""}
                        </span>
                        {isAi && (
                          <span className="text-[8px] bg-cyan-500/15 border border-cyan-500/20 px-1.5 py-0.5 rounded text-cyan-400 uppercase tracking-widest font-bold">
                            BSM AI Suggestion
                          </span>
                        )}
                        {!isAi && m.senderEmail === "shaffieswabstar@gmail.com" && (
                          <span className="text-[8px] bg-amber-500/10 border border-amber-500/20 px-1.5 py-0.5 rounded text-amber-500 uppercase tracking-widest font-bold">
                            Overall Admin
                          </span>
                        )}
                      </div>

                      {/* Message bubble */}
                      <div className={`text-xs p-3 rounded-2xl max-w-xl whitespace-pre-wrap leading-relaxed ${
                        isAi 
                          ? "text-cyan-100 font-light" 
                          : isSelf 
                            ? "bg-amber-500 text-black font-medium rounded-tr-none" 
                            : "bg-[#141419] text-gray-300 rounded-tl-none border border-white/5"
                      }`}>
                        {m.content}
                      </div>
                    </div>
                  );
                })
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Chat Input Controls */}
            <form onSubmit={handleSendMessage} className="space-y-2.5">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder={aiGenerating ? "BSM Studio AI is typing suggestion..." : "Discuss lighting, briefs, or type suggestion prompt to summon AI..."}
                  disabled={aiGenerating}
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  className="flex-grow bg-[#111116] border border-white/5 rounded-xl px-4 py-3 text-xs text-white placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-amber-500 transition-all"
                />
                
                <button
                  type="submit"
                  disabled={!chatInput.trim() || aiGenerating}
                  className="px-5 py-3 bg-[#1A1A24] border border-white/5 hover:bg-amber-500 hover:text-black disabled:opacity-40 text-gray-400 rounded-xl transition-all flex items-center justify-center cursor-pointer shrink-0"
                  title="Send Message"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>

              {/* AI Assistant Call Button Panel */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between bg-amber-500/5 border border-amber-500/10 rounded-xl p-3 gap-3">
                <div className="flex items-center space-x-2.5">
                  <div className="p-1.5 bg-amber-500/10 text-amber-500 rounded-lg">
                    <Brain className="w-4 h-4 animate-pulse" />
                  </div>
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-white block">BSM Studio AI Co-pilot</span>
                    <span className="text-[9px] text-gray-500 block">Type suggestions/concerns & ask AI to resolve disagreements or offer recommendations.</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleAskBSMStudioAI}
                  disabled={aiGenerating}
                  className="px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 text-black text-[10px] uppercase font-extrabold tracking-wider rounded-lg hover:from-amber-600 hover:to-amber-700 disabled:opacity-40 flex items-center gap-1.5 transition-colors cursor-pointer shrink-0 self-end sm:self-auto"
                >
                  {aiGenerating ? (
                    <>
                      <Loader2 className="w-3 h-3 animate-spin" />
                      <span>Consulting AI Co-pilot...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Ask BSM Studio AI</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* TAB 2: IDEAS & THOUGHTS BOARD */}
        {activeSubTab === "ideas" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 h-full">
            
            {/* Create Idea Form (Left Column) */}
            <div className="bg-[#111116] p-5 rounded-xl border border-white/5 space-y-4 self-start md:col-span-1">
              <div>
                <span className="text-[11px] font-bold text-amber-500 uppercase tracking-widest block">Share Creative Concept</span>
                <span className="text-[9px] text-gray-500">Post cinema moodboards, lighting briefs, or commercial ideas.</span>
              </div>

              <form onSubmit={handleAddIdea} className="space-y-3.5">
                <div>
                  <label className="text-[9px] uppercase tracking-wider text-gray-500 font-bold block mb-1">Concept Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Neo-Noir Night Shoot"
                    value={ideaTitle}
                    onChange={(e) => setIdeaTitle(e.target.value)}
                    className="w-full bg-black/40 border border-white/5 rounded-lg px-3 py-2 text-xs text-white placeholder-gray-700 focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                </div>

                <div>
                  <label className="text-[9px] uppercase tracking-wider text-gray-500 font-bold block mb-1">Brief Description</label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Describe the mood, camera motion, gear, or post-production techniques..."
                    value={ideaContent}
                    onChange={(e) => setIdeaContent(e.target.value)}
                    className="w-full bg-black/40 border border-white/5 rounded-lg p-3 text-xs text-white placeholder-gray-700 focus:outline-none focus:ring-1 focus:ring-amber-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submittingIdea || !ideaTitle.trim() || !ideaContent.trim()}
                  className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-40 text-black font-extrabold text-[10px] uppercase tracking-wider rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer select-none"
                >
                  {submittingIdea ? (
                    <Loader2 className="w-3 h-3 animate-spin" />
                  ) : (
                    <Plus className="w-3.5 h-3.5" />
                  )}
                  <span>Publish to Board</span>
                </button>
              </form>
            </div>

            {/* Ideas Feed (Right Column) */}
            <div className="md:col-span-2 space-y-4 overflow-y-auto max-h-[50vh]">
              {ideas.length === 0 ? (
                <div className="flex flex-col items-center justify-center text-center text-gray-600 py-12 bg-black/20 rounded-xl border border-white/5 h-full">
                  <Lightbulb className="w-8 h-8 mb-2 opacity-30 text-amber-500" />
                  <p className="text-xs font-light uppercase tracking-widest">No ideas shared yet.</p>
                  <p className="text-[10px] text-gray-500 mt-1">Be the first to draft a cinematic treatment concept!</p>
                </div>
              ) : (
                ideas.map((idea) => {
                  const hasLiked = idea.likes?.includes(currentAdminEmail);
                  const isCreator = idea.creatorEmail === currentAdminEmail;

                  return (
                    <div key={idea.id} className="bg-[#121217] border border-white/5 p-5 rounded-xl space-y-3 relative group">
                      {/* Top metadata */}
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="text-sm font-bold text-white tracking-wide">{idea.title}</h4>
                          <span className="text-[9px] text-gray-500 font-mono">Proposed by: {idea.creatorName} ({idea.creatorEmail})</span>
                        </div>
                        
                        {/* Archive button */}
                        {(isCreator || isOverallAdmin) && (
                          <button
                            onClick={() => handleDeleteIdea(idea.id!)}
                            className="p-1.5 text-gray-600 hover:text-red-400 transition-colors cursor-pointer"
                            title="Delete Concept"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      {/* Content block */}
                      <p className="text-xs text-gray-300 font-light leading-relaxed whitespace-pre-wrap border-l-2 border-amber-500/20 pl-3">
                        {idea.content}
                      </p>

                      {/* Active Actions: Like and BSM AI Enhancement */}
                      <div className="flex items-center justify-between pt-3 border-t border-white/5 text-[10px] gap-2">
                        <button
                          onClick={() => handleLikeIdea(idea)}
                          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-all cursor-pointer ${
                            hasLiked 
                              ? "bg-amber-500/15 text-amber-500 border border-amber-500/20" 
                              : "bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white"
                          }`}
                        >
                          <ThumbsUp className="w-3 h-3" />
                          <span>{idea.likes?.length || 0} Likes</span>
                        </button>

                        <button
                          disabled={actionLoading === idea.id}
                          onClick={() => handleAiEnhanceIdea(idea.id!, idea.title, idea.content)}
                          className="px-3 py-1.5 bg-cyan-500/10 hover:bg-cyan-500/20 disabled:opacity-40 text-cyan-400 border border-cyan-500/20 rounded-full flex items-center gap-1 font-bold transition-all cursor-pointer text-[9px] uppercase tracking-wider"
                        >
                          {actionLoading === idea.id ? (
                            <>
                              <Loader2 className="w-3 h-3 animate-spin" />
                              <span>AI Processing...</span>
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-3 h-3" />
                              <span>BSM AI Enhance Treatment</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* TAB 3: ADMIN ACCESS REQUESTS & APPROVED ADMINS */}
        {activeSubTab === "members" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 h-full">
            
            {/* Approved Admins List (Left Column) */}
            <div className="bg-[#111116] p-5 rounded-xl border border-white/5 space-y-4">
              <div className="flex items-center justify-between border-b border-white/5 pb-2">
                <div>
                  <span className="text-[11px] font-bold text-amber-500 uppercase tracking-widest block">Approved Administrators</span>
                  <span className="text-[9px] text-gray-500 font-mono">Current system size: {admins.length} admins</span>
                </div>
                <Shield className="w-4 h-4 text-amber-500" />
              </div>

              <div className="space-y-3 max-h-[40vh] overflow-y-auto pr-1">
                {admins.map((adm) => (
                  <div key={adm.email} className="bg-black/30 border border-white/5 p-3 rounded-lg flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-white block">{adm.name}</span>
                      <span className="text-[10px] text-gray-500 font-mono block">{adm.email}</span>
                      <span className="text-[9px] text-gray-500 block font-sans">Joined: {new Date(adm.joinedAt).toLocaleDateString()}</span>
                    </div>

                    <div className="flex items-center space-x-2">
                      <span className={`text-[8px] border px-2 py-0.5 rounded-full uppercase tracking-wider font-extrabold ${
                        adm.isOverallAdmin 
                          ? "bg-red-500/10 text-red-400 border-red-500/20" 
                          : "bg-amber-500/10 text-amber-400 border-amber-500/25"
                      }`}>
                        {adm.role}
                      </span>

                      {/* Super Admin privilege revocation */}
                      {isOverallAdmin && !adm.isOverallAdmin && (
                        <button
                          onClick={() => handleRevokeAdmin(adm.email)}
                          className="p-1.5 text-gray-600 hover:text-red-400 hover:bg-red-500/10 rounded transition-all cursor-pointer"
                          title="Revoke Admin Privilege"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Super Admin Direct Grant Form */}
              {isOverallAdmin && (
                <form onSubmit={handleDirectAssignAdmin} className="border-t border-white/5 pt-4 space-y-3 bg-[#0A0A0C] p-3 rounded-xl border border-white/5">
                  <span className="text-[9px] uppercase tracking-widest text-amber-500 block font-bold">Direct Grant Privileges (Super Admin Only)</span>
                  
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      required
                      placeholder="Name"
                      value={newAdminName}
                      onChange={(e) => setNewAdminName(e.target.value)}
                      className="bg-black/40 border border-white/5 rounded px-2.5 py-1.5 text-[11px] text-white"
                    />
                    <input
                      type="email"
                      required
                      placeholder="Email Address"
                      value={newAdminEmail}
                      onChange={(e) => setNewAdminEmail(e.target.value)}
                      className="bg-black/40 border border-white/5 rounded px-2.5 py-1.5 text-[11px] text-white"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2 bg-amber-500 text-black text-[9px] uppercase font-bold tracking-widest rounded transition-colors cursor-pointer select-none"
                  >
                    Grant Privilege Immediately
                  </button>
                </form>
              )}
            </div>

            {/* Privilege Access Requests (Right Column) */}
            <div className="bg-[#111116] p-5 rounded-xl border border-white/5 space-y-4">
              <div className="border-b border-white/5 pb-2">
                <span className="text-[11px] font-bold text-amber-500 uppercase tracking-widest block">Access Requests</span>
                <span className="text-[9px] text-gray-500">Review pending admin join requests from team members or clients.</span>
              </div>

              <div className="space-y-3 max-h-[40vh] overflow-y-auto pr-1">
                {requests.filter(r => r.status === "pending").length === 0 ? (
                  <div className="flex flex-col items-center justify-center text-center text-gray-600 py-12 bg-black/10 rounded-xl border border-white/5">
                    <UserCheck className="w-6 h-6 mb-2 opacity-30 text-amber-500" />
                    <p className="text-[10px] font-light uppercase tracking-widest">No pending access requests.</p>
                  </div>
                ) : (
                  requests.filter(r => r.status === "pending").map((req) => (
                    <div key={req.id} className="bg-black/30 border border-white/5 p-4 rounded-lg space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-xs font-extrabold text-white block">{req.name}</span>
                          <span className="text-[10px] text-amber-500 font-mono block">{req.email}</span>
                          <span className="text-[8px] text-gray-500 block mt-0.5">Requested: {new Date(req.requestedAt).toLocaleString()}</span>
                        </div>
                      </div>

                      {/* Brief reasoning detail */}
                      <p className="text-[10px] text-gray-300 font-light leading-relaxed bg-[#0A0A0C] border border-white/5 p-2 rounded">
                        <strong className="text-gray-500 uppercase text-[8px] tracking-wider block mb-1">Reason for Admin access:</strong>
                        {req.reason}
                      </p>

                      <div className="flex justify-end space-x-2 pt-1 border-t border-white/5">
                        <button
                          onClick={() => handleRejectRequest(req)}
                          disabled={actionLoading === req.id}
                          className="px-2.5 py-1.5 text-red-400 hover:bg-red-500/10 border border-red-500/20 text-[9px] font-bold uppercase tracking-wider rounded transition-colors cursor-pointer select-none"
                        >
                          Deny
                        </button>
                        <button
                          onClick={() => handleApproveRequest(req)}
                          disabled={actionLoading === req.id}
                          className="px-2.5 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-black text-[9px] font-bold uppercase tracking-wider rounded transition-all flex items-center gap-1 cursor-pointer select-none"
                        >
                          <Check className="w-3 h-3" />
                          <span>Approve Access</span>
                        </button>
                      </div>
                    </div>
                  ))
                )}

                {/* History list of historical requests */}
                {requests.filter(r => r.status !== "pending").length > 0 && (
                  <div className="space-y-2 pt-4 border-t border-white/5">
                    <span className="text-[9px] uppercase tracking-wider text-gray-500 block font-bold">Past Decisions Log</span>
                    <div className="space-y-1.5">
                      {requests.filter(r => r.status !== "pending").slice(0, 5).map(req => (
                        <div key={req.id} className="text-[10px] bg-black/15 p-2 rounded flex items-center justify-between text-gray-400">
                          <div>
                            <span className="text-gray-300 font-semibold">{req.name}</span>
                            <span className="text-gray-500 font-mono text-[9px] block">{req.email}</span>
                          </div>
                          <span className={`text-[8px] px-1.5 py-0.5 rounded font-extrabold uppercase ${
                            req.status === "approved" ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"
                          }`}>
                            {req.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
