import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import * as controller from '../controllers/incidentController';
import {
  validate,
  validateQuery,
  incidentSchema,
  incidentLevelSchema,
  incidentStatusSchema,
  incidentAssignmentSchema,
  locationSchema,
  injurySchema,
  vesselVoyageSchema,
  taskSchema,
  taskStatusSchema,
  resourceRequestSchema,
  resourceRequestStatusSchema,
  notificationSchema,
  notificationAckSchema,
  photoSchema,
  postMortemSchema,
  portRestrictionSchema,
  timelineSchema,
  incidentQuerySchema
} from '../utils/validators';

const router = Router();

const uploadDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, `photo-${uniqueSuffix}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('仅支持图片文件格式 (jpeg, jpg, png, gif, webp)'));
    }
  }
});

router.get('/', validateQuery(incidentQuerySchema), controller.listIncidents);
router.get('/statistics', controller.getStatistics);
router.post('/', validate(incidentSchema), controller.createIncident);
router.get('/:id', controller.getIncident);
router.post('/:id/level', validate(incidentLevelSchema), controller.updateIncidentLevel);
router.post('/:id/status', validate(incidentStatusSchema), controller.updateIncidentStatus);
router.post('/:id/assign', validate(incidentAssignmentSchema), controller.assignIncident);
router.post('/:id/close', controller.closeIncident);

router.post('/:id/locations', validate(locationSchema), controller.addLocation);

router.post('/:id/injuries', validate(injurySchema), controller.addInjury);
router.get('/:id/injuries', controller.listInjuries);

router.post('/:id/vessels', validate(vesselVoyageSchema), controller.addVessel);
router.get('/:id/vessels', controller.listVessels);

router.post('/:id/timeline', validate(timelineSchema), controller.addTimeline);
router.get('/:id/timeline', controller.listTimeline);

router.post('/:id/tasks', validate(taskSchema), controller.createTask);
router.patch('/tasks/:taskId', validate(taskStatusSchema), controller.updateTaskStatus);
router.get('/:id/tasks', controller.listTasks);

router.post('/:id/resource-requests', validate(resourceRequestSchema), controller.createResourceRequest);
router.patch('/resource-requests/:requestId', validate(resourceRequestStatusSchema), controller.updateResourceRequestStatus);
router.get('/:id/resource-requests', controller.listResourceRequests);

router.post('/:id/notifications', validate(notificationSchema), controller.createNotification);
router.post('/notifications', validate(notificationSchema), controller.createNotification);
router.post('/notifications/:id/ack', validate(notificationAckSchema), controller.acknowledgeNotification);
router.get('/notifications', controller.listNotifications);

router.post('/:id/photos', upload.single('photo'), controller.uploadPhoto);
router.get('/:id/photos', controller.listPhotos);

router.post('/:id/port-restrictions', validate(portRestrictionSchema), controller.createPortRestriction);
router.post('/port-restrictions/:restrictionId/cancel', controller.cancelPortRestriction);
router.get('/:id/port-restrictions', controller.listPortRestrictions);

router.post('/:id/post-mortems', validate(postMortemSchema), controller.createPostMortem);
router.patch('/post-mortems/:postMortemId', controller.updatePostMortem);
router.get('/:id/post-mortems', controller.getPostMortem);
router.get('/:id/summary', controller.generateIncidentSummary);

export default router;
