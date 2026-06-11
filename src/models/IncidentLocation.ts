import { BaseModel } from '../db/base-model';

export interface IncidentLocationAttributes {
  id?: number;
  incident_id: number;
  longitude: number;
  latitude: number;
  heading?: number;
  speed?: number;
  water_depth?: number;
  location_description?: string;
  reported_by: string;
  reported_by_org: string;
  source_type: 'gps' | 'manual' | 'ais' | 'radar' | 'other';
  created_at?: Date;
}

export class IncidentLocation extends BaseModel<IncidentLocationAttributes> {
  protected static tableName = 'incident_location';

  public id!: number;
  public incident_id!: number;
  public longitude!: number;
  public latitude!: number;
  public heading?: number;
  public speed?: number;
  public water_depth?: number;
  public location_description?: string;
  public reported_by!: string;
  public reported_by_org!: string;
  public source_type!: 'gps' | 'manual' | 'ais' | 'radar' | 'other';
  public created_at!: Date;
}

export default IncidentLocation;
