import type { StrapiResult } from "./io";

export const notFound = () => new Response("Not Found", { status: 404 });
export const unknownError = () => new Response("Unknown", { status: 500 });

export function foundOrThrow<T>(result: StrapiResult<T>): T {
  switch (result.kind) {
    case "found":
      return result.value;
    case "missing":
      throw notFound();
    case "invalid":
      console.error(result.reason);
      throw unknownError();
  }
}

export function foundOrNull<T>(result: StrapiResult<T>): T | null {
  return result.kind === "missing" ? null : foundOrThrow(result);
}
