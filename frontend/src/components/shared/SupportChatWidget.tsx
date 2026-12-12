"use client";

import { useEffect, useRef, useState } from "react";
import { Check, CircleUserRound, Send, Star, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { usePrivacyConsent } from "@/components/shared/PrivacyConsent";
import { apiRequest } from "@/lib/api/client";

type ChatMessage = {
  id: number;
  sender: "support" | "user";
  text: string;
};

export function SupportChatWidget({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const t = useTranslations();
  const {
    field: privacyConsentField,
    requireConsent,
    reset: resetConsent,
  } = usePrivacyConsent(t("privacyPurposeSupport"));
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      sender: "support",
      text: t("supportChatWelcome"),
    },
  ]);
  const [draft, setDraft] = useState("");
  const [rating, setRating] = useState<number | null>(null);
  const [rated, setRated] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) {
      resetConsent();
      return;
    }
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 100);
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", closeOnEscape);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [open, onClose, resetConsent]);

  if (!open) return null;

  function sendMessage() {
    if (!requireConsent()) return;
    const text = draft.trim();
    if (!text) return;
    let subjectKey = window.localStorage.getItem("shulobh-consent-subject");
    if (!subjectKey) {
      subjectKey = crypto.randomUUID();
      window.localStorage.setItem("shulobh-consent-subject", subjectKey);
    }
    void apiRequest("/support/tickets", {
      method: "POST",
      body: JSON.stringify({
        subject_key: subjectKey,
        category: "general",
        message: text,
      }),
    }).catch(() => undefined);
    setMessages((current) => [
      ...current,
      { id: current.length + 1, sender: "user", text },
      {
        id: current.length + 2,
        sender: "support",
        text: t("supportChatReply"),
      },
    ]);
    setDraft("");
  }

  function submitRating(value: number) {
    if (!requireConsent()) return;
    setRating(value);
    setRated(true);
    let subjectKey = window.localStorage.getItem("shulobh-consent-subject");
    if (!subjectKey) {
      subjectKey = crypto.randomUUID();
      window.localStorage.setItem("shulobh-consent-subject", subjectKey);
    }
    void apiRequest("/support/ratings", {
      method: "POST",
      body: JSON.stringify({
        subject_key: subjectKey,
        rating: value,
      }),
    }).catch(() => undefined);
  }

  return (
    <div className="support-chat-backdrop" role="presentation">
      <section
        className="support-chat-widget"
        role="dialog"
        aria-modal="true"
        aria-labelledby="support-chat-title"
      >
        <header className="support-chat-header">
          <div className="support-chat-agent">
            <span className="support-chat-agent-avatar" aria-hidden="true">
              <CircleUserRound size={22} />
            </span>
            <div>
              <h2 id="support-chat-title">{t("supportChatTitle")}</h2>
              <p>
                <span className="support-chat-online-dot" aria-hidden="true" />
                {t("supportChatOnline")}
              </p>
            </div>
          </div>
          <button
            type="button"
            className="support-chat-close"
            aria-label={t("closeSupportChat")}
            onClick={onClose}
          >
            <X size={19} aria-hidden="true" />
          </button>
        </header>

        <div className="support-chat-body" aria-live="polite">
          <p className="support-chat-day">{t("supportChatToday")}</p>
          {messages.map((message) => (
            <div
              className={`support-chat-message support-chat-message-${message.sender}`}
              key={message.id}
            >
              {message.text}
              {message.sender === "support" && (
                <span className="support-chat-message-time">
                  {t("supportChatJustNow")}
                </span>
              )}
            </div>
          ))}
          {messages.length === 1 && (
            <div className="support-chat-quick-replies" aria-label={t("supportChatQuickReplies")}>
              {["supportChatQuickOrders", "supportChatQuickDelivery", "supportChatQuickPayment"].map(
                (key) => (
                  <button
                    type="button"
                    key={key}
                    onClick={() => setDraft(t(key))}
                  >
                    {t(key)}
                  </button>
                ),
              )}
            </div>
          )}
        </div>

        {privacyConsentField}
        <section className="support-chat-rating" aria-label={t("supportChatRatingLabel")}>
          {rated ? (
            <p className="support-chat-rated" role="status">
              <Check size={16} aria-hidden="true" />
              {t("supportChatRated")}
            </p>
          ) : (
            <>
              <p>{t("supportChatRatingPrompt")}</p>
              <div className="support-chat-stars">
                {[1, 2, 3, 4, 5].map((value) => (
                  <button
                    type="button"
                    key={value}
                    aria-label={t("supportChatRatingValue", { value })}
                    aria-pressed={rating === value}
                    onClick={() => submitRating(value)}
                  >
                    <Star
                      size={18}
                      fill={rating !== null && value <= rating ? "currentColor" : "none"}
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            </>
          )}
        </section>

        <form
          className="support-chat-composer"
          onSubmit={(event) => {
            event.preventDefault();
            sendMessage();
          }}
        >
          <label className="support-chat-input">
            <span className="sr-only">{t("supportChatInputLabel")}</span>
            <input
              ref={inputRef}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder={t("supportChatInputPlaceholder")}
              maxLength={500}
            />
          </label>
          <button
            type="submit"
            className="support-chat-send"
            disabled={!draft.trim()}
            aria-label={t("supportChatSend")}
          >
            <Send size={18} aria-hidden="true" />
          </button>
        </form>
      </section>
    </div>
  );
}
