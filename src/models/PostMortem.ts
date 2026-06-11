import { BaseModel } from '../db/base-model';

export interface PostMortemAttributes {
  id?: number;
  incident_id: number;
  post_mortem_no: string;
  summary: string;
  incident_cause?: string;
  root_cause_analysis?: string;
  direct_loss?: string;
  indirect_loss?: string;
  casualties_summary?: string;
  vessel_damage?: string;
  cargo_damage?: string;
  pollution_impact?: string;
  response_timeline?: string;
  key_actions?: string;
  resource_usage?: string;
  coordination_analysis?: string;
  lessons_learned: string;
  improvements: string;
  preventive_measures?: string;
  training_needs?: string;
  procedure_updates?: string;
  responsible_person?: string;
  review_status: 'draft' | 'reviewing' | 'approved' | 'rejected';
  reviewed_by?: string;
  reviewed_at?: Date;
  review_comments?: string;
  prepared_by: string;
  prepared_by_org: string;
  prepared_at: Date;
  approved_by?: string;
  approved_at?: Date;
  created_at?: Date;
  updated_at?: Date;
}

export class PostMortem extends BaseModel<PostMortemAttributes> {
  protected static tableName = 'post_mortem';

  public id!: number;
  public incident_id!: number;
  public post_mortem_no!: string;
  public summary!: string;
  public incident_cause?: string;
  public root_cause_analysis?: string;
  public direct_loss?: string;
  public indirect_loss?: string;
  public casualties_summary?: string;
  public vessel_damage?: string;
  public cargo_damage?: string;
  public pollution_impact?: string;
  public response_timeline?: string;
  public key_actions?: string;
  public resource_usage?: string;
  public coordination_analysis?: string;
  public lessons_learned!: string;
  public improvements!: string;
  public preventive_measures?: string;
  public training_needs?: string;
  public procedure_updates?: string;
  public responsible_person?: string;
  public review_status!: 'draft' | 'reviewing' | 'approved' | 'rejected';
  public reviewed_by?: string;
  public reviewed_at?: Date;
  public review_comments?: string;
  public prepared_by!: string;
  public prepared_by_org!: string;
  public prepared_at!: Date;
  public approved_by?: string;
  public approved_at?: Date;
  public created_at!: Date;
  public updated_at!: Date;
}

export default PostMortem;
