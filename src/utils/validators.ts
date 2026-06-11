import Joi from 'joi';
import { IncidentType, IncidentLevel, IncidentStatus } from '../models/Incident';
import { InjurySeverity } from '../models/InjuryRecord';
import { TaskPriority, TaskStatus } from '../models/DisposalTask';
import { ResourceType, ResourceRequestStatus } from '../models/ResourceRequest';
import { NotificationType, NotificationChannel } from '../models/Notification';
import { PhotoCategory } from '../models/IncidentPhoto';
import { RestrictionType, RestrictionScope } from '../models/PortRestriction';

export const incidentSchema = Joi.object({
  type: Joi.string().valid(...Object.values(IncidentType)).required(),
  sub_type: Joi.string().optional(),
  title: Joi.string().max(200).required(),
  description: Joi.string().required(),
  level: Joi.number().valid(1, 2, 3, 4).optional().default(1),
  reporter_name: Joi.string().max(100).required(),
  reporter_org: Joi.string().max(200).required(),
  reporter_contact: Joi.string().max(50).required(),
  report_source: Joi.string().valid('vessel', 'shipping_company', 'port', 'other').required(),
  occurred_at: Joi.date().required(),
  reported_at: Joi.date().optional().default(() => new Date()),
  water_area: Joi.string().max(200).required(),
  water_area_code: Joi.string().max(50).optional(),
  longitude: Joi.number().optional(),
  latitude: Joi.number().optional(),
  location_description: Joi.string().optional(),
  casualties_total: Joi.number().integer().min(0).optional().default(0),
  injuries_total: Joi.number().integer().min(0).optional().default(0),
  missing_total: Joi.number().integer().min(0).optional().default(0),
  vessel_involved: Joi.number().integer().min(1).optional().default(1),
  pollution_risk: Joi.boolean().optional().default(false),
  weather_condition: Joi.string().max(100).optional(),
  visibility: Joi.string().max(50).optional(),
  sea_state: Joi.string().max(50).optional(),
  current_speed: Joi.number().optional(),
  tags: Joi.string().optional()
});

export const incidentLevelSchema = Joi.object({
  level: Joi.number().valid(1, 2, 3, 4).required(),
  reason: Joi.string().optional(),
  operator_name: Joi.string().max(100).required(),
  operator_org: Joi.string().max(200).required(),
  operator_role: Joi.string().max(100).optional()
});

export const incidentStatusSchema = Joi.object({
  status: Joi.string().valid(...Object.values(IncidentStatus)).required(),
  reason: Joi.string().optional(),
  operator_name: Joi.string().max(100).required(),
  operator_org: Joi.string().max(200).required(),
  operator_role: Joi.string().max(100).optional()
});

export const incidentAssignmentSchema = Joi.object({
  assigned_to: Joi.string().max(100).required(),
  assigned_org: Joi.string().max(200).required(),
  remarks: Joi.string().optional(),
  operator_name: Joi.string().max(100).required(),
  operator_org: Joi.string().max(200).required()
});

export const locationSchema = Joi.object({
  longitude: Joi.number().required(),
  latitude: Joi.number().required(),
  heading: Joi.number().optional(),
  speed: Joi.number().optional(),
  water_depth: Joi.number().optional(),
  location_description: Joi.string().optional(),
  reporter_name: Joi.string().max(100).required(),
  reporter_org: Joi.string().max(200).optional(),
  data_source: Joi.string().valid('gps', 'manual', 'ais', 'radar', 'other', 'GPS', 'MANUAL', 'AIS', 'RADAR', 'OTHER').optional().default('manual'),
  accuracy: Joi.string().valid('high', 'medium', 'low', 'HIGH', 'MEDIUM', 'LOW').optional(),
  reported_at: Joi.date().optional().default(() => new Date())
});

export const injurySchema = Joi.object({
  person_name: Joi.string().max(100).optional(),
  person_role: Joi.string().max(100).required(),
  person_age: Joi.number().integer().min(0).optional(),
  person_gender: Joi.string().max(10).optional(),
  vessel_name: Joi.string().max(100).optional(),
  injury_type: Joi.string().max(100).required(),
  injury_part: Joi.string().max(100).required(),
  injury_severity: Joi.string().valid(...Object.values(InjurySeverity)).required(),
  injury_description: Joi.string().optional(),
  first_aid_given: Joi.boolean().optional().default(false),
  first_aid_details: Joi.string().optional(),
  hospital_needed: Joi.boolean().optional().default(false),
  hospital_name: Joi.string().max(200).optional(),
  doctor_name: Joi.string().max(100).optional(),
  operator_name: Joi.string().max(100).optional(),
  reported_at: Joi.date().optional().default(() => new Date())
});

export const vesselVoyageSchema = Joi.object({
  vessel_role: Joi.string().valid('own_ship', 'other_ship', 'assisting').required(),
  vessel_name: Joi.string().max(100).required(),
  vessel_imo: Joi.string().max(20).optional(),
  vessel_mmsi: Joi.string().max(20).optional(),
  vessel_callsign: Joi.string().max(20).optional(),
  vessel_flag: Joi.string().max(100).required(),
  vessel_type: Joi.string().max(100).optional(),
  gross_tonnage: Joi.number().optional(),
  length_overall: Joi.number().optional(),
  breadth: Joi.number().optional(),
  draft: Joi.number().optional(),
  voyage_no: Joi.string().max(50).required(),
  departure_port: Joi.string().max(100).optional(),
  destination_port: Joi.string().max(100).optional(),
  departure_time: Joi.date().optional(),
  eta: Joi.date().optional(),
  cargo_type: Joi.string().max(100).optional(),
  cargo_description: Joi.string().optional(),
  crew_count: Joi.number().integer().min(0).optional(),
  passenger_count: Joi.number().integer().min(0).optional(),
  master_name: Joi.string().max(100).optional(),
  operator_name: Joi.string().max(200).optional(),
  damage_description: Joi.string().optional(),
  damage_severity: Joi.string().max(50).optional()
});

export const taskSchema = Joi.object({
  title: Joi.string().max(200).required(),
  description: Joi.string().optional(),
  category: Joi.string().max(100).required(),
  priority: Joi.string().valid(...Object.values(TaskPriority)).optional().default('medium'),
  assigned_to: Joi.string().max(100).required(),
  assigned_org: Joi.string().max(200).required(),
  assigned_contact: Joi.string().max(50).optional(),
  due_at: Joi.date().optional(),
  creator_name: Joi.string().max(100).required(),
  creator_org: Joi.string().max(200).required()
});

export const taskStatusSchema = Joi.object({
  status: Joi.string().valid(...Object.values(TaskStatus)).required(),
  progress: Joi.number().integer().min(0).max(100).optional(),
  result_description: Joi.string().optional(),
  remarks: Joi.string().optional(),
  operator_name: Joi.string().max(100).required(),
  operator_org: Joi.string().max(200).required()
});

export const resourceRequestSchema = Joi.object({
  resource_type: Joi.string().valid(...Object.values(ResourceType)).required(),
  resource_sub_type: Joi.string().max(100).optional(),
  quantity: Joi.number().integer().min(1).optional().default(1),
  urgency_level: Joi.string().valid('immediate', 'high', 'normal', 'low').optional().default('normal'),
  title: Joi.string().max(200).required(),
  description: Joi.string().optional(),
  location_longitude: Joi.number().optional(),
  location_latitude: Joi.number().optional(),
  required_arrival_at: Joi.date().optional(),
  requester_name: Joi.string().max(100).required(),
  requester_org: Joi.string().max(200).required(),
  requester_contact: Joi.string().max(50).required()
});

export const resourceRequestStatusSchema = Joi.object({
  status: Joi.string().valid(...Object.values(ResourceRequestStatus)).required(),
  reviewer_name: Joi.string().max(100).when('status', {
    is: Joi.exist().valid('approved', 'rejected', 'reviewing'),
    then: Joi.required(),
    otherwise: Joi.optional()
  }),
  reviewer_org: Joi.string().max(200).when('status', {
    is: Joi.exist().valid('approved', 'rejected', 'reviewing'),
    then: Joi.required(),
    otherwise: Joi.optional()
  }),
  review_comments: Joi.string().optional(),
  allocated_resource: Joi.string().max(200).when('status', {
    is: Joi.exist().valid('allocated', 'dispatched', 'arrived', 'in_use', 'completed'),
    then: Joi.required(),
    otherwise: Joi.optional()
  }),
  allocated_org: Joi.string().max(200).when('status', {
    is: Joi.exist().valid('allocated', 'dispatched', 'arrived', 'in_use', 'completed'),
    then: Joi.required(),
    otherwise: Joi.optional()
  }),
  allocated_contact: Joi.string().max(50).optional(),
  completion_remarks: Joi.string().when('status', {
    is: 'completed',
    then: Joi.required(),
    otherwise: Joi.optional()
  })
});

export const notificationSchema = Joi.object({
  notification_type: Joi.string().valid(...Object.values(NotificationType)).required(),
  notification_channel: Joi.string().valid(...Object.values(NotificationChannel)).required(),
  title: Joi.string().max(200).required(),
  content: Joi.string().required(),
  priority: Joi.string().valid('critical', 'high', 'normal', 'low').optional().default('normal'),
  sender_name: Joi.string().max(100).required(),
  sender_org: Joi.string().max(200).required(),
  recipient_name: Joi.string().max(100).optional(),
  recipient_org: Joi.string().max(200).optional(),
  recipient_contact: Joi.string().max(100).optional(),
  recipients_json: Joi.string().optional(),
  ack_required: Joi.boolean().optional().default(true),
  incident_id: Joi.number().optional(),
  task_id: Joi.number().optional(),
  resource_request_id: Joi.number().optional()
});

export const notificationAckSchema = Joi.object({
  acked_by: Joi.string().max(100).required(),
  ack_comments: Joi.string().optional()
});

export const photoSchema = Joi.object({
  category: Joi.string().valid(...Object.values(PhotoCategory)).required(),
  title: Joi.string().max(200).optional(),
  description: Joi.string().optional(),
  longitude: Joi.number().optional(),
  latitude: Joi.number().optional(),
  taken_at: Joi.date().optional(),
  uploaded_by: Joi.string().max(100).required(),
  uploaded_by_org: Joi.string().max(200).required()
});

export const postMortemSchema = Joi.object({
  title: Joi.string().max(200).optional(),
  summary: Joi.string().required(),
  causes: Joi.string().optional(),
  incident_cause: Joi.string().optional(),
  root_cause_analysis: Joi.string().optional(),
  direct_loss: Joi.string().optional(),
  indirect_loss: Joi.string().optional(),
  casualties_summary: Joi.string().optional(),
  vessel_damage: Joi.string().optional(),
  cargo_damage: Joi.string().optional(),
  pollution_impact: Joi.string().optional(),
  response_timeline: Joi.string().optional(),
  key_actions: Joi.string().optional(),
  resource_usage: Joi.string().optional(),
  coordination_analysis: Joi.string().optional(),
  lessons_learned: Joi.string().required(),
  improvements: Joi.string().optional(),
  recommendations: Joi.string().optional(),
  preventive_measures: Joi.string().optional(),
  training_needs: Joi.string().optional(),
  procedure_updates: Joi.string().optional(),
  responsible_person: Joi.string().max(100).optional(),
  status: Joi.string().valid('draft', 'reviewing', 'approved', 'rejected').optional().default('draft'),
  review_status: Joi.string().valid('draft', 'reviewing', 'approved', 'rejected').optional().default('draft'),
  author_name: Joi.string().max(100).optional(),
  author_org: Joi.string().max(200).optional(),
  prepared_by: Joi.string().max(100).optional(),
  prepared_by_org: Joi.string().max(200).optional(),
  prepared_at: Joi.date().optional().default(() => new Date()),
  report_content: Joi.string().optional()
});

export const portRestrictionSchema = Joi.object({
  restriction_type: Joi.string().valid(...Object.values(RestrictionType)).required(),
  scope: Joi.string().valid(...Object.values(RestrictionScope)).optional(),
  affected_area: Joi.string().valid(...Object.values(RestrictionScope)).optional().default('specific_area'),
  scope_name: Joi.string().max(200).optional(),
  water_area: Joi.string().max(200).optional(),
  title: Joi.string().max(200).required(),
  description: Joi.string().optional(),
  restriction_value: Joi.string().max(200).optional(),
  restrictions_json: Joi.string().optional(),
  affected_vessels: Joi.string().optional(),
  issued_by: Joi.string().max(100).optional(),
  issued_by_org: Joi.string().max(200).optional(),
  operator_name: Joi.string().max(100).optional(),
  operator_org: Joi.string().max(200).optional(),
  issued_at: Joi.date().optional().default(() => new Date()),
  effective_from: Joi.date().required(),
  effective_to: Joi.date().optional(),
  notified_to_port: Joi.boolean().optional().default(false),
  notified_to_vessels: Joi.boolean().optional().default(false)
});

export const timelineSchema = Joi.object({
  event_title: Joi.string().max(200).required(),
  event_description: Joi.string().optional(),
  operator_name: Joi.string().max(100).required(),
  operator_org: Joi.string().max(200).required(),
  operator_role: Joi.string().max(100).optional(),
  occurred_at: Joi.date().optional().default(() => new Date())
});

export const incidentQuerySchema = Joi.object({
  keyword: Joi.string().optional(),
  type: Joi.string().valid(...Object.values(IncidentType)).optional(),
  level: Joi.number().valid(1, 2, 3, 4).optional(),
  status: Joi.string().valid(...Object.values(IncidentStatus)).optional(),
  report_source: Joi.string().valid('vessel', 'shipping_company', 'port', 'other').optional(),
  water_area_code: Joi.string().optional(),
  assigned_to: Joi.string().optional(),
  start_date: Joi.date().optional(),
  end_date: Joi.date().optional(),
  page: Joi.number().integer().min(1).optional().default(1),
  page_size: Joi.number().integer().min(1).max(100).optional().default(20),
  pageSize: Joi.number().integer().min(1).max(100).optional().default(20)
});

export function validate(schema: Joi.ObjectSchema) {
  return (req: any, res: any, next: any) => {
    const { error, value } = schema.validate(req.body);
    if (error) {
      return res.status(400).json({
        code: 400,
        message: '参数验证失败',
        errors: error.details.map((d: any) => d.message)
      });
    }
    req.validatedBody = value;
    next();
  };
}

export function validateQuery(schema: Joi.ObjectSchema) {
  return (req: any, res: any, next: any) => {
    const { error, value } = schema.validate(req.query);
    if (error) {
      return res.status(400).json({
        code: 400,
        message: '查询参数验证失败',
        errors: error.details.map((d: any) => d.message)
      });
    }
    req.validatedQuery = value;
    next();
  };
}
