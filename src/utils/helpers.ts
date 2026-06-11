import { Request, Response, NextFunction } from 'express';

export function asyncHandler(fn: Function) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

export function generateId(prefix: string): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `${prefix}${year}${month}${day}${random}`;
}

export function generateIncidentNo(): string {
  return generateId('INC');
}

export function generateTaskNo(): string {
  return generateId('TSK');
}

export function generateRequestNo(): string {
  return generateId('REQ');
}

export function generateNotificationNo(): string {
  return generateId('NTF');
}

export function generatePhotoNo(): string {
  return generateId('PHO');
}

export function generatePostMortemNo(): string {
  return generateId('RPT');
}

export function generateRestrictionNo(): string {
  return generateId('RST');
}

export function successResponse(res: Response, data: any = null, message: string = 'success', code: number = 200) {
  return res.status(code).json({
    code,
    message,
    data
  });
}

export function errorResponse(res: Response, message: string = 'error', code: number = 500, errors: any = null) {
  return res.status(code).json({
    code,
    message,
    errors
  });
}

export function getPaginationParams(query: any) {
  const page = parseInt(query.page as string) || 1;
  const pageSize = parseInt(query.pageSize as string) || 20;
  const offset = (page - 1) * pageSize;
  return { page, pageSize, offset };
}
