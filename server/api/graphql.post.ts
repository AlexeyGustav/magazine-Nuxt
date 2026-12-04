import { buildSchema, graphql } from "graphql";
import { typeDefs } from "../graphql/schema";
import { resolvers } from "../graphql/resolvers";

const schema = buildSchema(typeDefs);
const rootValue = (resolvers as { Query: Record<string, unknown> }).Query;

// POST /api/graphql с телом { query, variables }
export default defineEventHandler(async (event) => {
  const body = await readBody<{ query?: string; variables?: Record<string, unknown> }>(event);

  if (!body?.query) {
    throw createError({ statusCode: 400, statusMessage: "Missing query" });
  }

  return await graphql({
    schema,
    source: body.query,
    rootValue,
    variableValues: body.variables
  });
});
