import { BaseModel } from '../db/base-model';

export enum RestrictionType {
  ACCESS_RESTRICTION = 'access_restriction',
  SPEED_LIMIT = 'speed_limit',
  NAVIGATION_SUSPENSION = 'navigation_suspension',
  ANCHORAGE_PROHIBITION = 'anchorage_prohibition',
  CARGO_OPERATION_SUSPENSION = 'cargo_operation_suspension',
  PILOTAGE_REQUIREMENT = 'pilotage_requirement',
  TUG_ASSISTANCE_REQUIREMENT = 'tug_assistance_requirement',
  OTHER = 'other'
}

export enum RestrictionScope {
  PORT = 'port',
  FAIRWAY = 'fairway',
  ANCHORAGE = 'anchorage',
  BERTH = 'berth',
  SPECIFIC_AREA = 'specific_area'
}

export interface PortRestrictionAttributes {
  id?: number;
  incident_id: number;
  restriction_no: string;
  restriction_type: RestrictionType;
  scope: RestrictionScope;
  scope_name: string;
  title: string;
  description?: string;
  restriction_value?: string;
  affected_vessels?: string;
  issued_by: string;
  issued_by_org: string;
  issued_at: Date;
  effective_from: Date;
  effective_to?: Date;
  status: 'active' | 'expired' | 'cancelled';
  cancelled_by?: string;
  cancelled_at?: Date;
  cancel_reason?: string;
  notified_to_port?: boolean;
  notified_to_vessels?: boolean;
  created_at?: Date;
  updated_at?: Date;
}

export class PortRestriction extends BaseModel<PortRestrictionAttributes> {
  protected static tableName = 'port_restriction';

  public id!: number;
  public incident_id!: number;
  public restriction_no!: string;
  public restriction_type!: RestrictionType;
  public scope!: RestrictionScope;
  public scope_name!: string;
  public title!: string;
  public description?: string;
  public restriction_value?: string;
  public affected_vessels?: string;
  public issued_by!: string;
  public issued_by_org!: string;
  public issued_at!: Date;
  public effective_from!: Date;
  public effective_to?: Date;
  public status!: 'active' | 'expired' | 'cancelled';
  public cancelled_by?: string;
  public cancelled_at?: Date;
  public cancel_reason?: string;
  public notified_to_port?: boolean;
  public notified_to_vessels?: boolean;
  public created_at!: Date;
  public updated_at!: Date;
}

export default PortRestriction;
