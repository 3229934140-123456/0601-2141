import { BaseModel } from '../db/base-model';

export enum TimelineEventType {
  CREATED = 'created',
  STATUS_CHANGED = 'status_changed',
  LEVEL_CHANGED = 'level_changed',
  LOCATION_UPDATED = 'location_updated',
  TASK_CREATED = 'task_created',
  TASK_COMPLETED = 'task_completed',
  RESOURCE_REQUESTED = 'resource_requested',
  RESOURCE_ALLOCATED = 'resource_allocated',
  NOTIFICATION_SENT = 'notification_sent',
  ACK_RECEIVED = 'ack_received',
  PHOTO_UPLOADED = 'photo_uploaded',
  INJURY_REPORTED = 'injury_reported',
  PERSON_ASSIGNED = 'person_assigned',
  PORT_RESTRICTION = 'port_restriction',
  ESCALATION = 'escalation',
  COMMENT = 'comment',
  CLOSED = 'closed',
  OTHER = 'other'
}

export interface IncidentTimelineAttributes {
  id?: number;
  incident_id: number;
  event_type: TimelineEventType;
  event_title: string;
  event_description?: string;
  operator_name: string;
  operator_org: string;
  operator_role?: string;
  metadata?: string;
  occurred_at: Date;
  created_at?: Date;
}

export class IncidentTimeline extends BaseModel<IncidentTimelineAttributes> {
  protected static tableName = 'incident_timeline';

  public id!: number;
  public incident_id!: number;
  public event_type!: TimelineEventType;
  public event_title!: string;
  public event_description?: string;
  public operator_name!: string;
  public operator_org!: string;
  public operator_role?: string;
  public metadata?: string;
  public occurred_at!: Date;
  public created_at!: Date;
}

export default IncidentTimeline;
