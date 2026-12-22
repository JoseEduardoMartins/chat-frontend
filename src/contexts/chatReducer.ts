import { Conversation, Message, MessagePage } from "@/services/chat";

export type MessageState = { items: Message[]; hasMore: boolean };

export type TypingUser = { name: string; until: number };

export type ChatState = {
  loaded: boolean;
  connected: boolean;
  activeId: number | null;
  conversations: Conversation[];
  messages: Record<number, MessageState>;
  online: Record<number, true>;
  typing: Record<number, Record<number, TypingUser>>;
};

export const initialChatState: ChatState = {
  loaded: false,
  connected: false,
  activeId: null,
  conversations: [],
  messages: {},
  online: {},
  typing: {},
};

export type ChatAction =
  | { type: "conversations"; list: Conversation[] }
  | { type: "upsert"; conversation: Conversation }
  | { type: "remove"; id: number }
  | { type: "patch"; id: number; changes: Partial<Conversation> }
  | { type: "page"; id: number; page: MessagePage; mode: "replace" | "prepend" }
  | { type: "message"; message: Message; countUnread: boolean }
  | { type: "messageUpdated"; message: Message }
  | { type: "presence"; userIds: number[] }
  | { type: "online"; userId: number; online: boolean }
  | { type: "typing"; conversationId: number; userId: number; name: string; isTyping: boolean }
  | { type: "expireTyping"; now: number }
  | { type: "connected"; connected: boolean }
  | { type: "active"; id: number | null };

const activity = (c: Conversation) =>
  new Date(c.lastMessageAt ?? c.createdAt).getTime();

const sortByActivity = (list: Conversation[]) =>
  [...list].sort((a, b) => activity(b) - activity(a));

/** Junta mensagens por id, em ordem — o REST e o socket podem trazer a mesma. */
const mergeMessages = (current: Message[], incoming: Message[]) => {
  const byId = new Map(current.map((m) => [m.id, m]));
  incoming.forEach((m) => byId.set(m.id, m));
  return Array.from(byId.values()).sort((a, b) => a.id - b.id);
};

export function chatReducer(state: ChatState, action: ChatAction): ChatState {
  switch (action.type) {
    case "conversations":
      return { ...state, loaded: true, conversations: sortByActivity(action.list) };

    case "upsert": {
      const others = state.conversations.filter(
        (c) => c.id !== action.conversation.id
      );
      return {
        ...state,
        conversations: sortByActivity([...others, action.conversation]),
      };
    }

    case "remove":
      return {
        ...state,
        conversations: state.conversations.filter((c) => c.id !== action.id),
      };

    case "patch":
      return {
        ...state,
        conversations: state.conversations.map((c) =>
          c.id === action.id ? { ...c, ...action.changes } : c
        ),
      };

    case "page": {
      const current = state.messages[action.id];
      const items =
        action.mode === "prepend" && current
          ? mergeMessages(current.items, action.page.items)
          : action.page.items;
      return {
        ...state,
        messages: {
          ...state.messages,
          [action.id]: {
            items,
            hasMore: action.page.hasMore,
          },
        },
      };
    }

    case "message": {
      const { message } = action;
      const id = message.conversationId;
      const current = state.messages[id];
      const alreadyKnown = current?.items.some((m) => m.id === message.id);

      const messages = current
        ? {
            ...state.messages,
            [id]: { ...current, items: mergeMessages(current.items, [message]) },
          }
        : state.messages;

      const conversations = sortByActivity(
        state.conversations.map((c) =>
          c.id === id
            ? {
                ...c,
                lastMessage: message,
                lastMessageAt: message.createdAt,
                unreadCount:
                  action.countUnread && !alreadyKnown
                    ? c.unreadCount + 1
                    : c.unreadCount,
              }
            : c
        )
      );

      // Quem mandou a mensagem parou de digitar.
      const typingHere = { ...(state.typing[id] ?? {}) };
      delete typingHere[message.sender.id];

      return {
        ...state,
        messages,
        conversations,
        typing: { ...state.typing, [id]: typingHere },
      };
    }

    case "messageUpdated": {
      const { message } = action;
      const id = message.conversationId;
      const current = state.messages[id];
      return {
        ...state,
        messages: current
          ? {
              ...state.messages,
              [id]: {
                ...current,
                items: current.items.map((m) =>
                  m.id === message.id ? message : m
                ),
              },
            }
          : state.messages,
        conversations: state.conversations.map((c) =>
          c.id === id && c.lastMessage?.id === message.id
            ? { ...c, lastMessage: message }
            : c
        ),
      };
    }

    case "presence":
      return {
        ...state,
        online: Object.fromEntries(action.userIds.map((id) => [id, true])),
      };

    case "online": {
      const online = { ...state.online };
      if (action.online) online[action.userId] = true;
      else delete online[action.userId];
      return { ...state, online };
    }

    case "typing": {
      const here = { ...(state.typing[action.conversationId] ?? {}) };
      if (action.isTyping)
        here[action.userId] = { name: action.name, until: Date.now() + 5000 };
      else delete here[action.userId];
      return {
        ...state,
        typing: { ...state.typing, [action.conversationId]: here },
      };
    }

    case "expireTyping": {
      let changed = false;
      const typing: ChatState["typing"] = {};
      for (const [convId, users] of Object.entries(state.typing)) {
        const alive = Object.entries(users).filter(([, t]) => {
          const keep = t.until > action.now;
          if (!keep) changed = true;
          return keep;
        });
        typing[Number(convId)] = Object.fromEntries(alive);
      }
      return changed ? { ...state, typing } : state;
    }

    case "connected":
      return { ...state, connected: action.connected };

    case "active":
      return { ...state, activeId: action.id };
  }
}
