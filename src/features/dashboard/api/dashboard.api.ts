
import { apiClient } from "../../../lib/api/client";

import type { ProgressOverview } from "../types/dashboard.types";

export const dashboardApi = {
  getOverview: async (
    recentLimit = 10,
  ): Promise<ProgressOverview> => {
    const { data } = await apiClient.get<ProgressOverview>(
      "/progress/overview",
      {
        params: {
          recent_limit: recentLimit,
        },
      },
    );

    return data;
  },
};
