import { catalog } from "../../../graphql/catalog";
import type { Product } from "../../../graphql/types";

type ProductUpdates = Partial<Pick<Product, "title" | "description" | "text" | "price" | "newPrice" | "material" | "color" | "style" | "additional">>;

export default defineEventHandler(async (event) => {
  const session = await getUserSession(event)

  if (!session.user || (session.user as { role?: string }).role !== 'admin') {
    throw createError({
      statusCode: 403,
      statusMessage: 'Доступ запрещён: требуются права администратора',
    });
  }

  const id = Number(getRouterParam(event, "id"));
  const product = catalog.products.find((item) => item.id === id);

  if (!product) {
    throw createError({ statusCode: 404, statusMessage: "Товар не найден" });
  }

  const updates = await readBody<ProductUpdates>(event);

  if (updates.title !== undefined && !updates.title.trim()) {
    throw createError({ statusCode: 400, statusMessage: "Название категории не может быть пустым" });
  }
  if (updates.description !== undefined && !updates.description.trim()) {
    throw createError({ statusCode: 400, statusMessage: "Название товара не может быть пустым" });
  }
  if (updates.price !== undefined && (!Number.isFinite(updates.price) || updates.price < 0)) {
    throw createError({ statusCode: 400, statusMessage: "Цена должна быть неотрицательным числом" });
  }

  Object.assign(product, updates);

  if (updates.price !== undefined) {
    product.newPrice = `${new Intl.NumberFormat("ru-RU").format(updates.price)} ₽`;
  }

  return product;
});
