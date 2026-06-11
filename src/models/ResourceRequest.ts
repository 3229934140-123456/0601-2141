import { BaseModel } from '../db/base-model';

export enum ResourceType {
  TUG_BOAT = 'tug_boat',
  MEDICAL = 'medical',
  FIRE_FIGHTING = 'fire_fighting',
  POLLUTION_CONTROL = 'pollution_control',
  SALVAGE = 'salvage',
  HELICOPTER = 'helicopter',
  COAST_GUARD = 'coast_guard',
  OTHER = 'other'
}

export enum ResourceRequestStatus {
  SUBMITTED = 'submitted',
  REVIEWING = 'reviewing',
  APPROVED = 'approved',
  ALLOCATED = 'allocated',
  DISPATCHED = 'dispatched',
  ARRIVED = 'arrived',
  IN_USE = 'in_use',
  COMPLETED = 'completed',
  REJECTED = 'rejected',
  CANCELLED = 'cancelled'
}

export interface ResourceRequestAttributes {
  id?: number;
  incident_id: number;
  request_no: string;
  resource_type: ResourceType;
  resource_sub_type?: string;
  quantity: number;
  urgency_level: 'immediate' | 'high' | 'normal' | 'low';
  title: string;
  description?: string;
  location_longitude?: number;
  location_latitude?: number;
  required_arrival_at?: Date;
  requester_name: string;
  requester_org: string;
  requester_contact: string;
  requested_at: Date;
  status: ResourceRequestStatus;
  reviewer_name?: string;
  reviewer_org?: string;
  reviewed_at?: Date;
  review_comments?: string;
  allocated_resource?: string;
  allocated_org?: string;
  allocated_contact?: string;
  dispatched_at?: Date;
  arrived_at?: Date;
  completed_at?: Date;
  completion_remarks?: string;
  created_at?: Date;
  updated_at?: Date;
}

export class ResourceRequest extends BaseModel<ResourceRequestAttributes> {
  protected static tableName = 'resource_request';

  public id!: number;
  public incident_id!: number;
  public request_no!: string;
  public resource_type!: ResourceType;
  public resource_sub_type?: string;
  public quantity!: number;
  public urgency_level!: 'immediate' | 'high' | 'normal' | 'low';
  public title!: string;
  public description?: string;
  public location_longitude?: number;
  public location_latitude?: number;
  public required_arrival_at?: Date;
  public requester_name!: string;
  public requester_org!: string;
  public requester_contact!: string;
  public requested_at!: Date;
  public status!: ResourceRequestStatus;
  public reviewer_name?: string;
  public reviewer_org?: string;
  public reviewed_at?: Date;
  public review_comments?: string;
  public allocated_resource?: string;
  public allocated_org?: string;
  public allocated_contact?: string;
  public dispatched_at?: Date;
  public arrived_at?: Date;
  public completed_at?: Date;
  public completion_remarks?: string;
  public created_at!: Date;
  public updated_at!: Date;
}

export default ResourceRequest;
