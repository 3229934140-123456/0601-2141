import { BaseModel } from '../db/base-model';

export enum VesselRole {
  OWN_SHIP = 'own_ship',
  OTHER_SHIP = 'other_ship',
  ASSISTING = 'assisting'
}

export interface VesselVoyageAttributes {
  id?: number;
  incident_id: number;
  vessel_role: VesselRole;
  vessel_name: string;
  imo_no?: string;
  mmsi_no?: string;
  call_sign?: string;
  flag: string;
  vessel_type?: string;
  gross_tonnage?: number;
  length?: number;
  breadth?: number;
  draft?: number;
  voyage_no: string;
  departure_port?: string;
  destination_port?: string;
  etd?: Date;
  eta?: Date;
  cargo_type?: string;
  cargo_quantity?: number;
  crew_count?: number;
  passenger_count?: number;
  master_name?: string;
  operator_name?: string;
  damage_description?: string;
  damage_severity?: string;
  created_at?: Date;
  updated_at?: Date;
}

export class VesselVoyage extends BaseModel<VesselVoyageAttributes> {
  protected static tableName = 'vessel_voyage';

  public id!: number;
  public incident_id!: number;
  public vessel_role!: VesselRole;
  public vessel_name!: string;
  public imo_no?: string;
  public mmsi_no?: string;
  public call_sign?: string;
  public flag!: string;
  public vessel_type?: string;
  public gross_tonnage?: number;
  public length?: number;
  public breadth?: number;
  public draft?: number;
  public voyage_no!: string;
  public departure_port?: string;
  public destination_port?: string;
  public etd?: Date;
  public eta?: Date;
  public cargo_type?: string;
  public cargo_quantity?: number;
  public crew_count?: number;
  public passenger_count?: number;
  public master_name?: string;
  public operator_name?: string;
  public damage_description?: string;
  public damage_severity?: string;
  public created_at!: Date;
  public updated_at!: Date;
}

export default VesselVoyage;
