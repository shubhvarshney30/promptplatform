import type { User } from "./user";

/**
 * Notification types
 */
export type NotificationType =
    | "like"
    | "comment"
    | "follow"
    | "mention"
    | "system";

/**
 * Notification entity types
 */
export type NotificationEntityType = "post" | "comment" | "user";

/**
 * Notification type definition
 */
export interface Notification {
    id: string;
    user_id: string;
    notification_type: NotificationType;
    actor_id?: string | null;
    entity_type?: NotificationEntityType | null;
    entity_id?: string | null;
    content?: string | null;
    is_read: boolean;
    created_at: string;

    // Joined fields
    actor?: User;
}
