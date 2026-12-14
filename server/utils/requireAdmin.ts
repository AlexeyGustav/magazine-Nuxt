import type { H3Event } from "h3";

export async function requireAdmin(event: H3Event) {
  const session = await getUserSession(event);

  if (!session.user || (session.user as { role?: string }).role !== "admin") {
    throw createError({
      statusCode: 403,
      statusMessage: "Доступ запрещён: требуются права администратора",
    });
  }

  return session.user;
}
