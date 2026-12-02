import type { Environment } from "../internal/auth/types.ts";
import type { PublishedContentOptions } from "../internal/content/types.ts";

export function gameScope(projectId: string, environment: Environment): string {
  return `/game/${encodeURIComponent(projectId)}/${environment}`;
}

function dataPathSegment(value: string): string {
  if (!value || value === "." || value === "..") {
    throw new Error("invalid_data_path_segment");
  }
  return encodeURIComponent(value);
}

export function gameDataCollectionPath(collection: string): string {
  return `/game/data/collections/${dataPathSegment(collection)}`;
}

export function gameDataRowPath(collection: string, row: string): string {
  return `${gameDataCollectionPath(collection)}/rows/${dataPathSegment(row)}`;
}

export function publishedContentPath(
  kind: "chart" | "notice",
  options: PublishedContentOptions,
  key?: string,
): string {
  const query = new URLSearchParams();
  if (options.locale !== undefined) query.set("locale", options.locale);
  if (options.fallbackLocale !== undefined) {
    query.set("fallback_locale", options.fallbackLocale);
  }
  if (key !== undefined) query.set("key", key);
  else if (options.cursor !== undefined) query.set("cursor", options.cursor);
  const params = query.toString();
  return "/game/content/" + kind + (params ? "?" + params : "");
}
