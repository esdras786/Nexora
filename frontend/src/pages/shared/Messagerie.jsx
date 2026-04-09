import { useState, useEffect, useRef, useMemo } from "react";
import { Search, Send, Paperclip, CheckCheck, Loader2 } from "lucide-react";
import { format, isSameDay } from "date-fns";
import { fr } from "date-fns/locale";
import { motion, AnimatePresence } from "framer-motion";

import DashboardLayout from "../../components/layout/DashboardLayout";
import { useAuth } from "../../context/AuthContext";
import { useSocket } from "../../hooks/useSocket";
import api from "../../services/api";
import styles from "./Messagerie.module.css";

const TypyingIndicator = () => (
  <div className={styles.typingContainer}>
    <span className={styles.typingDot}></span>
    <span className={styles.typingDot}></span>
    <span className={styles.typingDot}></span>
  </div>
);

const Messagerie = () => {
  const { user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [search, setSearch] = useState("");
  const [activeConvId, setActiveConvId] = useState(null);
  const [inputText, setInputText] = useState("");
  const [isLoadingConvs, setIsLoadingConvs] = useState(false);
  const [convError, setConvError] = useState(null);
  const [initialMessages, setInitialMessages] = useState([]);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);

  const { messages, isConnected, typingUsers, sendChatMessage, sendTyping } =
    useSocket(activeConvId);
  const scrollRef = useRef(null);

  // Fetch conversations from API
  useEffect(() => {
    const fetchConversations = async () => {
      try {
        setIsLoadingConvs(true);
        setConvError(null);
        const res = await api.get("/messages/conversations/");
        setConversations(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        setConvError(
          err.response?.data?.detail ||
            "Erreur de chargement des conversations",
        );
        console.error("Failed to fetch conversations:", err);
      } finally {
        setIsLoadingConvs(false);
      }
    };
    fetchConversations();
  }, []);

  // Load messages historiques when conversation is selected
  useEffect(() => {
    if (!activeConvId) {
      setInitialMessages([]);
      return;
    }

    const loadMessages = async () => {
      try {
        setIsLoadingMessages(true);
        const res = await api.get(`/messages/${activeConvId}/messages/`);
        setInitialMessages(Array.isArray(res.data) ? res.data : []);

        // Mark conversation as read
        await api.patch("/messages/mark-read/", {
          conversation_id: activeConvId,
        });

        // Update unread count locally
        setConversations((prev) =>
          prev.map((c) =>
            c.id === activeConvId ? { ...c, unread_count: 0 } : c,
          ),
        );
      } catch (err) {
        console.error("Failed to load messages:", err);
        setInitialMessages([]);
      } finally {
        setIsLoadingMessages(false);
      }
    };

    loadMessages();
  }, [activeConvId]);

  const activeConv = useMemo(
    () => conversations.find((c) => c.id === activeConvId),
    [conversations, activeConvId],
  );
  const interlocuteurId = activeConv?.interlocuteur?.id;

  // Combine historical and real-time messages, deduplicating by ID
  const allMessages = useMemo(() => {
    const combined = [...initialMessages, ...messages];
    const seen = new Set();
    return combined.filter((m) => {
      if (!m.id) return true; // Keep messages without ID
      if (seen.has(m.id)) return false;
      seen.add(m.id);
      return true;
    });
  }, [initialMessages, messages]);

  // Scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [allMessages, typingUsers]);

  const handleSend = async () => {
    if (!inputText.trim() || !activeConv) return;

    const messageContent = inputText.trim();

    try {
      // Send via API
      await api.post(`/messages/${activeConvId}/messages/`, {
        content: messageContent,
      });

      // Then send via WebSocket for real-time update
      sendChatMessage(interlocuteurId, activeConv.project?.id, messageContent);
      setInputText("");

      // Update conversations list order
      setConversations((prev) => {
        const clone = [...prev];
        const idx = clone.findIndex((c) => c.id === activeConvId);
        if (idx > -1) {
          const conv = clone[idx];
          conv.last_message = {
            content: messageContent,
            created_at: new Date().toISOString(),
          };
          clone.splice(idx, 1);
          clone.unshift(conv);
        }
        return clone;
      });
    } catch (err) {
      console.error("Failed to send message:", err);
      // Could add toast.error() here if needed
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    } else {
      sendTyping(interlocuteurId);
    }
  };

  const filteredConvs = conversations.filter(
    (c) =>
      c.interlocuteur.full_name.toLowerCase().includes(search.toLowerCase()) ||
      (c.project?.title || "").toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <DashboardLayout title="Messagerie">
      <div className={styles.layout}>
        {/* SIDEBAR CONVERSATIONS */}
        <div className={styles.sidebar}>
          <div className={styles.searchBox}>
            <Search size={18} className={styles.searchIcon} />
            <input
              type="text"
              placeholder="Rechercher..."
              className={styles.searchInput}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className={styles.convList}>
            {isLoadingConvs && (
              <div style={{ padding: "20px", textAlign: "center" }}>
                <Loader2
                  size={24}
                  className={styles.spinner}
                  style={{ animation: "spin 1s linear infinite" }}
                />
                <p>Chargement des conversations...</p>
              </div>
            )}
            {convError && (
              <div
                style={{
                  padding: "20px",
                  color: "#ef4444",
                  textAlign: "center",
                }}
              >
                <p>{convError}</p>
              </div>
            )}
            {!isLoadingConvs && filteredConvs.length === 0 && (
              <div
                style={{ padding: "20px", textAlign: "center", color: "#999" }}
              >
                <p>Aucune conversation trouvée.</p>
              </div>
            )}
            {filteredConvs.map((conv) => {
              const isSelected = conv.id === activeConvId;
              return (
                <div
                  key={conv.id}
                  className={`${styles.convItem} ${isSelected ? styles.selectedConv : ""}`}
                  onClick={() => {
                    setActiveConvId(conv.id);
                    conv.unread_count = 0;
                  }}
                >
                  <img
                    src={conv.interlocuteur.avatar}
                    alt="avatar"
                    className={styles.avatar}
                  />
                  <div className={styles.convInfo}>
                    <div className={styles.convHeader}>
                      <span className={styles.convName}>
                        {conv.interlocuteur.full_name}
                      </span>
                      <span className={styles.convTime}>
                        {format(new Date(conv.updated_at), "HH:mm")}
                      </span>
                    </div>
                    <div className={styles.convBottom}>
                      <span className={styles.convMsg}>
                        {conv.last_message?.content}
                      </span>
                      {conv.unread_count > 0 && (
                        <span className={styles.unreadBadge}>
                          {conv.unread_count}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* CHAT WINDOW */}
        <div className={styles.chatWindow}>
          {activeConv ? (
            <>
              {/* Chat Header */}
              <div className={styles.chatHeader}>
                <div className={styles.headerProfile}>
                  <div className={styles.avatarWrapper}>
                    <img
                      src={activeConv.interlocuteur.avatar}
                      alt="avatar"
                      className={styles.headerAvatar}
                    />
                    {/* MOCK: On considere que tout le monde est en ligne pour l'impact visuel */}
                    <div className={styles.statusDot}></div>
                  </div>
                  <div>
                    <div className={styles.headerName}>
                      {activeConv.interlocuteur.full_name}
                    </div>
                    {activeConv.project && (
                      <div className={styles.headerProject}>
                        Projet : {activeConv.project.title}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Msgs Area */}
              <div className={styles.messagesArea} ref={scrollRef}>
                {isLoadingMessages && (
                  <div
                    style={{
                      textAlign: "center",
                      padding: "20px",
                      color: "#999",
                    }}
                  >
                    <Loader2
                      size={20}
                      style={{
                        animation: "spin 1s linear infinite",
                        marginBottom: "8px",
                      }}
                    />
                    <p>Chargement des messages...</p>
                  </div>
                )}
                {!isLoadingMessages && allMessages.length === 0 && (
                  <div
                    style={{
                      textAlign: "center",
                      padding: "40px",
                      color: "#999",
                    }}
                  >
                    <p>Aucun message dans cette conversation.</p>
                  </div>
                )}
                {allMessages.length > 0 && (
                  <div className={styles.dateSeparator}>Aujourd'hui</div>
                )}

                {allMessages.map((msg, idx) => {
                  const isMe =
                    msg.sender_id === user?.id || msg.sender_id === "me";
                  return (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      key={msg.id || idx}
                      className={`${styles.msgRow} ${isMe ? styles.msgMe : styles.msgThem}`}
                    >
                      <div className={styles.msgBubble}>
                        {msg.content}
                        <div className={styles.msgMeta}>
                          {format(new Date(msg.created_at), "HH:mm")}
                          {isMe && (
                            <CheckCheck
                              size={12}
                              className={
                                msg.is_read ? styles.readBlue : styles.readGray
                              }
                            />
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}

                {/* Indicateur de frappe */}
                {typingUsers[interlocuteurId] && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className={`${styles.msgRow} ${styles.msgThem}`}
                  >
                    <div
                      className={`${styles.msgBubble} ${styles.typingBubble}`}
                    >
                      {activeConv.interlocuteur.first_name} écrit{" "}
                      <TypyingIndicator />
                    </div>
                  </motion.div>
                )}
              </div>

              {/* Input Area */}
              <div className={styles.inputArea}>
                <button className={styles.attachBtn}>
                  <Paperclip size={20} />
                </button>
                <textarea
                  className={styles.msgInput}
                  placeholder="Écrivez votre message..."
                  rows={1}
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={handleKeyDown}
                />
                <button
                  className={`${styles.sendBtn} ${inputText.trim() ? styles.sendActive : ""}`}
                  onClick={handleSend}
                  disabled={!inputText.trim()}
                >
                  <Send size={18} />
                </button>
              </div>
            </>
          ) : (
            <div className={styles.emptyChat}>
              <div className={styles.emptyIllustration}>💬</div>
              <p>Sélectionnez une conversation pour commencer à échanger.</p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Messagerie;
