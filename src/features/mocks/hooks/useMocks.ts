import { useQuery } from "@tanstack/react-query";

import { mocksApi } from "../api/mocks.api";

export const mockKeys = {
  all: ["mocks"] as const,

  detail: (sessionId: number) =>
    [...mockKeys.all, "detail", sessionId] as const,

  result: (sessionId: number) =>
    [...mockKeys.all, "result", sessionId] as const,
};

export function useMockSession(
  sessionId: number,
  enabled = true,
) {
  return useQuery({
    queryKey: mockKeys.detail(sessionId),
    queryFn: () => mocksApi.getById(sessionId),
    enabled,
  });
}

export function useMockResult(
  sessionId: number,
  enabled = true,
) {
  return useQuery({
    queryKey: mockKeys.result(sessionId),
    queryFn: () => mocksApi.getResult(sessionId),
    enabled,
  });
}