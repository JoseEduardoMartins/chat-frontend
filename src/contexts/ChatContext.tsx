"use client";

import { API_URL, errorMessages, getToken } from "@/config/http";
import { User } from "@/services/auth";
import { chatApi, Conversation, Message } from "@/services/chat";
import { useRouter } from "next/navigation";
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
} from "react";
import { toast } from "react-toastify";
import { io, Socket } from "socket.io-client";
import { AuthContext, SESSION_EXPIRED } from "./AuthContext";
import { chatReducer, ChatState, initialChatState } from "./chatReducer";

type ChatContextType = ChatState & {
  me: User;
  setActive: (id: number | null) => void;
  refresh: () => Promise<void>;
  loadMessages: (id: number) => Promise<void>;
  loadOlder: (id: number) => Promise<void>;
  send: (id: number, content: string) => Promise<void>;
  editMessage: (message: Message, content: string) => Promise<void>;
  deleteMessage: (message: Message) => Promise<void>;
  markRead: (id: number, force?: boolean) => void;
  openDirect: (userId: number) => Promise<void>;
  createRoom: (data: { name: string; description?: string }) => Promise<void>;
  joinRoom: (id: number) => Promise<Conversation | undefined>;
  leaveRoom: (id: number) => Promise<void>;
  setTyping: (id: number, isTyping: boolean) => void;
  watch: (id: number) => () => void;
  upsert: (conversation: Conversation) => void;
};

export const ChatContext = createContext({} as ChatContextType);

export const useChat = () => useContext(ChatContext);

const notify = (error: unknown) =>
  errorMessages(error).forEach((message) => toast(message, { type: "error" }));

const isVisible = () =>
  typeof document === "undefined" || document.visibilityState === "visible";

export function ChatProvider({ me, children }: { me: User; children: ReactNode }) {
  const router = useRouter();
  const { signOut } = useContext(AuthContext);
  const [state, dispatch] = useReducer(chatReducer, initialChatState);

  const stateRef = useRef(state);
  stateRef.current = state;
  const socketRef = useRef<Socket | null>(null);
  const readTimers = useRef<Record<number, ReturnType<typeof setTimeout>>>({});

  const refresh = useCallback(async () => {
    try {
      dispatch({ type: "conversations", list: await chatApi.listMine() });
    } catch (error) {
      notify(error);
    }
  }, []);

  /** force: a mensagem acabou de chegar com a conversa aberta (contador local 0). */
  const markRead = useCallback((id: number, force = false) => {
    const conversation = stateRef.current.conversations.find((c) => c.id === id);
    if (!conversation?.isMember) return;
    if (!force && !conversation.unreadCount) return;

    // Agrupa várias mensagens seguidas em uma chamada só.
    clearTimeout(readTimers.current[id]);
    readTimers.current[id] = setTimeout(() => {
      dispatch({ type: "patch", id, changes: { unreadCount: 0 } });
      chatApi.markRead(id).catch(() => undefined);
    }, 300);
  }, []);

  const loadMessages = useCallback(async (id: number) => {
    try {
      const page = await chatApi.messages(id);
      dispatch({ type: "page", id, page, mode: "replace" });
    } catch (error) {
      notify(error);
    }
  }, []);

  // ------------------------------------------------------------ tempo real
  useEffect(() => {
    refresh();

    const socket = io(`${API_URL}/chat`, {
      auth: (cb) => cb({ token: getToken() }),
      transports: ["websocket"],
    });
    socketRef.current = socket;
    let firstConnect = true;

    socket.on("connect", () => {
      dispatch({ type: "connected", connected: true });
      if (firstConnect) {
        firstConnect = false;
        return;
      }
      // Voltou depois de cair: busca o que chegou enquanto estava fora.
      refresh();
      const active = stateRef.current.activeId;
      if (active) loadMessages(active);
    });

    socket.on("disconnect", () =>
      dispatch({ type: "connected", connected: false })
    );

    socket.on("auth:error", () => {
      toast(SESSION_EXPIRED, { type: "info", toastId: SESSION_EXPIRED });
      signOut();
    });

    socket.on("message:new", (message: Message) => {
      const { conversations, activeId } = stateRef.current;
      const mine = message.sender.id === me.id;
      const known = conversations.some((c) => c.id === message.conversationId);
      const viewing = activeId === message.conversationId && isVisible();

      dispatch({ type: "message", message, countUnread: !mine && !viewing });

      // Primeira mensagem de uma conversa privada nova: busca a lista.
      if (!known && activeId !== message.conversationId) refresh();
      if (viewing && !mine) markRead(message.conversationId, true);
    });

    socket.on("message:updated", (message: Message) =>
      dispatch({ type: "messageUpdated", message })
    );

    socket.on("conversation:upsert", (conversation: Conversation) =>
      dispatch({ type: "upsert", conversation })
    );

    socket.on("conversation:removed", ({ conversationId }) =>
      dispatch({ type: "remove", id: conversationId })
    );

    socket.on("conversation:members", ({ conversationId, memberCount }) =>
      dispatch({ type: "patch", id: conversationId, changes: { memberCount } })
    );

    socket.on("conversation:read", ({ conversationId, unreadCount }) =>
      dispatch({ type: "patch", id: conversationId, changes: { unreadCount } })
    );

    socket.on("typing", ({ conversationId, user, isTyping }) =>
      dispatch({
        type: "typing",
        conversationId,
        userId: user.id,
        name: user.name,
        isTyping,
      })
    );

    socket.on("presence:list", ({ userIds }) =>
      dispatch({ type: "presence", userIds })
    );
    socket.on("presence:online", ({ userId }) =>
      dispatch({ type: "online", userId, online: true })
    );
    socket.on("presence:offline", ({ userId }) =>
      dispatch({ type: "online", userId, online: false })
    );

    const expire = setInterval(
      () => dispatch({ type: "expireTyping", now: Date.now() }),
      1000
    );

    const onVisible = () => {
      const active = stateRef.current.activeId;
      if (isVisible() && active) markRead(active);
    };
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      clearInterval(expire);
      document.removeEventListener("visibilitychange", onVisible);
      socket.disconnect();
      socketRef.current = null;
    };
  }, [me.id, refresh, loadMessages, markRead, signOut]);

  // Não lidas no título da aba, para quem está em outra aba.
  const unreadTotal = state.conversations.reduce((sum, c) => sum + c.unreadCount, 0);
  useEffect(() => {
    document.title = unreadTotal ? `(${unreadTotal}) Chat` : "Chat";
    return () => {
      document.title = "Chat";
    };
  }, [unreadTotal]);

  // ------------------------------------------------------------------ ações
  // Estáveis entre renderizações (só usam dispatch e refs), para servirem de
  // dependência de efeitos sem disparar de novo a cada mensagem.
  type Actions = Omit<ChatContextType, keyof ChatState | "me">;
  const actions = useMemo<Actions>(
    () => ({
      refresh,
      loadMessages,
      markRead,

      setActive: (id) => dispatch({ type: "active", id }),

      upsert: (conversation) => dispatch({ type: "upsert", conversation }),

      loadOlder: async (id) => {
        const first = stateRef.current.messages[id]?.items[0];
        if (!first) return;
        try {
          const page = await chatApi.messages(id, first.id);
          dispatch({ type: "page", id, page, mode: "prepend" });
        } catch (error) {
          notify(error);
        }
      },

      send: async (id, content) => {
        const message = await chatApi.send(id, content);
        dispatch({ type: "message", message, countUnread: false });
      },

      editMessage: async (message, content) => {
        try {
          const updated = await chatApi.editMessage(message.id, content);
          dispatch({ type: "messageUpdated", message: updated });
        } catch (error) {
          notify(error);
        }
      },

      deleteMessage: async (message) => {
        try {
          await chatApi.deleteMessage(message.id);
          dispatch({
            type: "messageUpdated",
            message: { ...message, content: null, deletedAt: new Date().toISOString() },
          });
        } catch (error) {
          notify(error);
        }
      },

      openDirect: async (userId) => {
        try {
          const conversation = await chatApi.openDirect(userId);
          dispatch({ type: "upsert", conversation });
          router.push(`/chat/${conversation.id}`);
        } catch (error) {
          notify(error);
        }
      },

      createRoom: async (data) => {
        const conversation = await chatApi.createPublic(data);
        dispatch({ type: "upsert", conversation });
        router.push(`/chat/${conversation.id}`);
      },

      joinRoom: async (id) => {
        try {
          const conversation = await chatApi.join(id);
          dispatch({ type: "upsert", conversation });
          return conversation;
        } catch (error) {
          notify(error);
        }
      },

      leaveRoom: async (id) => {
        try {
          await chatApi.leave(id);
          dispatch({ type: "remove", id });
          router.push("/chat");
        } catch (error) {
          notify(error);
        }
      },

      setTyping: (id, isTyping) =>
        socketRef.current?.emit("typing", { conversationId: id, isTyping }),

      watch: (id) => {
        const socket = socketRef.current;
        socket?.emit("conversation:watch", { conversationId: id });
        return () => socket?.emit("conversation:unwatch", { conversationId: id });
      },
    }),
    [refresh, loadMessages, markRead, router]
  );

  const value = useMemo<ChatContextType>(
    () => ({ ...state, me, ...actions }),
    [state, me, actions]
  );

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}
