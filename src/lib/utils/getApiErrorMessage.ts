
import axios from "axios";

interface ApiErrorResponse {
  detail?: string | Array<{ msg?: string }>;
}

export function getApiErrorMessage(
  error: unknown,
  fallback: string,
): string {
  if (!axios.isAxiosError<ApiErrorResponse>(error)) {
    return fallback;
  }

  const detail = error.response?.data?.detail;

  if (typeof detail === "string") {
    return detail;
  }

  if (Array.isArray(detail)) {
    return detail
      .map((item) => item.msg)
      .filter(Boolean)
      .join(", ") || fallback;
  }

  if (!error.response) {
    return "Unable to connect to the server. Please try again.";
  }

  return fallback;
}
