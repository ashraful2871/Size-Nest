import { authenticate } from "./shopify.server";

type AdminApi = Awaited<ReturnType<typeof authenticate.admin>>["admin"];
type MetaobjectField = { key: string; value: string };

const NAMESPACE = "$app";
const KEY = "size_chart";

function chunk<T>(items: T[], size: number): T[][] {
  const groups: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    groups.push(items.slice(i, i + size));
  }

  return groups;
}

const notFound = () => new Response("Size chart not found", { status: 404 });

type GraphqlError = { path?: unknown[]; extensions?: { code?: string } };

function isMetaobjectAccessDenied(error: unknown) {
  const errors: GraphqlError[] | undefined = (
    error as { body?: { errors?: { graphQLErrors?: GraphqlError[] } } } | null
  )?.body?.errors?.graphQLErrors;

  return (
    Array.isArray(errors) &&
    errors.length > 0 &&
    errors.every(
      (e) =>
        e.extensions?.code === "ACCESS_DENIED" && e.path?.[0] === "metaobject",
    )
  );
}

export async function requireSizeChartGid(
  admin: AdminApi,
  numericId: string | undefined,
): Promise<string> {
  if (!numericId || !/^\d+$/.test(numericId)) throw notFound();

  const gid = `gid://shopify/Metaobject/${numericId}`;

  let json;
  try {
    const response = await admin.graphql(
      `#graphql
      query SizeChartOwnership($id: ID!) {
        metaobject(id: $id) { type }
        metaobjects(type: "$app:size_chart", first: 1) { nodes { type } }
      }`,
      { variables: { id: gid } },
    );
    json = await response.json();
  } catch (error) {
    if (isMetaobjectAccessDenied(error)) throw notFound();
    throw error;
  }

  const type: string | undefined = json.data?.metaobject?.type;
  const sizeChartType: string | undefined =
    json.data?.metaobjects?.nodes?.[0]?.type;

  if (!type || type !== sizeChartType) throw notFound();

  return gid;
}

export async function syncProductAssignments(
  admin: AdminApi,
  chartGid: string,
  previousIds: string[],
  selectedIds: string[],
): Promise<string | null> {
  const toAdd = selectedIds.filter((id) => !previousIds.includes(id));
  const toRemove = previousIds.filter((id) => !selectedIds.includes(id));

  for (const group of chunk(toAdd, 25)) {
    const response = await admin.graphql(
      `#graphql
      mutation AssignSizeChart($metafields: [MetafieldsSetInput!]!) {
        metafieldsSet(metafields: $metafields) {
          userErrors { field message }
        }
      }`,
      {
        variables: {
          metafields: group.map((ownerId) => ({
            ownerId,
            namespace: NAMESPACE,
            key: KEY,
            type: "metaobject_reference",
            value: chartGid,
          })),
        },
      },
    );
    const json = await response.json();
    const errors = json.data?.metafieldsSet?.userErrors ?? [];
    if (errors.length > 0) {
      return errors.map((e: { message: string }) => e.message).join(", ");
    }
  }

  for (const group of chunk(toRemove, 25)) {
    const response = await admin.graphql(
      `#graphql
      mutation UnassignSizeChart($metafields: [MetafieldIdentifierInput!]!) {
        metafieldsDelete(metafields: $metafields) {
          userErrors { field message }
        }
      }`,
      {
        variables: {
          metafields: group.map((ownerId) => ({
            ownerId,
            namespace: NAMESPACE,
            key: KEY,
          })),
        },
      },
    );
    const json = await response.json();
    const errors = json.data?.metafieldsDelete?.userErrors ?? [];
    if (errors.length > 0) {
      return errors.map((e: { message: string }) => e.message).join(", ");
    }
  }

  return null;
}

export async function createSizeChart(
  admin: AdminApi,
  fields: MetaobjectField[],
): Promise<{ id?: string; error?: string }> {
  const response = await admin.graphql(
    `#graphql
    mutation CreateSizeChart($metaobject: MetaobjectCreateInput!) {
      metaobjectCreate(metaobject: $metaobject) {
        metaobject { id }
        userErrors { field message }
      }
    }`,
    { variables: { metaobject: { type: "$app:size_chart", fields } } },
  );
  const json = await response.json();
  const userErrors = json.data?.metaobjectCreate?.userErrors ?? [];
  if (userErrors.length > 0) {
    return {
      error: userErrors.map((e: { message: string }) => e.message).join(", "),
    };
  }
  return { id: json.data?.metaobjectCreate?.metaobject?.id };
}
