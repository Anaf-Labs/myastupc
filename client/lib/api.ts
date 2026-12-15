// lib/api.ts — one place for every fetch call. Every endpoint answers { success, message, body? }.
//
//   import { api, ApiError } from "@/lib/api";
//
//   const res = await api.get<{ students: Student[] }>("/api/admin/students", { search: "abel" });
//   res.body.students   // the data      res.message   // the server's message
//
//   await api.post<{ student: Student; credentials: Creds }>("/api/admin/students", values);
//   await api.patch(`/api/admin/devices/${id}`, { status: "LOST" });   // no body expected: res.body is undefined
//
// If the server answers success:false (or any HTTP error), api() throws an ApiError whose message is the server's message.
import type { ApiResponse } from "./api-types";

export class ApiError extends Error {
  status: number; // HTTP status, or 0 if the request never reached the server
  data: unknown;  // the response body (if any)
  constructor(message: string, status: number, data?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

/** Turns anything that was thrown into text you can show the user. */
export function errorMessage(e: unknown, fallback = "Something went wrong. Please try again."): string {
  return e instanceof ApiError && e.message ? e.message : fallback;
}

/** What you get back when the call worked. B describes `body` (leave it out when the endpoint returns none). */
export type ApiSuccess<B = undefined> = { success: true; message: string; data: B };

type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
type Query = Record<string, string | number | boolean | null | undefined>;

export interface ApiOptions {
  method?: Method;
  body?: unknown;      // plain objects are sent as JSON; FormData is sent as is
  query?: Query;       // becomes ?a=1&b=2 (empty values are skipped)
  headers?: Record<string, string>;
  signal?: AbortSignal;
  token?: string | null; // send this Bearer token. null = send none. Leave out to use the global token getter (if set)
}

// Optional: attach the Clerk session token to every call (see components/ApiAuth.tsx).
// Not needed when calling your own Next.js routes, because the Clerk cookie is sent automatically.
type TokenGetter = () => Promise<string | null | undefined>;
let tokenGetter: TokenGetter | null = null;
export const setApiTokenGetter = (fn: TokenGetter | null) => { tokenGetter = fn; };

// Leave empty to call your own Next.js server.
// Set it to a full origin (e.g. https://api.example.com) when the API lives elsewhere.
const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "";

const isEnvelope = (d: unknown): d is ApiResponse<unknown> =>
  !!d && typeof d === "object" && typeof (d as { success?: unknown }).success === "boolean" && typeof (d as { message?: unknown }).message === "string";

const fallbackMessage = (res: Response) =>
  res.status === 401 ? "Please sign in again." : res.status === 403 ? "You don’t have permission to do that." : res.statusText || "Request failed";

export async function api<B = undefined>(path: string, { method, body, query, headers, signal, token }: ApiOptions = {}): Promise<ApiSuccess<B>> {
  const bearer = token !== undefined ? token : await tokenGetter?.().catch(() => null);

  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(query ?? {})) {
    if (v !== undefined && v !== null && v !== "") params.set(k, String(v));
  }
  const qs = params.toString();
  const url = `${BASE_URL}${path}${qs ? (path.includes("?") ? "&" : "?") + qs : ""}`;

  const isForm = typeof FormData !== "undefined" && body instanceof FormData;
  const hasBody = body !== undefined && body !== null;

  let res: Response;
  try {
    res = await fetch(url, {
      method: method ?? (hasBody ? "POST" : "GET"),
      headers: { Accept: "application/json", "ngrok-skip-browser-warning":"true", ...(bearer ? { Authorization: `Bearer ${bearer}` } : {}), ...(hasBody && !isForm ? { "Content-Type": "application/json" } : {}), ...headers },
      body: !hasBody ? undefined : isForm ? (body as FormData) : JSON.stringify(body),
      credentials: "same-origin", // sends the Clerk session cookie
      signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") throw err; // cancelled on purpose
    throw new ApiError("Could not reach the server. Check your connection and try again.", 0);
  }

  const isJson = res.headers.get("content-type")?.includes("application/json");
  const data: unknown = res.status === 204 ? undefined : isJson ? await res.json().catch(() => undefined) : await res.text().catch(() => undefined);

  if (isEnvelope(data)) {
    if (res.ok && data.success) return data as unknown as ApiSuccess<B>;
    throw new ApiError(data.message || fallbackMessage(res), res.status, data.data);
  }
  if (res.status === 204) return { success: true, message: "", data: undefined as B };
  // Not our envelope (for example an HTML error page from a proxy or the framework)
  throw new ApiError(res.ok ? "Unexpected response from the server." : fallbackMessage(res), res.status, data);
}

// Shorthands
api.get = <B = undefined>(path: string, query?: Query, opts?: Omit<ApiOptions, "method" | "query">) => api<B>(path, { ...opts, method: "GET", query });
api.post = <B = undefined>(path: string, body?: unknown, opts?: Omit<ApiOptions, "method" | "body">) => api<B>(path, { ...opts, method: "POST", body });
api.put = <B = undefined>(path: string, body?: unknown, opts?: Omit<ApiOptions, "method" | "body">) => api<B>(path, { ...opts, method: "PUT", body });
api.patch = <B = undefined>(path: string, body?: unknown, opts?: Omit<ApiOptions, "method" | "body">) => api<B>(path, { ...opts, method: "PATCH", body });
api.delete = <B = undefined>(path: string, opts?: Omit<ApiOptions, "method">) => api<B>(path, { ...opts, method: "DELETE" });