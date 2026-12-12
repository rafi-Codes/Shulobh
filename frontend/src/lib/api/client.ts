import { env } from "@/lib/env";
import { useSessionStore } from "@/store/session.store";

export class ApiError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly status: number,
    public readonly details: Record<string, unknown> = {},
  ) {
    super(message);
    this.name = "ApiError";
  }
}

type ApiErrorPayload = {
  code?: string;
  message?: string;
  details?: Record<string, unknown>;
};

export async function apiRequest<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  if (!env.NEXT_PUBLIC_API_URL) {
    throw new ApiError(
      "API_NOT_CONFIGURED",
      "The API URL is not configured.",
      0,
    );
  }

  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), 15_000);
  try {
    const isFormData = init.body instanceof FormData;
    const response = await fetch(`${env.NEXT_PUBLIC_API_URL}${path}`, {
      ...init,
      headers: {
        Accept: "application/json",
        ...(!isFormData ? { "Content-Type": "application/json" } : {}),
        ...(useSessionStore.getState().accessToken
          ? { Authorization: `Bearer ${useSessionStore.getState().accessToken}` }
          : {}),
        ...init.headers,
      },
      signal: controller.signal,
    });
    const payload = await response.json().catch(() => null) as T | ApiErrorPayload | null;
    if (!response.ok) {
      const errorPayload = payload as ApiErrorPayload | null;
      throw new ApiError(
        errorPayload?.code ?? "REQUEST_FAILED",
        errorPayload?.message ?? "The request failed.",
        response.status,
        errorPayload?.details ?? {},
      );
    }
    return payload as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new ApiError("REQUEST_TIMEOUT", "The request timed out.", 0);
    }
    throw new ApiError("NETWORK_ERROR", "The network is unavailable.", 0);
  } finally {
    window.clearTimeout(timeout);
  }
}
