import { BaseModel } from '../db/base-model';

export enum TaskPriority {
  CRITICAL = 'critical',
  HIGH = 'high',
  MEDIUM = 'medium',
  LOW = 'low'
}

export enum TaskStatus {
  PENDING = 'pending',
  ASSIGNED = 'assigned',
  IN_PROGRESS = 'in_progress',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
  OVERDUE = 'overdue'
}

export interface DisposalTaskAttributes {
  id?: number;
  incident_id: number;
  task_no: string;
  title: string;
  description?: string;
  category: string;
  priority: TaskPriority;
  status: TaskStatus;
  assigned_to: string;
  assigned_org: string;
  assigned_contact?: string;
  creator_name: string;
  creator_org: string;
  created_at?: Date;
  assigned_at?: Date;
  due_at?: Date;
  started_at?: Date;
  completed_at?: Date;
  progress?: number;
  result_description?: string;
  remarks?: string;
  updated_at?: Date;
}

export class DisposalTask extends BaseModel<DisposalTaskAttributes> {
  protected static tableName = 'disposal_task';

  public id!: number;
  public incident_id!: number;
  public task_no!: string;
  public title!: string;
  public description?: string;
  public category!: string;
  public priority!: TaskPriority;
  public status!: TaskStatus;
  public assigned_to!: string;
  public assigned_org!: string;
  public assigned_contact?: string;
  public creator_name!: string;
  public creator_org!: string;
  public created_at!: Date;
  public assigned_at?: Date;
  public due_at?: Date;
  public started_at?: Date;
  public completed_at?: Date;
  public progress?: number;
  public result_description?: string;
  public remarks?: string;
  public updated_at!: Date;
}

export default DisposalTask;
