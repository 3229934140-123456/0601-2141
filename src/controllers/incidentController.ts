import { Request, Response } from 'express';
import { incidentService } from '../services/IncidentService';
import { asyncHandler, successResponse, errorResponse, getPaginationParams } from '../utils/helpers';

function mapLocationFields(data: any): any {
  const result: any = { ...data };
  if (data.reporter_name) result.reported_by = data.reporter_name;
  if (data.reporter_org) result.reported_by_org = data.reporter_org;
  if (data.data_source) result.source_type = data.data_source.toLowerCase();
  return result;
}

function mapInjuryFields(data: any): any {
  const result: any = { ...data };
  if (data.injury_severity) result.severity = data.injury_severity;
  if (data.injury_description) result.description = data.injury_description;
  if (data.hospital_needed !== undefined) result.medical_transport = data.hospital_needed;
  if (data.doctor_name) result.attending_doctor = data.doctor_name;
  if (data.operator_name) result.reported_by = data.operator_name;
  return result;
}

function mapVesselFields(data: any): any {
  const result: any = { ...data };
  if (data.vessel_imo) result.imo_no = data.vessel_imo;
  if (data.vessel_mmsi) result.mmsi_no = data.vessel_mmsi;
  if (data.vessel_callsign) result.call_sign = data.vessel_callsign;
  if (data.vessel_flag) result.flag = data.vessel_flag;
  if (data.length_overall) result.length = data.length_overall;
  if (data.departure_time) result.etd = data.departure_time;
  if (data.cargo_description) result.cargo_type = data.cargo_type || data.cargo_description;
  return result;
}

function mapNotificationFields(data: any): any {
  const result: any = { ...data };
  if (data.notification_type) result.type = data.notification_type;
  if (data.notification_channel) result.channel = data.notification_channel;
  return result;
}

function mapPostMortemFields(data: any): any {
  const result: any = { ...data };
  if (data.status && !data.review_status) result.review_status = data.status;
  if (data.author_name && !data.prepared_by) result.prepared_by = data.author_name;
  if (data.author_org && !data.prepared_by_org) result.prepared_by_org = data.author_org;
  if (data.causes && !data.incident_cause) result.incident_cause = data.causes;
  if (data.recommendations && !data.improvements) result.improvements = data.recommendations;
  return result;
}

function mapPortRestrictionFields(data: any): any {
  const result: any = { ...data };
  if (data.affected_area && !data.scope) result.scope = data.affected_area;
  if (data.water_area && !data.scope_name) result.scope_name = data.water_area;
  if (data.operator_name && !data.issued_by) result.issued_by = data.operator_name;
  if (data.operator_org && !data.issued_by_org) result.issued_by_org = data.operator_org;
  if (data.restrictions_json) {
    result.restriction_value = data.restriction_value || data.restrictions_json;
  }
  return result;
}

export const createIncident = asyncHandler(async (req: any, res: Response) => {
  const incident = await incidentService.createIncident(req.validatedBody);
  return successResponse(res, incident, '事件创建成功', 201);
});

export const getIncident = asyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(req.params.id);
  const incident = await incidentService.getIncident(id);
  if (!incident) {
    return errorResponse(res, '事件不存在', 404);
  }
  return successResponse(res, incident);
});

export const listIncidents = asyncHandler(async (req: any, res: Response) => {
  const { page, pageSize, offset } = getPaginationParams(req.query);
  const params = {
    ...req.validatedQuery,
    offset,
    pageSize
  };
  const { rows, count } = await incidentService.listIncidents(params);
  return successResponse(res, {
    list: rows,
    total: count,
    page,
    pageSize
  });
});

export const updateIncidentLevel = asyncHandler(async (req: any, res: Response) => {
  const id = parseInt(req.params.id);
  const { level, reason, operator_name, operator_org, operator_role } = req.validatedBody;
  const incident = await incidentService.updateLevel(id, level, reason, {
    operator_name,
    operator_org,
    operator_role
  });
  return successResponse(res, incident, '等级调整成功');
});

export const updateIncidentStatus = asyncHandler(async (req: any, res: Response) => {
  const id = parseInt(req.params.id);
  const { status, reason, operator_name, operator_org, operator_role } = req.validatedBody;
  const incident = await incidentService.updateStatus(id, status, reason, {
    operator_name,
    operator_org,
    operator_role
  });
  return successResponse(res, incident, '状态更新成功');
});

export const assignIncident = asyncHandler(async (req: any, res: Response) => {
  const id = parseInt(req.params.id);
  const { assigned_to, assigned_org, remarks, operator_name, operator_org } = req.validatedBody;
  const incident = await incidentService.assignIncident(id, assigned_to, assigned_org, remarks, {
    operator_name,
    operator_org
  });
  return successResponse(res, incident, '分派成功');
});

export const closeIncident = asyncHandler(async (req: any, res: Response) => {
  const id = parseInt(req.params.id);
  const { reason, operator_name, operator_org, operator_role } = req.body;
  const incident = await incidentService.closeIncident(id, reason || '事件处置完成关闭', {
    operator_name: operator_name || '系统',
    operator_org: operator_org || '应急指挥中心',
    operator_role
  });
  return successResponse(res, incident, '事件已关闭');
});

export const addLocation = asyncHandler(async (req: any, res: Response) => {
  const id = parseInt(req.params.id);
  const location = await incidentService.addLocation(id, mapLocationFields(req.validatedBody));
  return successResponse(res, location, '位置更新成功', 201);
});

export const addInjury = asyncHandler(async (req: any, res: Response) => {
  const id = parseInt(req.params.id);
  const injury = await incidentService.addInjury(id, mapInjuryFields(req.validatedBody));
  return successResponse(res, injury, '伤情记录成功', 201);
});

export const listInjuries = asyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(req.params.id);
  const incident = await incidentService.getIncident(id);
  if (!incident) {
    return errorResponse(res, '事件不存在', 404);
  }
  return successResponse(res, incident.injuries || []);
});

export const addVessel = asyncHandler(async (req: any, res: Response) => {
  const id = parseInt(req.params.id);
  const vessel = await incidentService.addVessel(id, mapVesselFields(req.validatedBody));
  return successResponse(res, vessel, '船舶关联成功', 201);
});

export const listVessels = asyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(req.params.id);
  const incident = await incidentService.getIncident(id);
  if (!incident) {
    return errorResponse(res, '事件不存在', 404);
  }
  return successResponse(res, incident.vessels || []);
});

export const addTimeline = asyncHandler(async (req: any, res: Response) => {
  const id = parseInt(req.params.id);
  const timeline = await incidentService.addTimeline(id, req.validatedBody);
  return successResponse(res, timeline, '时间线添加成功', 201);
});

export const listTimeline = asyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(req.params.id);
  const incident = await incidentService.getIncident(id);
  if (!incident) {
    return errorResponse(res, '事件不存在', 404);
  }
  return successResponse(res, incident.timeline || []);
});

export const createTask = asyncHandler(async (req: any, res: Response) => {
  const id = parseInt(req.params.id);
  const task = await incidentService.createTask(id, req.validatedBody);
  return successResponse(res, task, '任务创建成功', 201);
});

export const updateTaskStatus = asyncHandler(async (req: any, res: Response) => {
  const taskId = parseInt(req.params.taskId);
  const task = await incidentService.updateTaskStatus(taskId, req.validatedBody);
  return successResponse(res, task, '任务状态更新成功');
});

export const listTasks = asyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(req.params.id);
  const tasks = await incidentService.listTasks(id);
  return successResponse(res, tasks);
});

export const createResourceRequest = asyncHandler(async (req: any, res: Response) => {
  const id = parseInt(req.params.id);
  const request = await incidentService.createResourceRequest(id, req.validatedBody);
  return successResponse(res, request, '资源请求提交成功', 201);
});

export const updateResourceRequestStatus = asyncHandler(async (req: any, res: Response) => {
  const requestId = parseInt(req.params.requestId);
  const request = await incidentService.updateResourceRequestStatus(requestId, req.validatedBody);
  return successResponse(res, request, '资源请求状态更新成功');
});

export const listResourceRequests = asyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(req.params.id);
  const requests = await incidentService.listResourceRequests(id);
  return successResponse(res, requests);
});

export const createNotification = asyncHandler(async (req: any, res: Response) => {
  const body = mapNotificationFields({ ...req.validatedBody });
  if (req.params.id && !body.incident_id) {
    body.incident_id = parseInt(req.params.id);
  }
  const notification = await incidentService.createNotification(body);
  return successResponse(res, notification, '通知发送成功', 201);
});

export const acknowledgeNotification = asyncHandler(async (req: any, res: Response) => {
  const notificationId = parseInt(req.params.id);
  const notification = await incidentService.acknowledgeNotification(notificationId, req.validatedBody);
  return successResponse(res, notification, '回执确认成功');
});

export const listNotifications = asyncHandler(async (req: Request, res: Response) => {
  const incident_id = req.query.incident_id ? parseInt(req.query.incident_id as string) : undefined;
  const recipient_name = req.query.recipient_name as string | undefined;
  const notifications = await incidentService.listNotifications(incident_id, recipient_name);
  return successResponse(res, notifications);
});

export const uploadPhoto = asyncHandler(async (req: any, res: Response) => {
  const id = parseInt(req.params.id);
  if (!req.file) {
    return errorResponse(res, '请上传照片文件', 400);
  }
  const bodyData = {
    category: req.body.category,
    title: req.body.title,
    description: req.body.description,
    longitude: req.body.longitude ? parseFloat(req.body.longitude) : undefined,
    latitude: req.body.latitude ? parseFloat(req.body.latitude) : undefined,
    taken_at: req.body.taken_at ? new Date(req.body.taken_at) : undefined,
    uploaded_by: req.body.uploaded_by,
    uploaded_by_org: req.body.uploaded_by_org
  };
  const photo = await incidentService.addPhoto(id, bodyData, req.file);
  return successResponse(res, photo, '照片上传成功', 201);
});

export const listPhotos = asyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(req.params.id);
  const photos = await incidentService.listPhotos(id);
  return successResponse(res, photos);
});

export const createPortRestriction = asyncHandler(async (req: any, res: Response) => {
  const id = parseInt(req.params.id);
  const restriction = await incidentService.createPortRestriction(id, mapPortRestrictionFields(req.validatedBody));
  return successResponse(res, restriction, '港口限制发布成功', 201);
});

export const cancelPortRestriction = asyncHandler(async (req: Request, res: Response) => {
  const restrictionId = parseInt(req.params.restrictionId);
  const { cancel_reason, name, org } = req.body;
  const restriction = await incidentService.cancelPortRestriction(restrictionId, cancel_reason || '解除限制', {
    name: name || '管理员',
    org: org || '港口管理局'
  });
  return successResponse(res, restriction, '港口限制已取消');
});

export const listPortRestrictions = asyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(req.params.id);
  const restrictions = await incidentService.listPortRestrictions(id);
  return successResponse(res, restrictions);
});

export const createPostMortem = asyncHandler(async (req: any, res: Response) => {
  const id = parseInt(req.params.id);
  const postMortem = await incidentService.createPostMortem(id, mapPostMortemFields(req.validatedBody));
  return successResponse(res, postMortem, '复盘报告创建成功', 201);
});

export const updatePostMortem = asyncHandler(async (req: any, res: Response) => {
  const postMortemId = parseInt(req.params.postMortemId);
  const postMortem = await incidentService.updatePostMortem(postMortemId, mapPostMortemFields(req.body));
  return successResponse(res, postMortem, '复盘报告更新成功');
});

export const getPostMortem = asyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(req.params.id);
  const postMortem = await incidentService.getPostMortem(id);
  if (!postMortem) {
    return errorResponse(res, '复盘报告不存在', 404);
  }
  return successResponse(res, postMortem);
});

export const generateIncidentSummary = asyncHandler(async (req: Request, res: Response) => {
  const id = parseInt(req.params.id);
  const summary = await incidentService.generateSummary(id);
  return successResponse(res, summary);
});

export const getStatistics = asyncHandler(async (req: Request, res: Response) => {
  const params = {
    start_date: req.query.start_date ? new Date(req.query.start_date as string) : undefined,
    end_date: req.query.end_date ? new Date(req.query.end_date as string) : undefined,
    water_area_code: req.query.water_area_code as string | undefined,
    type: req.query.type as string | undefined,
    level: req.query.level ? parseInt(req.query.level as string) : undefined
  };
  const stats = await incidentService.getStatistics(params);
  return successResponse(res, stats);
});
