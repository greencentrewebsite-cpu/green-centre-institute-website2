"use client";

import { useRef, useState } from "react";
import { AIAgentChatroom } from "./ai-agent-chatroom";
import styles from "./contact-assistant.module.css";

export function ContactAssistant({ inlineLauncher = false }: { inlineLauncher?: boolean }) {
  const [showChatroom, setShowChatroom] = useState(false);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const inlineRef = useRef<HTMLButtonElement>(null);

  function openChatroom() {
    setShowChatroom(true);
  }

  function closeChatroom() {
    setShowChatroom(false);
    launcherRef.current?.focus();
  }

  return (
    <>
      {inlineLauncher && (
        <button
          className={styles.inlineLauncher}
          onClick={openChatroom}
          ref={inlineRef}
          type="button"
        >
          Start a conversation <span aria-hidden="true">→</span>
        </button>
      )}
      <button
        aria-label="Open Green Centre AI Agent"
        className={styles.launcher}
        onClick={openChatroom}
        ref={launcherRef}
        type="button"
      >
        <span aria-hidden="true" className={styles.launcherIcon}>✦</span>
        Green Centre AI
      </button>
      {showChatroom && <AIAgentChatroom onClose={closeChatroom} />}
    </>
  );
}
