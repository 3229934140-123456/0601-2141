import { BaseModel } from '../db/base-model';

export enum InjurySeverity {
  MINOR = 'minor',
  MODERATE = 'moderate',
  SEVERE = 'severe',
  CRITICAL = 'critical',
  FATAL = 'fatal'
}

export interface InjuryRecordAttributes {
  id?: number;
  incident_id: number;
  person_name?: string;
  person_role: string;
  person_age?: number;
  person_gender?: string;
  vessel_name?: string;
  injury_type: string;
  injury_part: string;
  severity: InjurySeverity;
  description?: string;
  first_aid_given: boolean;
  first_aid_details?: string;
  medical_transport: boolean;
  hospital_name?: string;
  attending_doctor?: string;
  reported_by: string;
  reported_at: Date;
  created_at?: Date;
  updated_at?: Date;
}

export class InjuryRecord extends BaseModel<InjuryRecordAttributes> {
  protected static tableName = 'injury_record';

  public id!: number;
  public incident_id!: number;
  public person_name?: string;
  public person_role!: string;
  public person_age?: number;
  public person_gender?: string;
  public vessel_name?: string;
  public injury_type!: string;
  public injury_part!: string;
  public severity!: InjurySeverity;
  public description?: string;
  public first_aid_given!: boolean;
  public first_aid_details?: string;
  public medical_transport!: boolean;
  public hospital_name?: string;
  public attending_doctor?: string;
  public reported_by!: string;
  public reported_at!: Date;
  public created_at!: Date;
  public updated_at!: Date;
}

export default InjuryRecord;
