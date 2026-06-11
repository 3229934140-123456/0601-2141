import {
  Incident,
  IncidentLocation,
  InjuryRecord,
  VesselVoyage,
  IncidentTimeline,
  DisposalTask,
  ResourceRequest,
  Notification,
  IncidentPhoto,
  PostMortem,
  PortRestriction
} from '../models';
import { IncidentAttributes, IncidentLevel, IncidentStatus } from '../models/Incident';
import {
  generateIncidentNo,
  generateTaskNo,
  generateRequestNo,
  generateNotificationNo,
  generatePhotoNo,
  generatePostMortemNo,
  generateRestrictionNo
} from '../utils/helpers';
import { db, Op } from '../db/json-db';
import { TimelineEventType } from '../models/IncidentTimeline';
import { NotificationType, NotificationChannel, NotificationStatus } from '../models/Notification';
import { TaskStatus } from '../models/DisposalTask';
import { ResourceRequestStatus } from '../models/ResourceRequest';

export class IncidentService {
  async createIncident(data: IncidentAttributes): Promise<any> {
    const incident_no = generateIncidentNo();
    return await db.transaction(async () => {
      const incident = await Incident.create({
        ...data,
        incident_no,
        status: IncidentStatus.REPORTED
      });

      if (data.longitude && data.latitude) {
        await IncidentLocation.create({
          incident_id: (incident as any).id,
          longitude: data.longitude,
          latitude: data.latitude,
          location_description: data.location_description,
          reported_by: data.reporter_name,
          reported_by_org: data.reporter_org,
          source_type: 'manual'
        });
      }

      await IncidentTimeline.create({
        incident_id: (incident as any).id,
        event_type: TimelineEventType.CREATED,
        event_title: '事件登记',
        event_description: `${data.reporter_name}(${data.reporter_org})登记了事件：${data.title}`,
        operator_name: data.reporter_name,
        operator_org: data.reporter_org,
        occurred_at: new Date()
      });

      return incident;
    });
  }

  async getIncident(id: number): Promise<any> {
    const incident = await Incident.findByPk(id);
    if (!incident) return null;

    const result: any = (incident as any).toJSON ? (incident as any).toJSON() : { ...incident };
    result.locations = await IncidentLocation.findAll({
      where: { incident_id: id },
      order: [['created_at', 'DESC']]
    });
    result.injuries = await InjuryRecord.findAll({ where: { incident_id: id } });
    result.vessels = await VesselVoyage.findAll({ where: { incident_id: id } });
    result.timeline = await IncidentTimeline.findAll({
      where: { incident_id: id },
      order: [['occurred_at', 'ASC']]
    });
    result.tasks = await DisposalTask.findAll({
      where: { incident_id: id },
      order: [['created_at', 'DESC']]
    });
    result.resource_requests = await ResourceRequest.findAll({
      where: { incident_id: id },
      order: [['created_at', 'DESC']]
    });
    result.notifications = await Notification.findAll({
      where: { incident_id: id },
      order: [['created_at', 'DESC']]
    });
    result.photos = await IncidentPhoto.findAll({
      where: { incident_id: id },
      order: [['created_at', 'DESC']]
    });
    result.post_mortem = await PostMortem.findOne({ where: { incident_id: id } });
    result.port_restrictions = await PortRestriction.findAll({
      where: { incident_id: id },
      order: [['created_at', 'DESC']]
    });

    return result;
  }

  async listIncidents(params: any): Promise<{ rows: any[]; count: number }> {
    const {
      keyword,
      type,
      level,
      status,
      report_source,
      water_area_code,
      assigned_to,
      start_date,
      end_date,
      offset,
      pageSize
    } = params;

    const where: any = {};

    if (keyword) {
      where[Op.or] = [
        { title: { [Op.like]: `%${keyword}%` } },
        { incident_no: { [Op.like]: `%${keyword}%` } },
        { description: { [Op.like]: `%${keyword}%` } }
      ];
    }
    if (type) where.type = type;
    if (level) where.level = level;
    if (status) where.status = status;
    if (report_source) where.report_source = report_source;
    if (water_area_code) where.water_area_code = water_area_code;
    if (assigned_to) where.assigned_to = assigned_to;
    if (start_date || end_date) {
      where.occurred_at = {};
      if (start_date) where.occurred_at[Op.gte] = start_date;
      if (end_date) where.occurred_at[Op.lte] = end_date;
    }

    const { rows, count } = await Incident.findAndCountAll({
      where,
      offset,
      limit: pageSize,
      order: [['occurred_at', 'DESC']]
    });

    return { rows, count };
  }

  async updateLevel(id: number, level: IncidentLevel, reason: string, operator: any): Promise<any> {
    return await db.transaction(async () => {
      const incident = await Incident.findByPk(id);
      if (!incident) throw new Error('事件不存在');

      const rawIncident: any = incident;
      const oldLevel = rawIncident.level;
      rawIncident.level = level;
      await rawIncident.save();

      await IncidentTimeline.create({
        incident_id: id,
        event_type: TimelineEventType.LEVEL_CHANGED,
        event_title: '等级调整',
        event_description: `等级从 ${oldLevel} 级调整为 ${level} 级。原因：${reason || '无'}`,
        operator_name: operator.operator_name,
        operator_org: operator.operator_org,
        operator_role: operator.operator_role,
        occurred_at: new Date(),
        metadata: JSON.stringify({ old_level: oldLevel, new_level: level, reason })
      });

      if (level > oldLevel) {
        rawIncident.escalation_notified = true;
        await rawIncident.save();

        await this.createNotification({
          incident_id: id,
          type: level >= 3 ? NotificationType.LEVEL_UPGRADE : NotificationType.LEVEL_UPGRADE,
          channel: NotificationChannel.SYSTEM,
          title: `事件升级提醒：${rawIncident.title}`,
          content: `事件编号 ${rawIncident.incident_no} 等级从 ${oldLevel} 级升级为 ${level} 级，请相关人员关注处置。原等级：${oldLevel}级，新等级：${level}级。原因：${reason || '未说明'}`,
          priority: level >= 3 ? 'critical' : 'high',
          sender_name: operator.operator_name,
          sender_org: operator.operator_org,
          recipient_name: rawIncident.assigned_to || '相关处置人员',
          recipient_org: rawIncident.assigned_org || '相关部门',
          ack_required: true
        });
      }

      return rawIncident;
    });
  }

  async updateStatus(id: number, status: IncidentStatus, reason: string, operator: any): Promise<any> {
    return await db.transaction(async () => {
      const incident = await Incident.findByPk(id);
      if (!incident) throw new Error('事件不存在');

      const rawIncident: any = incident;
      const oldStatus = rawIncident.status;
      rawIncident.status = status;

      if (status === IncidentStatus.RESPONDING && !rawIncident.first_response_at) {
        rawIncident.first_response_at = new Date();
      }
      if (status === IncidentStatus.CLOSED) {
        rawIncident.closed_at = new Date();
      }

      await rawIncident.save();

      await IncidentTimeline.create({
        incident_id: id,
        event_type: status === IncidentStatus.CLOSED ? TimelineEventType.CLOSED : TimelineEventType.STATUS_CHANGED,
        event_title: status === IncidentStatus.CLOSED ? '事件关闭' : '状态变更',
        event_description: `状态从 ${oldStatus} 变更为 ${status}。${reason ? `原因：${reason}` : ''}`,
        operator_name: operator.operator_name,
        operator_org: operator.operator_org,
        operator_role: operator.operator_role,
        occurred_at: new Date(),
        metadata: JSON.stringify({ old_status: oldStatus, new_status: status, reason })
      });

      return rawIncident;
    });
  }

  async assignIncident(id: number, assigned_to: string, assigned_org: string, remarks: string, operator: any): Promise<any> {
    return await db.transaction(async () => {
      const incident = await Incident.findByPk(id);
      if (!incident) throw new Error('事件不存在');

      const rawIncident: any = incident;
      rawIncident.assigned_to = assigned_to;
      rawIncident.assigned_org = assigned_org;
      if (rawIncident.status === IncidentStatus.REPORTED) {
        rawIncident.status = IncidentStatus.RESPONDING;
        rawIncident.first_response_at = new Date();
      }
      await rawIncident.save();

      await IncidentTimeline.create({
        incident_id: id,
        event_type: TimelineEventType.PERSON_ASSIGNED,
        event_title: '分派责任人',
        event_description: `分派给 ${assigned_to}(${assigned_org}) 负责处置。${remarks ? `备注：${remarks}` : ''}`,
        operator_name: operator.operator_name,
        operator_org: operator.operator_org,
        occurred_at: new Date(),
        metadata: JSON.stringify({ assigned_to, assigned_org, remarks })
      });

      await this.createNotification({
        incident_id: id,
        type: NotificationType.TASK_ASSIGNED,
        channel: NotificationChannel.APP_PUSH,
        title: `新事件分派：${rawIncident.title}`,
        content: `您被分派负责处置事件 ${rawIncident.incident_no}：${rawIncident.title}。请尽快开展处置工作。${remarks ? `备注：${remarks}` : ''}`,
        priority: 'high',
        sender_name: operator.operator_name,
        sender_org: operator.operator_org,
        recipient_name: assigned_to,
        recipient_org: assigned_org,
        ack_required: true
      });

      return rawIncident;
    });
  }

  async addLocation(id: number, data: any): Promise<any> {
    return await db.transaction(async () => {
      const incident = await Incident.findByPk(id);
      if (!incident) throw new Error('事件不存在');

      const rawIncident: any = incident;
      rawIncident.longitude = data.longitude;
      rawIncident.latitude = data.latitude;
      if (data.location_description) {
        rawIncident.location_description = data.location_description;
      }
      await rawIncident.save();

      const location = await IncidentLocation.create({ ...data, incident_id: id });

      await IncidentTimeline.create({
        incident_id: id,
        event_type: TimelineEventType.LOCATION_UPDATED,
        event_title: '位置更新',
        event_description: `位置更新：经度 ${data.longitude}, 纬度 ${data.latitude}${data.location_description ? `，${data.location_description}` : ''}`,
        operator_name: data.reported_by,
        operator_org: data.reported_by_org,
        occurred_at: new Date(),
        metadata: JSON.stringify({ longitude: data.longitude, latitude: data.latitude })
      });

      return location;
    });
  }

  async addInjury(id: number, data: any): Promise<any> {
    return await db.transaction(async () => {
      const incident = await Incident.findByPk(id);
      if (!incident) throw new Error('事件不存在');

      const rawIncident: any = incident;
      const injury = await InjuryRecord.create({ ...data, incident_id: id });

      if (data.severity === 'critical' || data.severity === 'fatal') {
        const severeInjuries = await InjuryRecord.count({
          where: {
            incident_id: id,
            severity: { [Op.in]: ['critical', 'fatal'] }
          }
        });
        if (severeInjuries > 0 && rawIncident.level < IncidentLevel.LEVEL_3) {
          rawIncident.level = IncidentLevel.LEVEL_3;
          rawIncident.escalation_notified = true;
          await rawIncident.save();
        }
      }

      rawIncident.injuries_total = (rawIncident.injuries_total || 0) + 1;
      if (data.severity === 'fatal') {
        rawIncident.casualties_total = (rawIncident.casualties_total || 0) + 1;
      }
      await rawIncident.save();

      await IncidentTimeline.create({
        incident_id: id,
        event_type: TimelineEventType.INJURY_REPORTED,
        event_title: '人员伤情记录',
        event_description: `记录伤情：${data.person_role} ${data.person_name || '匿名'} - ${data.injury_type}/${data.injury_part}，严重程度：${data.severity}`,
        operator_name: data.reported_by,
        operator_org: '船端医疗',
        occurred_at: data.reported_at || new Date(),
        metadata: JSON.stringify({ severity: data.severity, injury_type: data.injury_type })
      });

      if (data.medical_transport) {
        await this.createNotification({
          incident_id: id,
          type: NotificationType.INJURY_REPORTED,
          channel: NotificationChannel.SYSTEM,
          title: `医疗支援请求：${rawIncident.title}`,
          content: `事件 ${rawIncident.incident_no} 报告需要医疗转运。伤情：${data.injury_type}，严重程度：${data.severity}。建议医院：${data.hospital_name || '就近医院'}。`,
          priority: data.severity === 'critical' || data.severity === 'fatal' ? 'critical' : 'high',
          sender_name: data.reported_by,
          sender_org: '船端医疗',
          recipient_name: '医疗协调员',
          recipient_org: '港口医疗中心',
          ack_required: true
        });
      }

      return injury;
    });
  }

  async addVessel(id: number, data: any): Promise<any> {
    return await db.transaction(async () => {
      const incident = await Incident.findByPk(id);
      if (!incident) throw new Error('事件不存在');

      const vessel = await VesselVoyage.create({ ...data, incident_id: id });

      const rawIncident: any = incident;
      const vesselCount = await VesselVoyage.count({ where: { incident_id: id } });
      rawIncident.vessel_involved = vesselCount;
      await rawIncident.save();

      await IncidentTimeline.create({
        incident_id: id,
        event_type: TimelineEventType.COMMENT,
        event_title: '关联船舶航次',
        event_description: `关联船舶：${data.vessel_name}，航次号：${data.voyage_no}，角色：${data.vessel_role}`,
        operator_name: data.operator_name || '系统',
        operator_org: data.operator_name ? '船公司' : '系统',
        occurred_at: new Date(),
        metadata: JSON.stringify({ vessel_name: data.vessel_name, voyage_no: data.voyage_no })
      });

      return vessel;
    });
  }

  async addTimeline(id: number, data: any): Promise<any> {
    const incident = await Incident.findByPk(id);
    if (!incident) throw new Error('事件不存在');

    return await IncidentTimeline.create({
      incident_id: id,
      event_type: TimelineEventType.COMMENT,
      ...data
    });
  }

  async createTask(incident_id: number, data: any): Promise<any> {
    return await db.transaction(async () => {
      const incident = await Incident.findByPk(incident_id);
      if (!incident) throw new Error('事件不存在');

      const task_no = generateTaskNo();
      const task = await DisposalTask.create({
        ...data,
        incident_id,
        task_no,
        status: TaskStatus.ASSIGNED,
        assigned_at: new Date()
      });

      const rawIncident: any = incident;
      await IncidentTimeline.create({
        incident_id,
        event_type: TimelineEventType.TASK_CREATED,
        event_title: '创建处置任务',
        event_description: `创建任务 [${task_no}]：${data.title}，分派给 ${data.assigned_to}(${data.assigned_org})`,
        operator_name: data.creator_name,
        operator_org: data.creator_org,
        occurred_at: new Date(),
        metadata: JSON.stringify({ task_id: (task as any).id, task_no, priority: data.priority })
      });

      if (rawIncident.status === IncidentStatus.REPORTED) {
        rawIncident.status = IncidentStatus.COORDINATING;
        await rawIncident.save();
      }

      await this.createNotification({
        incident_id,
        task_id: (task as any).id,
        type: NotificationType.TASK_ASSIGNED,
        channel: NotificationChannel.APP_PUSH,
        title: `新任务分派：${data.title}`,
        content: `您收到新的处置任务 [${task_no}]：${data.title}${data.description ? `\n任务描述：${data.description}` : ''}${data.due_at ? `\n截止时间：${data.due_at}` : ''}`,
        priority: data.priority === 'critical' ? 'critical' : data.priority === 'high' ? 'high' : 'normal',
        sender_name: data.creator_name,
        sender_org: data.creator_org,
        recipient_name: data.assigned_to,
        recipient_org: data.assigned_org,
        recipient_contact: data.assigned_contact,
        ack_required: true
      });

      return task;
    });
  }

  async updateTaskStatus(task_id: number, data: any): Promise<any> {
    return await db.transaction(async () => {
      const task = await DisposalTask.findByPk(task_id);
      if (!task) throw new Error('任务不存在');

      const rawTask: any = task;
      const oldStatus = rawTask.status;
      rawTask.status = data.status;
      if (data.progress !== undefined) rawTask.progress = data.progress;
      if (data.result_description) rawTask.result_description = data.result_description;
      if (data.remarks) rawTask.remarks = data.remarks;

      if (data.status === TaskStatus.IN_PROGRESS && oldStatus !== TaskStatus.IN_PROGRESS) {
        rawTask.started_at = new Date();
      }
      if (data.status === TaskStatus.COMPLETED && oldStatus !== TaskStatus.COMPLETED) {
        rawTask.completed_at = new Date();
        rawTask.progress = 100;
      }

      await rawTask.save();

      await IncidentTimeline.create({
        incident_id: rawTask.incident_id,
        event_type: data.status === TaskStatus.COMPLETED ? TimelineEventType.TASK_COMPLETED : TimelineEventType.COMMENT,
        event_title: data.status === TaskStatus.COMPLETED ? '任务完成' : '任务状态更新',
        event_description: `任务 [${rawTask.task_no}] ${rawTask.title} 状态从 ${oldStatus} 变更为 ${data.status}。${data.result_description ? `结果：${data.result_description}` : ''}`,
        operator_name: data.operator_name,
        operator_org: data.operator_org,
        occurred_at: new Date(),
        metadata: JSON.stringify({ task_id, old_status: oldStatus, new_status: data.status })
      });

      const incompleteTasks = await DisposalTask.count({
        where: {
          incident_id: rawTask.incident_id,
          status: { [Op.notIn]: [TaskStatus.COMPLETED, TaskStatus.CANCELLED] }
        }
      });

      if (incompleteTasks === 0) {
        const incident = await Incident.findByPk(rawTask.incident_id);
        if (incident) {
          const rawIncident: any = incident;
          if (rawIncident.status === IncidentStatus.COORDINATING) {
            rawIncident.status = IncidentStatus.RESOLVING;
            await rawIncident.save();
          }
        }
      }

      return rawTask;
    });
  }

  async listTasks(incident_id: number): Promise<any[]> {
    return await DisposalTask.findAll({
      where: { incident_id },
      order: [['created_at', 'DESC']]
    });
  }

  async createResourceRequest(incident_id: number, data: any): Promise<any> {
    return await db.transaction(async () => {
      const incident = await Incident.findByPk(incident_id);
      if (!incident) throw new Error('事件不存在');

      const rawIncident: any = incident;
      const request_no = generateRequestNo();
      const request = await ResourceRequest.create({
        ...data,
        incident_id,
        request_no,
        requested_at: new Date()
      });

      await IncidentTimeline.create({
        incident_id,
        event_type: TimelineEventType.RESOURCE_REQUESTED,
        event_title: '提交资源请求',
        event_description: `请求资源 [${request_no}]：${data.title}，类型：${data.resource_type}，数量：${data.quantity}，紧急程度：${data.urgency_level}`,
        operator_name: data.requester_name,
        operator_org: data.requester_org,
        occurred_at: new Date(),
        metadata: JSON.stringify({ request_id: (request as any).id, request_no, resource_type: data.resource_type, quantity: data.quantity })
      });

      await this.createNotification({
        incident_id,
        resource_request_id: (request as any).id,
        type: NotificationType.RESOURCE_REQUEST,
        channel: NotificationChannel.SYSTEM,
        title: `资源请求：${data.title}`,
        content: `事件 ${rawIncident.incident_no} 提交资源请求 [${request_no}]：${data.title}\n资源类型：${data.resource_type}${data.resource_sub_type ? `（${data.resource_sub_type}）` : ''}\n数量：${data.quantity}\n紧急程度：${data.urgency_level}\n${data.description ? `说明：${data.description}` : ''}`,
        priority: data.urgency_level === 'immediate' ? 'critical' : data.urgency_level === 'high' ? 'high' : 'normal',
        sender_name: data.requester_name,
        sender_org: data.requester_org,
        recipient_name: '资源调度员',
        recipient_org: '应急资源中心',
        ack_required: true
      });

      return request;
    });
  }

  async updateResourceRequestStatus(request_id: number, data: any): Promise<any> {
    return await db.transaction(async () => {
      const request = await ResourceRequest.findByPk(request_id);
      if (!request) throw new Error('资源请求不存在');

      const rawRequest: any = request;
      const oldStatus = rawRequest.status;
      rawRequest.status = data.status;
      if (data.reviewer_name) rawRequest.reviewer_name = data.reviewer_name;
      if (data.reviewer_org) rawRequest.reviewer_org = data.reviewer_org;
      if (data.review_comments) rawRequest.review_comments = data.review_comments;
      if (data.allocated_resource) rawRequest.allocated_resource = data.allocated_resource;
      if (data.allocated_org) rawRequest.allocated_org = data.allocated_org;
      if (data.allocated_contact) rawRequest.allocated_contact = data.allocated_contact;
      if (data.completion_remarks) rawRequest.completion_remarks = data.completion_remarks;

      if (data.status === ResourceRequestStatus.REVIEWING && !rawRequest.reviewed_at) {
        rawRequest.reviewed_at = new Date();
      }
      if (data.status === ResourceRequestStatus.DISPATCHED && !rawRequest.dispatched_at) {
        rawRequest.dispatched_at = new Date();
      }
      if (data.status === ResourceRequestStatus.ARRIVED && !rawRequest.arrived_at) {
        rawRequest.arrived_at = new Date();
      }
      if (data.status === ResourceRequestStatus.COMPLETED && !rawRequest.completed_at) {
        rawRequest.completed_at = new Date();
      }

      await rawRequest.save();

      await IncidentTimeline.create({
        incident_id: rawRequest.incident_id,
        event_type: TimelineEventType.RESOURCE_ALLOCATED,
        event_title: '资源状态更新',
        event_description: `资源请求 [${rawRequest.request_no}] 状态从 ${oldStatus} 变更为 ${data.status}。${data.allocated_resource ? `调配：${data.allocated_resource}` : ''}${data.completion_remarks ? `完成备注：${data.completion_remarks}` : ''}`,
        operator_name: data.reviewer_name || '资源调度系统',
        operator_org: data.reviewer_org || '应急资源中心',
        occurred_at: new Date(),
        metadata: JSON.stringify({ request_id, old_status: oldStatus, new_status: data.status, allocated_resource: data.allocated_resource })
      });

      return rawRequest;
    });
  }

  async listResourceRequests(incident_id: number): Promise<any[]> {
    return await ResourceRequest.findAll({
      where: { incident_id },
      order: [['created_at', 'DESC']]
    });
  }

  async createNotification(data: any): Promise<any> {
    const notification_no = generateNotificationNo();
    return await Notification.create({
      ...data,
      notification_no,
      status: NotificationStatus.SENT,
      sent_at: new Date()
    });
  }

  async acknowledgeNotification(notification_id: number, data: any): Promise<any> {
    return await db.transaction(async () => {
      const notification = await Notification.findByPk(notification_id);
      if (!notification) throw new Error('通知不存在');

      const rawNotification: any = notification;
      rawNotification.acked = true;
      rawNotification.acked_at = new Date();
      rawNotification.acked_by = data.acked_by;
      if (data.ack_comments) rawNotification.ack_comments = data.ack_comments;
      await rawNotification.save();

      if (rawNotification.incident_id) {
        await IncidentTimeline.create({
          incident_id: rawNotification.incident_id,
          event_type: TimelineEventType.ACK_RECEIVED,
          event_title: '通知回执确认',
          event_description: `通知 [${rawNotification.notification_no}] ${rawNotification.title} 已由 ${data.acked_by} 确认收到。${data.ack_comments ? `回执备注：${data.ack_comments}` : ''}`,
          operator_name: data.acked_by,
          operator_org: rawNotification.recipient_org,
          occurred_at: new Date(),
          metadata: JSON.stringify({ notification_id, notification_no: rawNotification.notification_no })
        });
      }

      return rawNotification;
    });
  }

  async listNotifications(incident_id?: number, recipient_name?: string): Promise<any[]> {
    const where: any = {};
    if (incident_id) where.incident_id = incident_id;
    if (recipient_name) where.recipient_name = recipient_name;

    return await Notification.findAll({
      where,
      order: [['created_at', 'DESC']]
    });
  }

  async addPhoto(incident_id: number, data: any, fileInfo: any): Promise<any> {
    return await db.transaction(async () => {
      const incident = await Incident.findByPk(incident_id);
      if (!incident) throw new Error('事件不存在');

      const photo_no = generatePhotoNo();
      const photo = await IncidentPhoto.create({
        ...data,
        incident_id,
        photo_no,
        file_name: fileInfo.originalname,
        file_path: fileInfo.path,
        file_size: fileInfo.size,
        mime_type: fileInfo.mimetype
      });

      await IncidentTimeline.create({
        incident_id,
        event_type: TimelineEventType.PHOTO_UPLOADED,
        event_title: '上传处置照片',
        event_description: `上传照片 [${photo_no}]：${data.title || fileInfo.originalname}，分类：${data.category}${data.description ? `，描述：${data.description}` : ''}`,
        operator_name: data.uploaded_by,
        operator_org: data.uploaded_by_org,
        occurred_at: new Date(),
        metadata: JSON.stringify({ photo_id: (photo as any).id, photo_no, category: data.category, file_name: fileInfo.originalname })
      });

      return photo;
    });
  }

  async listPhotos(incident_id: number): Promise<any[]> {
    return await IncidentPhoto.findAll({
      where: { incident_id },
      order: [['created_at', 'DESC']]
    });
  }

  async createPortRestriction(incident_id: number, data: any): Promise<any> {
    return await db.transaction(async () => {
      const incident = await Incident.findByPk(incident_id);
      if (!incident) throw new Error('事件不存在');

      const rawIncident: any = incident;
      const restriction_no = generateRestrictionNo();
      const restriction = await PortRestriction.create({
        ...data,
        incident_id,
        restriction_no
      });

      rawIncident.port_restriction_notified = true;
      await rawIncident.save();

      await IncidentTimeline.create({
        incident_id,
        event_type: TimelineEventType.PORT_RESTRICTION,
        event_title: '发布港口限制',
        event_description: `发布限制 [${restriction_no}]：${data.title}，类型：${data.restriction_type}，范围：${data.scope_name}，有效期：${data.effective_from}${data.effective_to ? ` ~ ${data.effective_to}` : ''}`,
        operator_name: data.issued_by,
        operator_org: data.issued_by_org,
        occurred_at: data.issued_at || new Date(),
        metadata: JSON.stringify({ restriction_id: (restriction as any).id, restriction_no, restriction_type: data.restriction_type, scope: data.scope })
      });

      await this.createNotification({
        incident_id,
        type: NotificationType.PORT_RESTRICTION,
        channel: NotificationChannel.SYSTEM,
        title: `港口管制通知：${data.title}`,
        content: `因事件 ${rawIncident.incident_no}，发布港口管制措施：\n${data.title}\n类型：${data.restriction_type}\n范围：${data.scope_name}${data.restriction_value ? `\n管制内容：${data.restriction_value}` : ''}\n有效期：${data.effective_from}${data.effective_to ? ` ~ ${data.effective_to}` : ' 起生效'}\n${data.affected_vessels ? `影响船舶：${data.affected_vessels}` : ''}`,
        priority: 'high',
        sender_name: data.issued_by,
        sender_org: data.issued_by_org,
        recipient_name: '所有相关方',
        recipient_org: '港口/船公司/引航站',
        ack_required: true
      });

      return restriction;
    });
  }

  async cancelPortRestriction(restriction_id: number, cancel_reason: string, operator: any): Promise<any> {
    return await db.transaction(async () => {
      const restriction = await PortRestriction.findByPk(restriction_id);
      if (!restriction) throw new Error('港口限制不存在');

      const rawRestriction: any = restriction;
      rawRestriction.status = 'cancelled';
      rawRestriction.cancelled_at = new Date();
      rawRestriction.cancelled_by = operator.name;
      rawRestriction.cancel_reason = cancel_reason;
      await rawRestriction.save();

      await IncidentTimeline.create({
        incident_id: rawRestriction.incident_id,
        event_type: TimelineEventType.PORT_RESTRICTION,
        event_title: '取消港口限制',
        event_description: `取消限制 [${rawRestriction.restriction_no}]：${rawRestriction.title}。原因：${cancel_reason}`,
        operator_name: operator.name,
        operator_org: operator.org,
        occurred_at: new Date(),
        metadata: JSON.stringify({ restriction_id, cancel_reason })
      });

      return rawRestriction;
    });
  }

  async listPortRestrictions(incident_id: number): Promise<any[]> {
    return await PortRestriction.findAll({
      where: { incident_id },
      order: [['created_at', 'DESC']]
    });
  }

  async createPostMortem(incident_id: number, data: any): Promise<any> {
    return await db.transaction(async () => {
      const incident = await Incident.findByPk(incident_id);
      if (!incident) throw new Error('事件不存在');

      const rawIncident: any = incident;
      const post_mortem_no = generatePostMortemNo();
      const postMortem = await PostMortem.create({
        ...data,
        incident_id,
        post_mortem_no
      });

      rawIncident.status = IncidentStatus.ARCHIVED;
      rawIncident.summary = data.summary;
      await rawIncident.save();

      return postMortem;
    });
  }

  async updatePostMortem(post_mortem_id: number, data: any): Promise<any> {
    const postMortem = await PostMortem.findByPk(post_mortem_id);
    if (!postMortem) throw new Error('复盘报告不存在');

    const rawPostMortem: any = postMortem;
    if (data.review_status === 'approved' && rawPostMortem.review_status !== 'approved') {
      data.approved_by = data.reviewed_by || rawPostMortem.prepared_by;
      data.approved_at = new Date();
    }

    await rawPostMortem.update(data);
    return rawPostMortem;
  }

  async getPostMortem(incident_id: number): Promise<any> {
    return await PostMortem.findOne({ where: { incident_id } });
  }

  async closeIncident(id: number, reason: string, operator: any): Promise<any> {
    return this.updateStatus(id, IncidentStatus.CLOSED, reason, operator);
  }

  async generateSummary(incident_id: number): Promise<any> {
    const incident = await this.getIncident(incident_id);
    if (!incident) throw new Error('事件不存在');

    const locations = incident.locations || [];
    const tasks = incident.tasks || [];
    const requests = incident.resource_requests || [];
    const injuries = incident.injuries || [];
    const photos = incident.photos || [];
    const timeline = incident.timeline || [];

    let responseDuration: number | null = null;
    if (incident.occurred_at && incident.first_response_at) {
      responseDuration = Math.round(
        (new Date(incident.first_response_at).getTime() - new Date(incident.occurred_at).getTime()) / 60000
      );
    }

    let totalDuration: number | null = null;
    if (incident.occurred_at && incident.closed_at) {
      totalDuration = Math.round(
        (new Date(incident.closed_at).getTime() - new Date(incident.occurred_at).getTime()) / 60000
      );
    }

    const completedTasks = tasks.filter((t: any) => t.status === 'completed').length;
    const completedRequests = requests.filter((r: any) => r.status === 'completed').length;

    const summary = {
      incident_info: {
        id: incident.id,
        incident_no: incident.incident_no,
        title: incident.title,
        type: incident.type,
        level: incident.level,
        status: incident.status,
        water_area: incident.water_area,
        occurred_at: incident.occurred_at,
        reported_at: incident.reported_at,
        closed_at: incident.closed_at,
        reporter: `${incident.reporter_name}(${incident.reporter_org})`,
        report_source: incident.report_source
      },
      duration: {
        response_minutes: responseDuration,
        total_minutes: totalDuration
      },
      impact: {
        vessel_involved: incident.vessel_involved || 0,
        casualties: incident.casualties_total || 0,
        injuries: incident.injuries_total || 0,
        missing: incident.missing_total || 0,
        injury_details: injuries.map((i: any) => ({
          role: i.person_role,
          type: i.injury_type,
          part: i.injury_part,
          severity: i.severity
        })),
        pollution_risk: incident.pollution_risk
      },
      disposal: {
        assigned_to: incident.assigned_to ? `${incident.assigned_to}(${incident.assigned_org})` : null,
        total_tasks: tasks.length,
        completed_tasks: completedTasks,
        total_requests: requests.length,
        completed_requests: completedRequests,
        photos_count: photos.length,
        vessels: (incident.vessels || []).map((v: any) => ({
          name: v.vessel_name,
          role: v.vessel_role,
          voyage: v.voyage_no
        }))
      },
      key_events: timeline
        .filter((e: any) => ['created', 'level_changed', 'closed', 'resource_allocated', 'task_completed', 'escalation', 'port_restriction'].includes(e.event_type))
        .slice(0, 20)
        .map((e: any) => ({
          time: e.occurred_at,
          type: e.event_type,
          title: e.event_title,
          description: e.event_description
        })),
      auto_summary: this.generateAutoSummary(incident, responseDuration, totalDuration, completedTasks, tasks.length, completedRequests, requests.length)
    };

    return summary;
  }

  private generateAutoSummary(
    incident: any,
    responseDuration: number | null,
    totalDuration: number | null,
    completedTasks: number,
    totalTasks: number,
    completedRequests: number,
    totalRequests: number
  ): string {
    const parts: string[] = [];

    parts.push(`事件 ${incident.incident_no}（${incident.title}）`);
    parts.push(`于 ${new Date(incident.occurred_at).toLocaleString()} 在 ${incident.water_area} 发生。`);

    if (responseDuration !== null) {
      parts.push(`首响时间约 ${responseDuration} 分钟`);
    }
    if (totalDuration !== null) {
      const hours = Math.floor(totalDuration / 60);
      const minutes = totalDuration % 60;
      parts.push(`整个处置持续 ${hours > 0 ? `${hours}小时` : ''}${minutes}分钟`);
    }
    if (responseDuration !== null || totalDuration !== null) {
      parts.push('。');
    }

    if (incident.casualties_total > 0 || incident.injuries_total > 0) {
      parts.push(`人员方面，${incident.casualties_total || 0}人死亡，${incident.injuries_total || 0}人受伤。`);
    }

    if (incident.vessel_involved > 1) {
      parts.push(`共 ${incident.vessel_involved} 艘船舶牵涉其中。`);
    }

    if (totalTasks > 0) {
      parts.push(`处置期间创建 ${totalTasks} 项任务，完成 ${completedTasks} 项`);
    }
    if (totalRequests > 0) {
      parts.push(`，发起 ${totalRequests} 次资源请求，完成 ${completedRequests} 次`);
    }
    if (totalTasks > 0 || totalRequests > 0) {
      parts.push('。');
    }

    if (incident.level >= 3) {
      parts.push(`本次事件被评定为 ${incident.level} 级（高等级事件）。`);
    }

    if (incident.pollution_risk) {
      parts.push('事件存在污染风险。');
    }

    return parts.join('');
  }

  async getStatistics(params: any): Promise<any> {
    const { start_date, end_date, water_area_code, type, level } = params;

    const where: any = {};
    if (start_date || end_date) {
      where.occurred_at = {};
      if (start_date) where.occurred_at[Op.gte] = start_date;
      if (end_date) where.occurred_at[Op.lte] = end_date;
    }
    if (water_area_code) where.water_area_code = water_area_code;
    if (type) where.type = type;
    if (level) where.level = level;

    const totalIncidents = await Incident.count({ where });

    const incidentsByLevelData = Incident.groupBy(['level'], {
      where,
      aggregations: [{ field: 'id', fn: 'COUNT', alias: 'count' }]
    });
    const incidentsByLevel = incidentsByLevelData.map((i: any) => ({ level: i.level, count: i.count || 0 }));

    const incidentsByTypeData = Incident.groupBy(['type'], {
      where,
      aggregations: [{ field: 'id', fn: 'COUNT', alias: 'count' }]
    });
    const incidentsByType = incidentsByTypeData.map((i: any) => ({ type: i.type, count: i.count || 0 }));

    const incidentsByStatusData = Incident.groupBy(['status'], {
      where,
      aggregations: [{ field: 'id', fn: 'COUNT', alias: 'count' }]
    });
    const incidentsByStatus = incidentsByStatusData.map((i: any) => ({ status: i.status, count: i.count || 0 }));

    const incidentsByWaterAreaRaw = Incident.groupBy(['water_area', 'water_area_code'], {
      where,
      aggregations: [{ field: 'id', fn: 'COUNT', alias: 'count' }]
    });
    const incidentsByWaterArea = incidentsByWaterAreaRaw
      .sort((a: any, b: any) => (b.count || 0) - (a.count || 0))
      .slice(0, 20)
      .map((i: any) => ({
        water_area: i.water_area,
        water_area_code: i.water_area_code,
        count: i.count || 0
      }));

    const highLevelWhere = { ...where, level: { [Op.gte]: 3 } };
    const highLevelCount = await Incident.count({ where: highLevelWhere });
    const closedWhere = { ...where, status: IncidentStatus.CLOSED };
    const closedIncidents = await Incident.count({ where: closedWhere });

    const incidentsWithResponse = await Incident.findAll({
      where: { ...where, first_response_at: { [Op.not]: null } }
    });

    const responseDurations = incidentsWithResponse.map((inc: any) => {
      const diff = new Date(inc.first_response_at).getTime() - new Date(inc.occurred_at).getTime();
      return Math.round(diff / 60000);
    });

    const avgResponseTime = responseDurations.length > 0
      ? Math.round(responseDurations.reduce((a, b) => a + b, 0) / responseDurations.length)
      : null;

    const maxResponseTime = responseDurations.length > 0 ? Math.max(...responseDurations) : null;
    const minResponseTime = responseDurations.length > 0 ? Math.min(...responseDurations) : null;

    const onTimeCount = responseDurations.filter((d) => d <= 30).length;
    const onTimeRate = responseDurations.length > 0 ? Math.round((onTimeCount / responseDurations.length) * 100) : null;

    const waterAreaRiskRaw = Incident.groupBy(['water_area', 'water_area_code'], {
      where: {
        ...where,
        status: { [Op.ne]: IncidentStatus.ARCHIVED }
      }
    });

    const activeStatuses = [IncidentStatus.REPORTED, IncidentStatus.RESPONDING, IncidentStatus.COORDINATING];
    const allIncidentsForRisk = await Incident.findAll({
      where: {
        ...where,
        status: { [Op.ne]: IncidentStatus.ARCHIVED }
      }
    });

    const waterAreaMap = new Map<string, any>();
    for (const inc of allIncidentsForRisk as any[]) {
      const key = `${inc.water_area}|${inc.water_area_code || ''}`;
      if (!waterAreaMap.has(key)) {
        waterAreaMap.set(key, {
          water_area: inc.water_area,
          water_area_code: inc.water_area_code,
          total_count: 0,
          high_level_count: 0,
          active_count: 0
        });
      }
      const stats = waterAreaMap.get(key)!;
      stats.total_count++;
      if ((inc.level || 0) >= 3) stats.high_level_count++;
      if (activeStatuses.includes(inc.status)) stats.active_count++;
    }

    const waterAreaRiskList = Array.from(waterAreaMap.values())
      .map((data: any) => {
        const riskScore = (data.high_level_count * 3) + (data.active_count * 2) + data.total_count;
        let riskLevel = 'low';
        if (riskScore >= 10) riskLevel = 'critical';
        else if (riskScore >= 5) riskLevel = 'high';
        else if (riskScore >= 2) riskLevel = 'medium';

        return { ...data, risk_score: riskScore, risk_level: riskLevel };
      })
      .sort((a, b) => b.risk_score - a.risk_score);

    return {
      overview: {
        total_incidents: totalIncidents,
        closed_incidents: closedIncidents,
        open_incidents: totalIncidents - closedIncidents,
        high_level_incidents: highLevelCount,
        closure_rate: totalIncidents > 0 ? Math.round((closedIncidents / totalIncidents) * 100) : 0
      },
      by_level: incidentsByLevel,
      by_type: incidentsByType,
      by_status: incidentsByStatus,
      by_water_area: incidentsByWaterArea,
      response_time: {
        avg_minutes: avgResponseTime,
        max_minutes: maxResponseTime,
        min_minutes: minResponseTime,
        on_time_rate_percent: onTimeRate,
        sample_count: responseDurations.length
      },
      water_area_risks: waterAreaRiskList
    };
  }
}

export const incidentService = new IncidentService();
