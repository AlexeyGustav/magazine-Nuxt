import { catalog } from "../../graphql/catalog";

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)

  if (!session.user || (session.user as { role?: string }).role !== 'admin') {
    throw createError({
      statusCode: 403,
      statusMessage: 'Доступ запрещён: требуются права администратора',
    });
  }

  return catalog.products
});
