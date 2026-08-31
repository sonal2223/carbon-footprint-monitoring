import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  askPublicChatbot,
  askUserChatbot,
  getPublicFaqs,
  getUserFaqs,
  getAdminFaqs,
  askAdminChatbot,
} from "../services/api";
import { useAuth } from "../context/AuthContext";
import "./chatbot.css";

const CATEGORY_LABELS = {
  REGISTRATION: "Registration",
  LOGIN: "Login",
  APPLICATION: "Application",
  ACTIVITY: "Activities",
  CATEGORY: "Categories",
  EMISSION: "Carbon footprint",
  DASHBOARD: "Dashboard",
  GOALS: "Goals",
  ARTICLES: "Articles",
  GENERAL: "General",
};

const BotIcon = ({ size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="4" y="6" width="16" height="13" rx="4" stroke="currentColor" strokeWidth="1.8" />
    <path d="M12 3V6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    <circle cx="12" cy="2.8" r="1" fill="currentColor" />
    <circle cx="9" cy="12" r="1.15" fill="currentColor" />
    <circle cx="15" cy="12" r="1.15" fill="currentColor" />
    <path d="M8.5 15.5C9.45 16.25 10.6 16.65 12 16.65C13.4 16.65 14.55 16.25 15.5 15.5" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" />
  </svg>
);


const CloseIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M6 6L18 18M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const ActivityIcon = ({ size = 17 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M3 12H6L8.3 6L12 18L15.3 9L17.3 14H21" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ArrowIcon = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M5 12H19M13 6L19 12L13 18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ChevronIcon = ({ size = 14 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M8 10L12 14L16 10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

function Chatbot() {
  const { user } = useAuth();
  const isAdmin = user?.role === "ROLE_ADMIN";
  const authenticated = Boolean(user && ((user.role === "ROLE_USER" && !user.firstLogin) || isAdmin));
  const [open, setOpen] = useState(false);
  const [faqs, setFaqs] = useState([]);
  const [messages, setMessages] = useState([]);
  const [activeCategory, setActiveCategory] = useState("ALL");
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    if (!open) return;
    let cancelled = false;

    const load = async () => {
      setLoadError("");
      try {
        const data = isAdmin ? await getAdminFaqs() : authenticated ? await getUserFaqs() : await getPublicFaqs();
        if (cancelled) return;
        setFaqs(Array.isArray(data) ? data : []);
        setMessages((prev) => prev.length ? prev : [{
          from: "bot",
          text: authenticated
            ? "Hi! I’m your CarbonTrack assistant. Choose a topic below and I’ll guide you through your footprint, activities, goals and dashboard."
            : "Hi! I’m the CarbonTrack assistant. Choose a question about registration, login or the application.",
        }]);
      } catch (error) {
        if (!cancelled) setLoadError(error.message || "Unable to load assistant questions.");
      }
    };

    load();
    return () => { cancelled = true; };
  }, [open, authenticated, isAdmin]);

  useEffect(() => {
    setActiveCategory("ALL");
    setFaqs([]);
    setMessages([]);
    setLoadError("");
  }, [authenticated, isAdmin]);

  const categories = useMemo(
    () => [...new Set(faqs.map((faq) => faq.category).filter(Boolean))],
    [faqs]
  );

  const visibleFaqs = useMemo(() => (
    faqs.filter((faq) => activeCategory === "ALL" || faq.category === activeCategory)
  ), [faqs, activeCategory]);

  const addAnswer = async (question, request) => {
    setMessages((prev) => [...prev, { from: "user", text: question }]);
    setLoading(true);
    try {
      const response = isAdmin
        ? await askAdminChatbot(request)
        : authenticated
          ? await askUserChatbot(request)
          : await askPublicChatbot(request);
      setMessages((prev) => [...prev, { from: "bot", text: response?.answer || "I could not find an answer for that question." }]);
    } catch (error) {
      setMessages((prev) => [...prev, { from: "bot", text: error.message || "Sorry, I could not answer that right now." }]);
    } finally {
      setLoading(false);
    }
  };

  const ask = (faq) => addAnswer(faq.question, { faqId: faq.id, question: faq.question });
  const askHighest = () => addAnswer("What is my highest-emission activity?", { intent: "HIGHEST_EMISSION" });

  return (
    <>
      {open && (
        <section className="ct-chatbot-panel" aria-label="CarbonTrack assistant">
          <header className="ct-chatbot-head">
            <div className="ct-chatbot-brand">
              <span className="ct-chatbot-logo"><BotIcon size={22} /></span>
              <div className="ct-chatbot-brand-text">
                <strong>CarbonTrack Assistant</strong>
                <small>{isAdmin ? "Admin workspace help" : authenticated ? "Personal sustainability help" : "Quick application help"}</small>
              </div>
            </div>
            <button type="button" className="ct-chatbot-close" onClick={() => setOpen(false)} aria-label="Close assistant">
              <CloseIcon size={18} />
            </button>
          </header>

          <div className="ct-chatbot-messages">
            {messages.map((message, index) => (
              <div key={`${message.from}-${index}`} className={`ct-chat-msg ${message.from}`}>
                {message.from === "bot" && <span className="ct-chat-msg-icon"><BotIcon size={14} /></span>}
                <span>{message.text}</span>
              </div>
            ))}
            {loading && (
              <div className="ct-chat-msg bot ct-chat-typing">
                <span className="ct-chat-msg-icon"><BotIcon size={14} /></span>
                <span className="ct-chat-thinking">Thinking<span className="ct-chat-dots"><i /><i /><i /></span></span>
              </div>
            )}
            {loadError && <div className="ct-chat-error">{loadError}</div>}
          </div>

          <div className="ct-chatbot-tools">
            <div className="ct-chatbot-categories">
              <button type="button" className={activeCategory === "ALL" ? "active" : ""} onClick={() => setActiveCategory("ALL")}>All</button>
              {categories.map((category) => (
                <button type="button" key={category} className={activeCategory === category ? "active" : ""} onClick={() => setActiveCategory(category)}>
                  {CATEGORY_LABELS[category] || category}
                </button>
              ))}
            </div>

            <div className="ct-chatbot-questions">
              {authenticated && !isAdmin && (
                <button type="button" className="ct-chatbot-highlight" onClick={askHighest} disabled={loading}>
                  <span className="ct-chatbot-question-icon"><ActivityIcon /></span>
                  <span className="ct-chatbot-question-text">My highest-emission activity</span>
                  <span className="ct-chatbot-question-arrow"><ArrowIcon /></span>
                </button>
              )}
              {visibleFaqs.slice(0, 8).map((faq) => (
                <button type="button" key={faq.id} onClick={() => ask(faq)} disabled={loading}>
                  <span className="ct-chatbot-question-text">{faq.question}</span>
                  <span className="ct-chatbot-question-arrow"><ChevronIcon /></span>
                </button>
              ))}
              {!visibleFaqs.length && <span className="ct-chatbot-empty">No matching questions.</span>}
            </div>
          </div>

          {!authenticated && (
            <footer className="ct-chatbot-footer">
              <span>Ready to start tracking?</span>
              <Link to="/register" onClick={() => setOpen(false)}>Create account <ArrowIcon /></Link>
            </footer>
          )}
        </section>
      )}

      <button type="button" className={`ct-chatbot-toggle ${open ? "open" : ""}`} onClick={() => setOpen((value) => !value)} aria-label={open ? "Close CarbonTrack assistant" : "Open CarbonTrack assistant"}>
       <span className="ct-chatbot-toggle-icon">
  {open ? <CloseIcon size={21} /> : <span className="text-xl">💬</span>}
</span>
      </button>
    </>
  );
}

export default Chatbot;
