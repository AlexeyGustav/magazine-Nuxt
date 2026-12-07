import { catalog } from "../../graphql/catalog";

export default defineEventHandler(() => catalog.products);
