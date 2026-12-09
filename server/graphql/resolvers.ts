import { catalog } from "./catalog";

export const resolvers = {
  Query: {
    catalog: () => catalog,
  },
};
