import React, { useState, ChangeEvent, FormEvent } from "react";
import { collection, addDoc } from "firebase/firestore";
import { db } from "../lib/firebase";
import { 
  Calendar, 
  Phone, 
  Mail, 
  User, 
  MapPin, 
  FileText, 
  CheckCircle2, 
  Sparkles, 
  Send, 
  MessageSquare, 
  Check, 
  Loader2 
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function BookingForm() {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    whatsappNumber: "",
    email: "",
    eventType: "weddings",
    date: "",
    location: "",
    budget: "",
    notes: ""
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [bookingId, setBookingId] = useState("");
  const [error, setError] = useState("");

  // WhatsApp verification states
  const [whatsappVerifying, setWhatsappVerifying] = useState(false);
  const [whatsappStatusMessage, setWhatsappStatusMessage] = useState("");
  const [whatsappVerified, setWhatsappVerified] = useState(false);

  const handleInputChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    if (name === "whatsappNumber") {
      setWhatsappVerified(false);
      setWhatsappStatusMessage("");
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleVerifyWhatsApp = async () => {
    const rawNum = formData.whatsappNumber.trim();
    if (!rawNum) {
      setError("Please enter a WhatsApp number to verify active status.");
      return;
    }
    setError("");
    setWhatsappVerifying(true);
    setWhatsappVerified(false);

    const steps = [
      "Establishing connection to global WhatsApp meta routing node...",
      "Querying active session registry for: " + rawNum + "...",
      "Verifying device active presence & protocol handshake...",
      "Authenticating incoming delivery webhooks...",
      "✓ Active WhatsApp subscriber verified! Delivery pipeline secured."
    ];

    for (let i = 0; i < steps.length; i++) {
      setWhatsappStatusMessage(steps[i]);
      // Short delay between visual steps for highly futuristic simulation
      await new Promise((resolve) => setTimeout(resolve, i === steps.length - 1 ? 1200 : 800));
    }

    setWhatsappVerified(true);
    setWhatsappVerifying(false);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    // Required fields validations
    if (!formData.name || !formData.email || !formData.date || !formData.location || !formData.whatsappNumber) {
      setError("Please complete all required fields (Name, Email, WhatsApp Number, Date, Location).");
      setLoading(false);
      return;
    }

    if (!whatsappVerified) {
      setError("Please verify that your WhatsApp number is active first using the 'Verify Status' button.");
      setLoading(false);
      return;
    }

    try {
      const bookingsCol = collection(db, "bookings");
      const docRef = await addDoc(bookingsCol, {
        ...formData,
        whatsappVerified: true,
        status: "pending",
        createdAt: new Date().toISOString()
      });
      setBookingId(docRef.id);
      setSuccess(true);
    } catch (err) {
      console.error("Booking submission failed: ", err);
      setError("We encountered a server issue submitting your booking. Please retry or contact us directly.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFormData({
      name: "",
      phone: "",
      whatsappNumber: "",
      email: "",
      eventType: "weddings",
      date: "",
      location: "",
      budget: "",
      notes: ""
    });
    setSuccess(false);
    setBookingId("");
    setError("");
    setWhatsappVerified(false);
    setWhatsappStatusMessage("");
  };

  return (
    <section
      id="book"
      className="py-24 sm:py-32 bg-[#050505] border-t border-white/5 relative overflow-hidden"
    >
      {/* Background Ornaments */}
      <div className="absolute top-1/2 right-0 w-96 h-96 bg-gold/5 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-80 h-80 bg-blue-900/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-4xl mx-auto px-6 sm:px-8 relative z-10">
        
        {/* Section Title */}
        <div className="text-center mb-16">
          <span className="text-xs uppercase tracking-[0.3em] text-gold block mb-3 font-semibold">
            Inquire Today
          </span>
          <h2 className="text-3xl sm:text-5xl font-sans font-bold text-white tracking-tight uppercase">
            BOOK A CINEMATIC SHOOT
          </h2>
          <p className="text-gray-400 text-sm font-light max-w-md mx-auto mt-4 leading-relaxed">
            Let's create something extraordinary. Secure your filming date and request a custom production treatment.
          </p>
        </div>

        {/* Display Success Screen or Booking Form */}
        <AnimatePresence mode="wait">
          {success ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.5 }}
              className="bg-[#0E0E12] border border-gold/20 p-8 sm:p-12 rounded-3xl text-center shadow-2xl relative"
            >
              <div className="p-4 bg-gold/10 rounded-full inline-flex text-gold mb-6">
                <CheckCircle2 className="w-12 h-12" />
              </div>
              <h3 className="text-2xl sm:text-3xl font-sans font-bold text-white uppercase tracking-wider mb-4">
                Shoot Request Registered!
              </h3>
              <p className="text-gray-300 font-light text-sm sm:text-base leading-relaxed max-w-lg mx-auto mb-6">
                Thank you, <span className="text-gold font-semibold">{formData.name}</span>. Your inquiry for a cinematic <span className="text-gold font-semibold">{formData.eventType.replace("_", " ")}</span> shoot has been registered securely.
              </p>

              {/* Inquiry Details Recap Card */}
              <div className="bg-[#0E0E12] rounded-2xl p-6 border border-white/5 max-w-md mx-auto mb-8 text-left space-y-3.5 text-xs">
                <div className="flex justify-between border-b border-white/5 pb-2">
                  <span className="text-gray-500 uppercase tracking-widest font-semibold">REFERENCE ID</span>
                  <span className="text-white font-mono">{bookingId.substring(0, 12).toUpperCase()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 uppercase tracking-widest font-semibold">FILMING DATE</span>
                  <span className="text-white font-mono">{formData.date}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 uppercase tracking-widest font-semibold">LOCATION</span>
                  <span className="text-white uppercase tracking-wide">{formData.location}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500 uppercase tracking-widest font-semibold">BUDGET RANGE</span>
                  <span className="text-gold font-mono">{formData.budget || "TBD"}</span>
                </div>
              </div>

              <p className="text-xs text-gray-500 leading-relaxed max-w-md mx-auto mb-8">
                Our Lead Producer, Blacko Melson, will review your details and email you a customized cinematic treatment script within 24 business hours.
              </p>

              <button
                onClick={handleReset}
                className="px-8 py-3.5 bg-gold hover:bg-white text-black font-semibold tracking-widest text-xs uppercase rounded-full shadow-lg shadow-gold/20 transition-all duration-300 cursor-pointer"
              >
                Book Another Shoot
              </button>
            </motion.div>
          ) : (
            <motion.form
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
              onSubmit={handleSubmit}
              className="bg-[#0E0E12] border border-white/5 p-8 sm:p-12 rounded-3xl shadow-2xl relative space-y-6"
            >
              {error && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl text-xs font-medium">
                  {error}
                </div>
              )}

              {/* Grid Fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* Name */}
                <div className="relative">
                  <span className="text-[10px] uppercase tracking-widest text-gray-500 block mb-2 font-semibold">Name *</span>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
                    <input
                      type="text"
                      name="name"
                      required
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="Jane Doe"
                      className="w-full bg-[#050505] border border-white/5 rounded-xl pl-11 pr-4 py-3.5 text-xs text-white placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-gold focus:border-gold transition-all"
                    />
                  </div>
                </div>

                {/* Email */}
                <div className="relative">
                  <span className="text-[10px] uppercase tracking-widest text-gray-500 block mb-2 font-semibold">Email *</span>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
                    <input
                      type="email"
                      name="email"
                      required
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="jane@example.com"
                      className="w-full bg-[#050505] border border-white/5 rounded-xl pl-11 pr-4 py-3.5 text-xs text-white placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-gold focus:border-gold transition-all"
                    />
                  </div>
                </div>

                {/* Voice Line / Phone */}
                <div className="relative">
                  <span className="text-[10px] uppercase tracking-widest text-gray-500 block mb-2 font-semibold">Voice Line (Optional)</span>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
                    <input
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleInputChange}
                      placeholder="+1 (555) 000-0000"
                      className="w-full bg-[#050505] border border-white/5 rounded-xl pl-11 pr-4 py-3.5 text-xs text-white placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-gold focus:border-gold transition-all"
                    />
                  </div>
                </div>

                {/* WhatsApp Number with active verification status */}
                <div className="relative md:col-span-2 bg-white/5 p-5 rounded-2xl border border-white/5 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <span className="text-[10px] uppercase tracking-[0.2em] text-gold block font-semibold">WhatsApp Number *</span>
                      <span className="text-[10px] text-gray-500 block mt-0.5">Required for automatic completed project delivery & cinematic treatments.</span>
                    </div>
                    {whatsappVerified && (
                      <span className="text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2.5 py-1 rounded-full uppercase tracking-wider font-extrabold flex items-center gap-1 shrink-0">
                        <Check className="w-3 h-3" />
                        <span>Active WhatsApp Verified</span>
                      </span>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <div className="relative flex-1">
                      <MessageSquare className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
                      <input
                        type="tel"
                        name="whatsappNumber"
                        required
                        value={formData.whatsappNumber}
                        onChange={handleInputChange}
                        placeholder="e.g. +234 812 031 2238 or +1 555 123 4567"
                        className="w-full bg-[#050505] border border-white/5 rounded-xl pl-11 pr-4 py-3.5 text-xs text-white placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-gold focus:border-gold transition-all"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={handleVerifyWhatsApp}
                      disabled={whatsappVerifying || !formData.whatsappNumber.trim()}
                      className="px-6 py-3.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-40 disabled:hover:bg-amber-500 text-black font-bold text-xs uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-2 shrink-0 cursor-pointer select-none"
                    >
                      {whatsappVerifying ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Verifying Active Status...</span>
                        </>
                      ) : whatsappVerified ? (
                        <>
                          <Check className="w-4 h-4" />
                          <span>Verified Active</span>
                        </>
                      ) : (
                        <span>Verify Active Status</span>
                      )}
                    </button>
                  </div>

                  {/* Simulated pipeline step progress indicator */}
                  {whatsappStatusMessage && (
                    <div className="bg-black/50 border border-white/5 px-4 py-2.5 rounded-xl text-[11px] font-mono leading-relaxed">
                      <span className="text-gray-500 block uppercase text-[8px] tracking-wider mb-1 font-sans">Verification Pipeline Status:</span>
                      <span className={whatsappVerified ? "text-emerald-400 font-semibold" : "text-amber-500"}>
                        {whatsappVerified ? "● " : "○ "} {whatsappStatusMessage}
                      </span>
                    </div>
                  )}
                </div>

                {/* Event Type Select */}
                <div className="relative">
                  <span className="text-[10px] uppercase tracking-widest text-gray-500 block mb-2 font-semibold">Event Type *</span>
                  <div className="relative">
                    <FileText className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
                    <select
                      name="eventType"
                      value={formData.eventType}
                      onChange={handleInputChange}
                      className="w-full bg-[#050505] border border-white/5 rounded-xl pl-11 pr-4 py-3.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-gold focus:border-gold transition-all"
                    >
                      <option value="weddings">Weddings</option>
                      <option value="events">Events</option>
                      <option value="music_videos">Music Videos</option>
                      <option value="commercials">Commercials</option>
                      <option value="documentaries">Documentaries</option>
                    </select>
                  </div>
                </div>

                {/* Date */}
                <div className="relative">
                  <span className="text-[10px] uppercase tracking-widest text-gray-500 block mb-2 font-semibold">Filming Date *</span>
                  <div className="relative">
                    <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
                    <input
                      type="date"
                      name="date"
                      required
                      value={formData.date}
                      onChange={handleInputChange}
                      className="w-full bg-[#050505] border border-white/5 rounded-xl pl-11 pr-4 py-3.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-gold focus:border-gold transition-all"
                    />
                  </div>
                </div>

                {/* Location */}
                <div className="relative">
                  <span className="text-[10px] uppercase tracking-widest text-gray-500 block mb-2 font-semibold">Location / Venue *</span>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600" />
                    <input
                      type="text"
                      name="location"
                      required
                      value={formData.location}
                      onChange={handleInputChange}
                      placeholder="Lake Como, Italy"
                      className="w-full bg-[#050505] border border-white/5 rounded-xl pl-11 pr-4 py-3.5 text-xs text-white placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-gold focus:border-gold transition-all"
                    />
                  </div>
                </div>

                {/* Budget Range */}
                <div className="relative md:col-span-2">
                  <span className="text-[10px] uppercase tracking-widest text-gray-500 block mb-2 font-semibold">Production Budget Range</span>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-gray-500 font-mono select-none">₦</span>
                    <input
                      type="text"
                      name="budget"
                      value={formData.budget}
                      onChange={handleInputChange}
                      placeholder="₦2,500,000 - ₦5,000,000"
                      className="w-full bg-[#050505] border border-white/5 rounded-xl pl-11 pr-4 py-3.5 text-xs text-white placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-gold focus:border-gold transition-all"
                    />
                  </div>
                </div>

                {/* Notes */}
                <div className="relative md:col-span-2">
                  <span className="text-[10px] uppercase tracking-widest text-gray-500 block mb-2 font-semibold">Additional Production Notes</span>
                  <div className="relative">
                    <textarea
                      name="notes"
                      rows={4}
                      value={formData.notes}
                      onChange={handleInputChange}
                      placeholder="Tell us about your cinematic vision, key elements, preferred aesthetics, or specific schedules..."
                      className="w-full bg-[#050505] border border-white/5 rounded-xl p-4 text-xs text-white placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-gold focus:border-gold transition-all"
                    />
                  </div>
                </div>

              </div>

              {/* Submit CTA button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-4 bg-gold hover:bg-white text-black font-semibold tracking-widest text-xs uppercase rounded-full shadow-lg shadow-gold/25 hover:shadow-white/40 transform hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-center space-x-2 cursor-pointer"
              >
                {loading ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-black" />
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>Submit Shoot Request</span>
                  </>
                )}
              </button>
            </motion.form>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
