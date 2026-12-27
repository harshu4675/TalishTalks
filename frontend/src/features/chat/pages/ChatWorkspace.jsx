import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import { useIsCompact } from "../../../core/hooks/useMediaQuery.js";
import { useChats } from "../context/useChats.js";
import AppRail from "../components/AppRail.jsx";
import ChatPanel from "../components/ChatPanel.jsx";
import ConversationColumn from "../components/ConversationColumn.jsx";
import NewChatDialog from "../components/NewChatDialog.jsx";

export default function ChatWorkspace() {
  const { chatId } = useParams();
  const navigate = useNavigate();
  const compact = useIsCompact();

  const { chats, openChat, closeChat } = useChats();
  const [newChatOpen, setNewChatOpen] = useState(false);

  const activeChat = useMemo(
    () => chats.find((chat) => chat._id === chatId) || null,
    [chats, chatId],
  );

  const chatActionsRef = useRef({ openChat, closeChat });

  useEffect(() => {
    chatActionsRef.current = { openChat, closeChat };
  });

  useEffect(() => {
    const actions = chatActionsRef.current;
    if (!chatId) {
      actions.closeChat();
      return undefined;
    }
    actions.openChat(chatId);
    return () => actions.closeChat();
  }, [chatId]);

  const handleSelectChat = useCallback(
    (nextId) => {
      navigate(`/chat/${nextId}`);
    },
    [navigate],
  );

  const handleBack = useCallback(() => {
    navigate("/");
  }, [navigate]);

  const panelOpen = compact ? Boolean(chatId) : true;

  return (
    <div className="app-shell">
      <AppRail onOpenProfile={() => navigate("/profile")} />

      <ConversationColumn
        activeChatId={chatId || null}
        onSelectChat={handleSelectChat}
        onNewChat={() => setNewChatOpen(true)}
      />

      <div style={{ display: "contents" }}>
        <ChatPanel
          chat={activeChat}
          compact={compact}
          mobileOpen={panelOpen}
          onBack={handleBack}
          onChatClosed={() => navigate("/")}
        />
      </div>

      <NewChatDialog
        open={newChatOpen}
        onClose={() => setNewChatOpen(false)}
        onCreated={(chat) => handleSelectChat(chat._id)}
      />
    </div>
  );
}
