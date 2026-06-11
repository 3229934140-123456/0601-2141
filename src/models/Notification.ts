import { BaseModel } from '../db/base-model';

export enum NotificationType {
  INCIDENT_REPORTED = 'incident_reported',
  LEVEL_UPGRADE = 'level_upgrade',
  LEVEL_DOWNGRADE = 'level_downgrade',
  STATUS_CHANGE = 'status_change',
  TASK_ASSIGNED = 'task_assigned',
  TASK_OVERDUE = 'task_overdue',
  RESOURCE_REQUEST = 'resource_request',
  PORT_RESTRICTION = 'port_restriction',
  ESCALATION = 'escalation',
  INJURY_REPORTED = 'injury_reported',
  INCIDENT_CLOSED = 'incident_closed',
  GENERAL = 'general'
}

export enum NotificationChannel {
  SYSTEM = 'system',
  EMAIL = 'email',
  SMS = 'sms',
  WECHAT = 'wechat',
  PHONE = 'phone',
  APP_PUSH = 'app_push'
}

export enum NotificationStatus {
  PENDING = 'pending',
  SENT = 'sent',
  DELIVERED = 'delivered',
  FAILED = 'failed'
}

export interface NotificationAttributes {
  id?: number;
  incident_id?: number;
  task_id?: number;
  resource_request_id?: number;
  notification_no: string;
  type: NotificationType;
  channel: NotificationChannel;
  title: string;
  content: string;
  priority: 'critical' | 'high' | 'normal' | 'low';
  sender_name: string;
  sender_org: string;
  recipient_name: string;
  recipient_org: string;
  recipient_contact?: string;
  sent_at?: Date;
  status: NotificationStatus;
  fail_reason?: string;
  ack_required: boolean;
  acked?: boolean;
  acked_at?: Date;
  acked_by?: string;
  ack_comments?: string;
  created_at?: Date;
}

export class Notification extends BaseModel<NotificationAttributes> {
  protected static tableName = 'notification';

  public id!: number;
  public incident_id?: number;
  public task_id?: number;
  public resource_request_id?: number;
  public notification_no!: string;
  public type!: NotificationType;
  public channel!: NotificationChannel;
  public title!: string;
  public content!: string;
  public priority!: 'critical' | 'high' | 'normal' | 'low';
  public sender_name!: string;
  public sender_org!: string;
  public recipient_name!: string;
  public recipient_org!: string;
  public recipient_contact?: string;
  public sent_at?: Date;
  public status!: NotificationStatus;
  public fail_reason?: string;
  public ack_required!: boolean;
  public acked?: boolean;
  public acked_at?: Date;
  public acked_by?: string;
  public ack_comments?: string;
  public created_at!: Date;
}

export default Notification;
