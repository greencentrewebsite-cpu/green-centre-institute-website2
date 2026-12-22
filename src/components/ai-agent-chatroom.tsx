"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import styles from "./ai-agent-chatroom.module.css";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

const welcomeTitle = "Green Centre AI Agent";
const welcomeMessage = "Hello! I'm the Green Centre AI Agent. Ask me anything about our institute, programmes, registration or general enquiries. How can I help you today?";

const suggestedQuestions = [
  "What is Green Centre Institute about?",
  "What programmes do you offer?",
  "How long do your programmes take?",
  "What are the admission requirements?",
  "How can I contact the administration?",
];

export function AIAgentChatroom({ onClose }: { onClose: () => void }) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [hasStartedChat, setHasStartedChat] = useState(false);
  const messagesRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const requestRef = useRef<AbortController | null>(null);
  const instanceId = useId();

  useEffect(() => {
    inputRef.current?.focus();
    const visualViewport = window.visualViewport;
    const updateViewportHeight = () => {
      if (visualViewport && containerRef.current) {
        containerRef.current.style.setProperty(
          "--chatroom-viewport-height",
          `${visualViewport.height}px`,
        );
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    updateViewportHeight();
    visualViewport?.addEventListener("resize", updateViewportHeight);
    window.addEventListener("resize", updateViewportHeight);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      visualViewport?.removeEventListener("resize", updateViewportHeight);
      window.removeEventListener("resize", updateViewportHeight);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [onClose]);

  useEffect(() => {
    if (messagesRef.current) {
      messagesRef.current.scrollTop = messagesRef.current.scrollHeight;
    }
  }, [messages, isSending]);

  useEffect(() => () => requestRef.current?.abort(), []);

  function startNewConversation() {
    setMessages([]);
    setDraft("");
    setError("");
    setHasStartedChat(false);
    inputRef.current?.focus();
  }

  function addSuggestedQuestion(question: string) {
    setDraft(question);
    setHasStartedChat(true);
    inputRef.current?.focus();
  }

  async function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = draft.trim();
    if (!content || isSending) return;

    setHasStartedChat(true);
    const updatedMessages: ChatMessage[] = [...messages, { role: "user", content }];
    const history = updatedMessages.slice(-10);
    setDraft("");
    setError("");
    setMessages(updatedMessages);
    setIsSending(true);
    const controller = new AbortController();
    requestRef.current = controller;

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history }),
        signal: controller.signal,
      });
      const result: unknown = await response.json();
      if (
        !response.ok ||
        !result ||
        typeof result !== "object" ||
        !("answer" in result) ||
        typeof result.answer !== "string" ||
        !result.answer.trim()
      ) {
        throw new Error("Chat request failed");
      }
      const answer = result.answer;
      setMessages((current) => [...current, { role: "assistant", content: answer }]);
    } catch (caught) {
      if (!controller.signal.aborted) {
        console.error("AI chat request failed", caught);
        setError("The AI agent is unavailable right now. Your question was not answered. Please try again or contact the administrative officer below.");
        setMessages(messages);
        setDraft(content);
      }
    } finally {
      requestRef.current = null;
      setIsSending(false);
    }
  }

  return (
    <div
      aria-labelledby={`${instanceId}-title`}
      aria-modal="true"
      className={styles.chatroom}
      ref={containerRef}
      role="dialog"
    >
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <h1 className={styles.title} id={`${instanceId}-title`}>
            Green Centre AI Agent
          </h1>
          <p className={styles.subtitle}>AI conversation assistant</p>
        </div>
        <div className={styles.headerActions}>
          <button
            aria-label="Start a new conversation"
            className={styles.newConversationButton}
            onClick={startNewConversation}
            title="Start a new conversation"
            type="button"
          >
            <span aria-hidden="true">⟳</span>
          </button>
          <button
            aria-label="Close chat"
            className={styles.closeButton}
            onClick={onClose}
            title="Close (Esc)"
            type="button"
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>
      </header>

      {!hasStartedChat ? (
        <div className={styles.welcomeScreen}>
          <div className={styles.welcomeContent}>
            <div className={styles.welcomeIcon}>✦</div>
            <h2 className={styles.welcomeTitle}>{welcomeTitle}</h2>
            <p className={styles.welcomeMessage}>{welcomeMessage}</p>
            <div className={styles.suggestedQuestionsContainer}>
              <p className={styles.suggestedQuestionsLabel}>Try asking:</p>
              <div className={styles.suggestedQuestions}>
                {suggestedQuestions.map((question, index) => (
                  <button
                    key={index}
                    className={styles.suggestedQuestion}
                    onClick={() => addSuggestedQuestion(question)}
                    type="button"
                  >
                    {question}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <>
          <div aria-label="Conversation" aria-live="polite" aria-relevant="additions text" className={styles.messagesContainer} ref={messagesRef}>
            <div className={styles.welcomeMessageBubble}>
              <p>{welcomeMessage}</p>
            </div>
            {messages.map((message, index) => (
              <div
                className={`${styles.messageBubble} ${message.role === "user" ? styles.userBubble : styles.assistantBubble}`}
                key={index}
              >
                <p className={styles.messageContent}>
                  <span className="sr-only">{message.role === "user" ? "You: " : "AI agent: "}</span>
                  {message.content.split("\n").map((line, i) => (
                    <span key={i}>
                      {line}
                      {i < message.content.split("\n").length - 1 && <br />}
                    </span>
                  ))}
                </p>
              </div>
            ))}
            {isSending && (
              <div className={`${styles.messageBubble} ${styles.assistantBubble}`}>
                <p className={styles.typingIndicator}>
                  <span></span>
                  <span></span>
                  <span></span>
                </p>
              </div>
            )}
            {error && (
              <div className={`${styles.messageBubble} ${styles.errorBubble}`}>
                <p className={styles.messageContent}>{error}</p>
              </div>
            )}
          </div>

          <div className={styles.contactInfo}>
            <div className={styles.contactLabel}>Need to reach our team?</div>
            <div className={styles.contactLinks}>
              <a href="mailto:greencentrewebsite@gmail.com" className={styles.contactLink}>
                Email
              </a>
              <span aria-hidden="true">·</span>
              <a href="tel:+2349168276872" className={styles.contactLink}>
                Call +234 916 827 6872
              </a>
              <span aria-hidden="true">·</span>
              <a href="https://wa.me/2349168276872" className={styles.contactLink} target="_blank" rel="noopener noreferrer">
                WhatsApp
              </a>
            </div>
          </div>

          <form className={styles.composerForm} onSubmit={sendMessage}>
            <label className={styles.inputLabel} htmlFor={`${instanceId}-input`}>
              Your message
            </label>
            <textarea
              className={styles.textarea}
              disabled={isSending}
              id={`${instanceId}-input`}
              maxLength={2000}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (
                  event.key === "Enter" &&
                  !event.shiftKey &&
                  !event.nativeEvent.isComposing
                ) {
                  event.preventDefault();
                  event.currentTarget.form?.requestSubmit();
                }
              }}
              placeholder="Ask Green Centre AI Agent anything…"
              ref={inputRef}
              required
              rows={3}
              value={draft}
            />
            <button
              className={styles.sendButton}
              disabled={isSending || !draft.trim()}
              type="submit"
            >
              {isSending ? "Sending…" : "Send"}
            </button>
            <p className={styles.disclaimer}>
              Messages are sent to an AI service to generate answers. Do not
              share sensitive personal or medical information. This chat does
              not notify staff; contact them directly for urgent matters.
            </p>
          </form>
        </>
      )}
    </div>
  );
}
