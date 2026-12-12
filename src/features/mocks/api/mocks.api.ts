import { apiClient } from "../../../lib/api/client";

import type {
  MockAnswerSubmit,
  MockCreateRequest,
  MockSessionResponse,
  MockSessionResultResponse,
} from "../types/mock.types";

export const mocksApi = {
  create: async (
    payload: MockCreateRequest,
  ): Promise<MockSessionResponse> => {
    const { data } = await apiClient.post<MockSessionResponse>(
      "/mocks/",
      payload,
    );

    return data;
  },

  getById: async (
    sessionId: number,
  ): Promise<MockSessionResponse> => {
    const { data } = await apiClient.get<MockSessionResponse>(
      `/mocks/${sessionId}`,
    );

    return data;
  },

  submitAnswer: async (
    sessionId: number,
    sessionQuestionId: number,
    payload: MockAnswerSubmit,
  ): Promise<void> => {
    await apiClient.post(
      `/mocks/${sessionId}/questions/${sessionQuestionId}/submit`,
      payload,
    );
  },

  complete: async (sessionId: number): Promise<void> => {
    await apiClient.post(`/mocks/${sessionId}/complete`);
  },

  getResult: async (
    sessionId: number,
  ): Promise<MockSessionResultResponse> => {
    const { data } =
      await apiClient.get<MockSessionResultResponse>(
        `/mocks/${sessionId}/result`,
      );

    return data;
  },
};