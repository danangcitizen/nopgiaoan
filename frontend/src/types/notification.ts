export interface AppNotification {
  id: number;
  title: string;
  content: string;
  isRead: boolean;
  refType?: string;
  refId?: number;
  createdAt: string;
}