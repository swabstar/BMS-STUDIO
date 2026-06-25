import { useState } from "react";
import { ChevronDown, HelpCircle, Calendar, Sparkles, CreditCard, Clock } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface FAQItem {
  question: string;
  answer: string;
  category: "booking" | "pricing" | "timeline";
}

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [activeCategory, setActiveCategory] = useState<"all" | "booking" | "pricing" | "timeline">("all");

  const faqs: FAQItem[] = [
    {
      category: "booking",
      question: "How do I secure my cinematic film date?",
      answer: "To lock in your production date, we require a signed digital contract and a 50% non-refundable booking deposit. The remaining 50% is due 7 days prior to the scheduled shoot date. Since we only film one premium event or commercial session per day to maintain absolute focus, dates are reserved on a strict first-come, first-served basis."
    },
    {
      category: "booking",
      question: "What is your rescheduling and cancellation policy?",
      answer: "We understand that creative projects and life plans can change. Rescheduling is permitted up to 14 days prior to your production date without penalty, subject to crew availability. Cancellations made after booking will result in forfeiture of the retainer deposit, as we reserve that exclusive date solely for you and turn down other inquiries."
    },
    {
      category: "pricing",
      question: "Do you offer bespoke or custom production packages?",
      answer: "Absolutely. While our standard services represent our most requested cinematically engineered setups, we regularly build completely custom quotes for feature-length documentaries, music videos, multi-day weddings, and high-end brand commercials. Let us know your exact creative brief on our booking form, and we'll draft a personalized scope."
    },
    {
      category: "pricing",
      question: "Are travel and accommodation expenses included in the listed pricing?",
      answer: "Primary local travel is fully covered within our home metropolitan area. For interstate, overseas, or destination weddings and shoots, we charge reasonable travel costs (flights, standard accommodation, and local transit). We handle all travel bookings ourselves so you don't have to worry about the logistics."
    },
    {
      category: "timeline",
      question: "What is the typical post-production turnaround time?",
      answer: "Crafting a world-class, frame-accurate cinematic film requires meticulous color grading, sound design, and narrative pacing. Standard trailers/teasers are delivered within 2-3 weeks, while comprehensive final packages (wedding feature films, brand commercials, or creative documentaries) are completed and delivered digitally within 4-8 weeks depending on the project scope."
    },
    {
      category: "timeline",
      question: "How are final films delivered, and can we request revisions?",
      answer: "Your completed films are delivered in master-quality 4K resolution via a private, password-protected digital cinema gallery link. From there, you can stream and download them on any device. Every package includes up to two rounds of editorial revisions within 14 days of delivery, ensuring the final cut aligns perfectly with your vision."
    }
  ];

  const categories = [
    { id: "all", name: "All Questions", icon: HelpCircle },
    { id: "booking", name: "Booking & Retainers", icon: Calendar },
    { id: "pricing", name: "Pricing & Bespoke", icon: CreditCard },
    { id: "timeline", name: "Timelines & Delivery", icon: Clock }
  ];

  const filteredFaqs = activeCategory === "all" 
    ? faqs 
    : faqs.filter(faq => faq.category === activeCategory);

  const toggleIndex = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="mt-24 border-t border-white/5 pt-20">
      <div className="max-w-4xl mx-auto">
        {/* Section Header */}
        <div className="text-center mb-12">
          <span className="text-xs uppercase tracking-[0.3em] text-gold block mb-3 font-semibold">
            Got Questions?
          </span>
          <h3 className="text-2xl sm:text-4xl font-sans font-bold text-white tracking-tight uppercase">
            Frequently Asked Questions
          </h3>
          <p className="text-gray-400 text-xs sm:text-sm font-light mt-3 max-w-lg mx-auto">
            Everything you need to know about reserving dates, bespoke cinematography pricing, and post-production workflows.
          </p>
        </div>

        {/* Category Selector Tabs */}
        <div className="flex flex-wrap justify-center gap-2 mb-10">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => {
                  setActiveCategory(cat.id as any);
                  setOpenIndex(null);
                }}
                className={`flex items-center space-x-2 px-4 py-2 rounded-full text-[10px] sm:text-xs uppercase tracking-wider font-semibold transition-all duration-300 border cursor-pointer ${
                  isActive
                    ? "bg-gold border-gold text-black shadow-lg shadow-gold/25"
                    : "bg-[#0E0E12] border-white/5 text-gray-400 hover:text-white hover:border-white/10"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{cat.name}</span>
              </button>
            );
          })}
        </div>

        {/* Accordion List */}
        <div className="space-y-4">
          <AnimatePresence mode="popLayout">
            {filteredFaqs.map((faq, idx) => {
              const globalIndex = faqs.findIndex(f => f.question === faq.question);
              const isOpen = openIndex === globalIndex;

              return (
                <motion.div
                  key={faq.question}
                  layout
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.3 }}
                  className="bg-[#0D0D11] border border-white/5 rounded-2xl overflow-hidden hover:border-gold/15 transition-colors duration-300"
                >
                  <button
                    onClick={() => toggleIndex(globalIndex)}
                    className="w-full flex items-center justify-between p-5 sm:p-6 text-left cursor-pointer transition-colors duration-300"
                  >
                    <div className="flex items-start space-x-3.5 pr-4">
                      <HelpCircle className="w-4 h-4 text-gold mt-1 shrink-0" />
                      <span className="text-xs sm:text-sm font-semibold text-white tracking-wide uppercase">
                        {faq.question}
                      </span>
                    </div>
                    <ChevronDown
                      className={`w-4 h-4 text-gray-500 transition-transform duration-300 shrink-0 ${
                        isOpen ? "transform rotate-180 text-gold" : ""
                      }`}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3, ease: [0.25, 1, 0.5, 1] }}
                      >
                        <div className="px-5 pb-6 sm:px-6 sm:pb-7 text-xs sm:text-sm text-gray-400 font-light leading-relaxed border-t border-white/5 pt-4 bg-black/10">
                          <p className="max-w-3xl pl-7">
                            {faq.answer}
                          </p>
                          <div className="mt-4 pl-7 flex items-center space-x-1.5 text-[10px] text-gold/60 font-mono">
                            <Sparkles className="w-3.5 h-3.5" />
                            <span className="uppercase tracking-widest">BSM Cinema Standard</span>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
