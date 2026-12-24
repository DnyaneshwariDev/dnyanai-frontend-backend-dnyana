
import "./Footer.css";

import {
  useEffect,
  useRef,
  useState,
} from "react";
import ReactMarkdown from "react-markdown";

import {
  sendFeedback,
} from "../services/api";

export const highlightFinalQuestion = (content) => {
  const text = String(content || "").trim();
  const match = text.match(/(^|[.!?]\s+|\n+)([^.!?\n][^.!?\n]*\?)\s*$/);
  if (!match) {
    return text;
  }

  const questionStart = match.index + match[1].length;
  const previous = text.slice(0, questionStart).trim();
  const question = match[2].trim();
  return `${previous ? `${previous}\n\n` : ""}> **${question}**`;
}

function Footer({
  profile,
  messages,
  setMessages,
}) {

  const [input, setInput] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const chatHistoryRef = useRef(null);

  useEffect(() => {
    if (chatHistoryRef.current) {
      chatHistoryRef.current.scrollTop =
        chatHistoryRef.current.scrollHeight;
    }
  }, [messages, loading]);


  /*
    =====================================================
    SEND FOLLOW-UP MESSAGE
    =====================================================
  */

  const handleSendMessage =
    async (messageText = input, displayText = messageText) => {

      const text =
        String(messageText || "").trim();


      if (!text) {
        return;
      }


      /*
        Add user message
      */

      const userMessage = {

        id:
          Date.now(),

        type:
          "user",

        sender:
          "You",

        text:
          displayText,
      };


      setMessages(
        (previous) => [
          ...previous,
          userMessage,
        ]
      );


      setInput("");


      try {

        setLoading(
          true
        );


        /*
          Find latest counselling
          response.
        */

        const latestBotMessage =
          messages
            ?.filter(
              (message) =>
                message.type ===
                "bot"
            )
            ?.at(-1);


        const sessionId =
          latestBotMessage?.data
            ?.session_id ||
          latestBotMessage?.sessionId;


        if (!sessionId) {

          throw new Error(
            "Please generate the counselling report first."
          );
        }


        console.log(
          "Sending feedback:",
          {
            session_id:
              sessionId,

            feedback:
              text,
          }
        );


        /*
          Call /feedback
        */

        const response =
          await sendFeedback(
            sessionId,
            text
          );


        console.log(
          "Feedback response:",
          response
        );


        /*
          Extract counsellor response
        */

        const counsellorResponses = Array.isArray(
          response?.counsellor_responses
        )
          ? response.counsellor_responses.filter(Boolean).join(" ")
          : "";

        const responseText =
          response?.counsellor_response ||
          counsellorResponses ||
          response?.response ||
          response?.reply ||
          response?.message ||
          response?.summary ||
          "Counsellor updated your recommendations.";


        /*
          Add bot response
        */

        setMessages(
          (previous) => [
            ...previous,

            {
              id:
                Date.now() + 1,

              type:
                "bot",

              sender:
                "Counsellor",

              text:
                responseText,

              data:
                response,

              sessionId:
                response?.session_id ||
                sessionId,

              feedbackUI:
                response?.feedback_ui || null,
            },
          ]
        );

      } catch (error) {

        console.error(
          "Feedback Error:",
          error
        );


        setMessages(
          (previous) => [
            ...previous,

            {
              id:
                Date.now() + 1,

              type:
                "error",

              sender:
                "System",

              text:
                error?.message ||
                "Unable to process your request.",
            },
          ]
        );

      } finally {

        setLoading(
          false
        );
      }
    };


  /*
    =====================================================
    ENTER KEY
    =====================================================
  */

  const handleKeyDown =
    (e) => {

      if (
        e.key ===
          "Enter" &&
        !e.shiftKey
      ) {

        e.preventDefault();

        handleSendMessage();
      }
    };


  return (

    <footer className="footerr">

      {messages?.length > 0 && (
        <div
          className="chat-history"
          ref={chatHistoryRef}
          role="log"
          aria-live="polite"
          aria-label="Counsellor conversation"
        >
          {messages.map((message, index) => (
            <div
              className={`chat-message ${message.type || "bot"}`}
              key={message.id || `${message.type}-${index}`}
            >
              <div className="chat-message-bubble">
                <span className="chat-message-sender">
                  {message.sender || "Counsellor"}
                </span>
                <div className="chat-message-content">
                  <ReactMarkdown
                    components={{
                      blockquote: ({ children }) => (
                        <blockquote className="chat-question-highlight">
                          {children}
                        </blockquote>
                      ),
                    }}
                  >
                    {message.type === "bot"
                      ? highlightFinalQuestion(message.text)
                      : String(message.text || "")}
                  </ReactMarkdown>
                </div>
              </div>
              {message.feedbackUI?.actions?.length > 0 && (
                <div className="chat-feedback-actions" aria-label="Counsellor choices">
                  {message.feedbackUI.actions.map((action) => (
                    <button
                      className={`chat-feedback-action ${action.kind || "secondary"}`}
                      key={action.id}
                      type="button"
                      disabled={loading}
                      onClick={() =>
                        handleSendMessage(action.feedback, action.label)
                      }
                    >
                      {action.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
          {loading && (
            <div
              className="chat-message typing-message"
              role="status"
              aria-label="Updating your recommendations"
            >
              <div className="chat-message-bubble">
                <span className="chat-message-sender">Counsellor</span>
                <span className="typing-status-text">Updating your recommendations</span>
                <span className="typing-indicator" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="footerr-inner">

        {/* =================================================
            INPUT
        ================================================= */}

        <input
          type="text"

          className="chat-input"

          value={
            input
          }

          onChange={(e) =>
            setInput(
              e.target.value
            )
          }

          onKeyDown={
            handleKeyDown
          }

          placeholder="Tell the agent how to adjust your list..."

          disabled={
            loading
          }
        />


        {/* =================================================
            SEND BUTTON
        ================================================= */}

        <button
          className="send-btn"

          onClick={
            handleSendMessage
          }

          disabled={
            loading ||
            !input.trim()
          }
        >

          Send

        </button>

      </div>

    </footer>
  );
}


export default Footer;
