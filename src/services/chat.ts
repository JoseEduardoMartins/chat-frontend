import { http } from "@/config/http";
import { User } from "./auth";

export type ConversationType = "public" | "direct";

export type Message = {
  id: number;
  conversationId: number;
  content: string | null;
  sender: { id: number; name: string };
  createdAt: string;
  editedAt: string | null;
  deletedAt: string | null;
};

export type Conversation = {
  id: number;
  type: ConversationType;
  name: string;
  description: string | null;
  createdAt: string;
  lastMessageAt: string | null;
  memberCount: number;
  isMember: boolean;
  role: "owner" | "member" | null;
  unreadCount: number;
  otherUser: User | null;
  lastMessage: Message | null;
};

export type ConversationDetail = Conversation & {
  members: (User & { role: "owner" | "member" })[];
};

export type MessagePage = { items: Message[]; hasMore: boolean };

export const chatApi = {
  listMine: async () =>
    (await http.get<Conversation[]>("/conversations")).data,

  listPublic: async (search?: string) =>
    (
      await http.get<Conversation[]>("/conversations/public", {
        params: { search: search || undefined },
      })
    ).data,

  createPublic: async (body: { name: string; description?: string }) =>
    (await http.post<Conversation>("/conversations/public", body)).data,

  openDirect: async (userId: number) =>
    (await http.post<Conversation>("/conversations/direct", { userId })).data,

  detail: async (id: number) =>
    (await http.get<ConversationDetail>(`/conversations/${id}`)).data,

  join: async (id: number) =>
    (await http.post<Conversation>(`/conversations/${id}/join`)).data,

  leave: async (id: number) => {
    await http.post(`/conversations/${id}/leave`);
  },

  messages: async (id: number, before?: number) =>
    (
      await http.get<MessagePage>(`/conversations/${id}/messages`, {
        params: { before, limit: 50 },
      })
    ).data,

  send: async (id: number, content: string) =>
    (await http.post<Message>(`/conversations/${id}/messages`, { content }))
      .data,

  markRead: async (id: number) => {
    await http.post(`/conversations/${id}/read`);
  },

  editMessage: async (id: number, content: string) =>
    (await http.patch<Message>(`/messages/${id}`, { content })).data,

  deleteMessage: async (id: number) => {
    await http.delete(`/messages/${id}`);
  },

  searchUsers: async (search: string) =>
    (await http.get<User[]>("/users", { params: { search } })).data,
};
