import { AuthProvider } from "../core/auth/AuthProvider.jsx";
import { RealtimeProvider } from "../core/realtime/RealtimeProvider.jsx";
import { ChatProvider } from "../features/chat/context/ChatProvider.jsx";
import { FriendsProvider } from "../features/friends/context/FriendsProvider.jsx";
import { ToastProvider } from "../shared/components/ToastProvider.jsx";

export default function AppProviders({ children }) {
  return (
    <ToastProvider>
      <AuthProvider>
        <RealtimeProvider>
          <FriendsProvider>
            <ChatProvider>{children}</ChatProvider>
          </FriendsProvider>
        </RealtimeProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
