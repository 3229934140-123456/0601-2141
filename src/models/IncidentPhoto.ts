import { BaseModel } from '../db/base-model';

export enum PhotoCategory {
  SCENE = 'scene',
  DAMAGE = 'damage',
  INJURY = 'injury',
  RESCUE = 'rescue',
  POLLUTION = 'pollution',
  DOCUMENT = 'document',
  OTHER = 'other'
}

export interface IncidentPhotoAttributes {
  id?: number;
  incident_id: number;
  task_id?: number;
  photo_no: string;
  file_name: string;
  file_path: string;
  file_size?: number;
  mime_type?: string;
  category: PhotoCategory;
  title?: string;
  description?: string;
  longitude?: number;
  latitude?: number;
  taken_at?: Date;
  uploaded_by: string;
  uploaded_by_org: string;
  created_at?: Date;
}

export class IncidentPhoto extends BaseModel<IncidentPhotoAttributes> {
  protected static tableName = 'incident_photo';

  public id!: number;
  public incident_id!: number;
  public task_id?: number;
  public photo_no!: string;
  public file_name!: string;
  public file_path!: string;
  public file_size?: number;
  public mime_type?: string;
  public category!: PhotoCategory;
  public title?: string;
  public description?: string;
  public longitude?: number;
  public latitude?: number;
  public taken_at?: Date;
  public uploaded_by!: string;
  public uploaded_by_org!: string;
  public created_at!: Date;
}

export default IncidentPhoto;
