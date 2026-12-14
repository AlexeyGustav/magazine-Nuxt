import { catalog } from "../../graphql/catalog";

export default defineEventHandler(async (event) => {
  await requireAdmin(event);

  return catalog.products
});
