import { buildSchema, graphql } from "graphql";
import { typeDefs } from "../graphql/schema";
import { resolvers } from "../graphql/resolvers";

const schema = buildSchema(typeDefs);
const rootValue = (resolvers as { Query: Record<string, unknown> }).Query;

// GET /api/graphql?query={catalog{categories}} — удобно для браузера
export default defineEventHandler(async (event) => {
  const q = getQuery(event);
  const query = typeof q.query === "string" ? q.query : undefined;

  if (!query) {
    return {
      status: "ok",
      message: "GraphQL API: POST /api/graphql { query, variables } или GET ?query={...}",
      hint: "Пример GET: /api/graphql?query={ catalog { categories } }"
    };
  }

  return await graphql({
    schema,
    source: query,
    rootValue,
    variableValues: {}
  });
});
