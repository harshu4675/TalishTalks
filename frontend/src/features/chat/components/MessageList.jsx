import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { FiArrowDown, FiMessageSquare } from "react-icons/fi";

import { formatDaySeparator, groupByDay } from "../../../core/utils/date.js";
import Avatar from "../../../shared/components/Avatar.jsx";
import { Button } from "../../../shared/components/index.js";
import { EmptyState, Skeleton, Spinner } from "../../../shared/components/Feedback.jsx";
import MessageBubble from "./MessageBubble.jsx";

export default function MessageList({
  messages,
  viewerId,
  loading = false,
  hasMore = false,
  typing = false,
  typingUser = null,
  onLoadMore,
  onReply,
  onEdit,
  onDelete,
}) {
  const scrollerRef = useRef(null);
  const bottomRef = useRef(null);
  const [atBottom, setAtBottom] = useState(true);

  useLayoutEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const distance = scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight;
    if (distance < 160) {
      bottomRef.current?.scrollIntoView({ block: "end" });
    }
  }, [messages.length, typing]);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return undefined;
    const handleScroll = () => {
      const distance = scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight;
      setAtBottom(distance < 120);
    };
    scroller.addEventListener("scroll", handleScroll, { passive: true });
    return () => scroller.removeEventListener("scroll", handleScroll);
  }, []);

  const groups = groupByDay(messages);

  const scrollToBottom = () => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  };

  const typingRow = typing ? (
    <div className="typing-row" aria-live="polite">
      <span className="message__avatar-slot">
        {typingUser ? (
          <Avatar src={typingUser.avatar} name={typingUser.fullName} size="sm" />
        ) : null}
      </span>
      <span className="typing">
        <span className="typing__dot" />
        <span className="typing__dot" />
        <span className="typing__dot" />
        <span className="sr-only">{typingUser?.fullName ?`${typingUser.fullName} is typing` : "Someone is typing"}</span>
      </span>
    </div>
  ) : null;

  if (loading && messages.length === 0) {
    return (
      <div className="thread__scroller">
        <div className="thread__inner" style={{ gap: "var(--space-3)" }} aria-label="Loading messages">
          {[0, 1, 2, 3].map((index) => (
            <div
              key={index}
              style={{
                display: "flex",
                gap: "var(--space-2)",
                alignItems: "flex-end",
                alignSelf: index % 2 ? "flex-end" : "flex-start",
                maxWidth: "78%",
              }}
            >
              {index % 2 === 0 ? <Skeleton width={32} height={32} circle /> : null}
              <Skeleton width={index % 2 ? 120 : 170} height={44} radius="var(--radius-lg)" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (messages.length === 0) {
    return (
      <div className="thread__scroller">
        <EmptyState
          icon={<FiMessageSquare size={26} />}
          title="No messages yet"
          message="Say hello - your first message starts the conversation."
        />
        {typingRow ? <div className="thread__inner">{typingRow}</div> : null}
      </div>
    );
  }

  return (
    <div className="thread__scroller" ref={scrollerRef} data-testid="message-list">
      <div className="thread__inner">
        {hasMore ? (
          <div style={{ display: "grid", placeItems: "center", padding: "var(--space-3) 0" }}>
            <Button variant="ghost" size="sm" onClick={onLoadMore} loading={loading} disabled={loading}>
              Load earlier messages
            </Button>
          </div>
        ) : loading ? (
          <div style={{ display: "grid", placeItems: "center", padding: "var(--space-3) 0" }}>
            <Spinner size="sm" label="Loading earlier messages" />
          </div>
        ) : null}

        {groups.map((group) => (
          <div key={group.date?.toISOString?.() ?? "group"} style={{ display: "contents" }}>
            <div className="thread__day">{formatDaySeparator(group.date)}</div>

            {group.messages.map((message, index) => {
              const previous = group.messages[index - 1];
              const outgoing = String(message.sender?._id || message.sender) === String(viewerId);
              const grouped =
                Boolean(previous) &&
                String(previous.sender?._id || previous.sender) ===
                  String(message.sender?._id || message.sender) &&
                new Date(message.createdAt) - new Date(previous.createdAt) < 5 * 60 * 1000;

              return (
                <MessageBubble
                  key={message.clientId || message._id}
                  message={message}
                  outgoing={outgoing}
                  grouped={grouped}
                  viewerId={viewerId}
                  onReply={onReply}
                  onEdit={onEdit}
                  onDelete={onDelete}
                />
              );
            })}
          </div>
        ))}

        {typingRow}

        <div ref={bottomRef} />
      </div>

      {!atBottom ? (
        <button
          type="button"
          onClick={scrollToBottom}
          aria-label="Scroll to the latest message"
          style={{
            position: "absolute",
            right: "var(--space-5)",
            bottom: "calc(var(--space-4) + 80px)",
            display: "grid",
            placeItems: "center",
            width: 40,
            height: 40,
            borderRadius: "50%",
            background: "var(--surface-raised)",
            border: "1px solid var(--border-subtle)",
            boxShadow: "var(--shadow-md)",
            color: "var(--text-secondary)",
            zIndex: 5,
          }}
        >
          <FiArrowDown size={18} />
        </button>
      ) : null}
    </div>
  );
}
