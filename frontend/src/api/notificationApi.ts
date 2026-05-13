import axiosClient from "./axiosClient";

import { AppNotification } from "../types/notification";

export const notificationApi = {
  getMy: () =>
    axiosClient.get<AppNotification[]>("/notifications"),

  countUnread: () =>
    axiosClient.get<number>("/notifications/unread/count"),

  markRead: (id: number) =>
    axiosClient.patch(`/notifications/${id}/read`),

  readAll: () =>
    axiosClient.patch("/notifications/read-all"),
};
