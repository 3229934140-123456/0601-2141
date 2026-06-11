import { BaseModel } from '../db/base-model';

export enum IncidentType {
  COLLISION = 'collision',
  GROUNDING = 'grounding',
  FIRE = 'fire',
  FLOODING = 'flooding',
  POLLUTION = 'pollution',
  MAN_OVERBOARD = 'man_overboard',
  MACHINERY_FAILURE = 'machinery_failure',
  OTHER = 'other'
}

export enum IncidentLevel {
  LEVEL_1 = 1,
  LEVEL_2 = 2,
  LEVEL_3 = 3,
  LEVEL_4 = 4
}

export enum IncidentStatus {
  DRAFT = 'draft',
  REPORTED = 'reported',
  RESPONDING = 'responding',
  COORDINATING = 'coordinating',
  RESOLVING = 'resolving',
  CLOSED = 'closed',
  ARCHIVED = 'archived'
}

export interface IncidentAttributes {
  id?: number;
  incident_no: string;
  type: IncidentType;
  sub_type?: string;
  title: string;
  description: string;
  level: IncidentLevel;
  status: IncidentStatus;
  reporter_name: string;
  reporter_org: string;
  reporter_contact: string;
  report_source: 'vessel' | 'shipping_company' | 'port' | 'other';
  occurred_at: Date;
  reported_at: Date;
  first_response_at?: Date;
  closed_at?: Date;
  water_area: string;
  water_area_code?: string;
  longitude?: number;
  latitude?: number;
  location_description?: string;
  casualties_total?: number;
  injuries_total?: number;
  missing_total?: number;
  vessel_involved?: number;
  pollution_risk?: boolean;
  weather_condition?: string;
  visibility?: string;
  sea_state?: string;
  current_speed?: number;
  assigned_to?: string;
  assigned_org?: string;
  port_restriction_notified?: boolean;
  escalation_notified?: boolean;
  summary?: string;
  tags?: string;
  created_at?: Date;
  updated_at?: Date;
}

export class Incident extends BaseModel<IncidentAttributes> {
  protected static tableName = 'incident';

  public id!: number;
  public incident_no!: string;
  public type!: IncidentType;
  public sub_type?: string;
  public title!: string;
  public description!: string;
  public level!: IncidentLevel;
  public status!: IncidentStatus;
  public reporter_name!: string;
  public reporter_org!: string;
  public reporter_contact!: string;
  public report_source!: 'vessel' | 'shipping_company' | 'port' | 'other';
  public occurred_at!: Date;
  public reported_at!: Date;
  public first_response_at?: Date;
  public closed_at?: Date;
  public water_area!: string;
  public water_area_code?: string;
  public longitude?: number;
  public latitude?: number;
  public location_description?: string;
  public casualties_total?: number;
  public injuries_total?: number;
  public missing_total?: number;
  public vessel_involved?: number;
  public pollution_risk?: boolean;
  public weather_condition?: string;
  public visibility?: string;
  public sea_state?: string;
  public current_speed?: number;
  public assigned_to?: string;
  public assigned_org?: string;
  public port_restriction_notified?: boolean;
  public escalation_notified?: boolean;
  public summary?: string;
  public tags?: string;
  public created_at!: Date;
  public updated_at!: Date;
}

export default Incident;
