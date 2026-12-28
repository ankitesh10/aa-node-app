import { asc, count, countDistinct, desc, eq, gt, sql } from "drizzle-orm";
import { db } from "../../db/client.ts";
import { chat_messages } from "../../db/schema/chat-message.ts";
import { chat_sessions } from "../../db/schema/chat-session.ts";

type ListChatSessionsInput = {
  limit: number;
  offset: number;
  hideEmpty: boolean;
};

// A session is created before its first message is sent, so some never get any
// messages. The left join keeps those in the list unless hideEmpty is set.
export const listChatSessions = async ({
  limit,
  offset,
  hideEmpty,
}: ListChatSessionsInput) => {
  const [sessions, [{ total }]] = await Promise.all([
    db
      .select({
        id: chat_sessions.id,
        createdAt: chat_sessions.createdAt,
        messageCount: count(chat_messages.id),
        preview: sql<
          string | null
        >`left((array_agg(${chat_messages.message} order by ${chat_messages.createdAt}) filter (where ${chat_messages.role} = 'user'))[1], 200)`,
      })
      .from(chat_sessions)
      .leftJoin(chat_messages, eq(chat_messages.sessionId, chat_sessions.id))
      .groupBy(chat_sessions.id)
      .having(hideEmpty ? gt(count(chat_messages.id), 0) : undefined)
      .orderBy(desc(chat_sessions.createdAt), desc(chat_sessions.id))
      .limit(limit)
      .offset(offset),
    hideEmpty
      ? db
          .select({ total: countDistinct(chat_messages.sessionId) })
          .from(chat_messages)
      : db.select({ total: count() }).from(chat_sessions),
  ]);

  return { sessions, total };
};

export const getChatSessionWithMessages = async (sessionId: string) => {
  const [[session], messages] = await Promise.all([
    db
      .select({ id: chat_sessions.id, createdAt: chat_sessions.createdAt })
      .from(chat_sessions)
      .where(eq(chat_sessions.id, sessionId)),
    db
      .select({
        id: chat_messages.id,
        role: chat_messages.role,
        message: chat_messages.message,
        createdAt: chat_messages.createdAt,
      })
      .from(chat_messages)
      .where(eq(chat_messages.sessionId, sessionId))
      .orderBy(asc(chat_messages.createdAt)),
  ]);

  return session ? { session, messages } : null;
};
