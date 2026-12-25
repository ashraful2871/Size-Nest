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
