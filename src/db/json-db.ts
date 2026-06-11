import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(__dirname, '../../data');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

interface DBRecord {
  id?: number;
  created_at?: Date;
  updated_at?: Date;
  [key: string]: any;
}

class JsonDatabase {
  private dbPath: string;
  private data: Record<string, DBRecord[]>;
  private sequences: Record<string, number>;
  private saveTimer: NodeJS.Timeout | null = null;

  constructor() {
    this.dbPath = path.join(DATA_DIR, 'database.json');
    this.data = {};
    this.sequences = {};
    this.load();
  }

  private load() {
    try {
      if (fs.existsSync(this.dbPath)) {
        const raw = fs.readFileSync(this.dbPath, 'utf-8');
        const parsed = JSON.parse(raw);
        this.data = parsed.data || {};
        this.sequences = parsed.sequences || {};
        this.deserializeDates();
      }
    } catch (e) {
      console.warn('加载数据库文件失败，将创建新数据库:', e);
      this.data = {};
      this.sequences = {};
    }
  }

  private deserializeDates() {
    const dateFields = [
      'occurred_at', 'reported_at', 'first_response_at', 'closed_at',
      'assigned_at', 'due_at', 'started_at', 'completed_at',
      'requested_at', 'reviewed_at', 'dispatched_at', 'arrived_at',
      'sent_at', 'acked_at', 'taken_at', 'issued_at', 'effective_from',
      'effective_to', 'cancelled_at', 'prepared_at', 'reviewed_at',
      'approved_at', 'etd', 'eta', 'reported_at', 'occurred_at',
      'created_at', 'updated_at'
    ];

    for (const table of Object.keys(this.data)) {
      for (const record of this.data[table]) {
        for (const field of dateFields) {
          if (record[field] && typeof record[field] === 'string') {
            const d = new Date(record[field]);
            if (!isNaN(d.getTime())) {
              record[field] = d;
            }
          }
        }
      }
    }
  }

  private scheduleSave() {
    if (this.saveTimer) {
      clearTimeout(this.saveTimer);
    }
    this.saveTimer = setTimeout(() => {
      this.persist();
      this.saveTimer = null;
    }, 100);
  }

  persist() {
    try {
      const toSave = {
        data: this.data,
        sequences: this.sequences,
        savedAt: new Date().toISOString()
      };
      const tmpPath = this.dbPath + '.tmp';
      fs.writeFileSync(tmpPath, JSON.stringify(toSave, null, 2), 'utf-8');
      fs.renameSync(tmpPath, this.dbPath);
    } catch (e) {
      console.error('保存数据库失败:', e);
    }
  }

  private ensureTable(tableName: string) {
    if (!this.data[tableName]) {
      this.data[tableName] = [];
    }
    if (this.sequences[tableName] === undefined) {
      this.sequences[tableName] = 0;
    }
  }

  private nextId(tableName: string): number {
    this.ensureTable(tableName);
    this.sequences[tableName] = (this.sequences[tableName] || 0) + 1;
    return this.sequences[tableName];
  }

  create<T extends DBRecord>(tableName: string, record: Partial<T>): T {
    this.ensureTable(tableName);
    const id = record.id || this.nextId(tableName);
    const now = new Date();
    const newRecord: any = {
      ...record,
      id,
      created_at: record.created_at || now,
      updated_at: record.updated_at || now
    };
    this.data[tableName].push(newRecord);
    this.scheduleSave();
    return newRecord as T;
  }

  findAll<T extends DBRecord>(
    tableName: string,
    options?: {
      where?: Record<string, any>;
      order?: [string, 'ASC' | 'DESC'][];
      limit?: number;
      offset?: number;
    }
  ): T[] {
    this.ensureTable(tableName);
    let results = [...this.data[tableName]] as T[];

    if (options?.where) {
      results = this.applyWhere(results, options.where);
    }

    if (options?.order) {
      for (const [field, direction] of options.order) {
        results.sort((a: any, b: any) => {
          let va = a[field];
          let vb = b[field];
          if (va instanceof Date) va = va.getTime();
          if (vb instanceof Date) vb = vb.getTime();
          if (va < vb) return direction === 'ASC' ? -1 : 1;
          if (va > vb) return direction === 'ASC' ? 1 : -1;
          return 0;
        });
      }
    }

    if (options?.offset !== undefined) {
      results = results.slice(options.offset);
    }
    if (options?.limit !== undefined) {
      results = results.slice(0, options.limit);
    }

    return results;
  }

  findOne<T extends DBRecord>(
    tableName: string,
    options?: {
      where?: Record<string, any>;
      order?: [string, 'ASC' | 'DESC'][];
    }
  ): T | null {
    const results = this.findAll<T>(tableName, { ...options, limit: 1 });
    return results.length > 0 ? results[0] : null;
  }

  findByPk<T extends DBRecord>(tableName: string, id: number): T | null {
    return this.findOne<T>(tableName, { where: { id } });
  }

  count(tableName: string, options?: { where?: Record<string, any> }): number {
    return this.findAll(tableName, options).length;
  }

  update<T extends DBRecord>(
    tableName: string,
    values: Partial<T>,
    options?: { where?: Record<string, any> }
  ): number {
    this.ensureTable(tableName);
    const records = options?.where ? this.applyWhere(this.data[tableName], options.where) : this.data[tableName];
    const now = new Date();
    let count = 0;

    for (const record of records) {
      for (const key of Object.keys(values)) {
        (record as any)[key] = (values as any)[key];
      }
      (record as any).updated_at = now;
      count++;
    }

    if (count > 0) {
      this.scheduleSave();
    }
    return count;
  }

  updateById<T extends DBRecord>(tableName: string, id: number, values: Partial<T>): T | null {
    this.ensureTable(tableName);
    const record = this.data[tableName].find((r: any) => r.id === id);
    if (!record) return null;

    const now = new Date();
    for (const key of Object.keys(values)) {
      (record as any)[key] = (values as any)[key];
    }
    (record as any).updated_at = now;
    this.scheduleSave();
    return record as T;
  }

  destroy(tableName: string, options?: { where?: Record<string, any> }): number {
    this.ensureTable(tableName);
    const beforeLen = this.data[tableName].length;
    if (options?.where) {
      const toDeleteIds = new Set(this.applyWhere(this.data[tableName], options.where).map((r: any) => r.id));
      this.data[tableName] = this.data[tableName].filter((r: any) => !toDeleteIds.has(r.id));
    } else {
      this.data[tableName] = [];
    }
    const deleted = beforeLen - this.data[tableName].length;
    if (deleted > 0) {
      this.scheduleSave();
    }
    return deleted;
  }

  findAndCountAll<T extends DBRecord>(
    tableName: string,
    options?: {
      where?: Record<string, any>;
      order?: [string, 'ASC' | 'DESC'][];
      limit?: number;
      offset?: number;
    }
  ): { rows: T[]; count: number } {
    this.ensureTable(tableName);
    const all = options?.where ? this.applyWhere(this.data[tableName], options.where) : this.data[tableName];
    const count = all.length;
    let rows = [...all] as T[];

    if (options?.order) {
      for (const [field, direction] of options.order) {
        rows.sort((a: any, b: any) => {
          let va = a[field];
          let vb = b[field];
          if (va instanceof Date) va = va.getTime();
          if (vb instanceof Date) vb = vb.getTime();
          if (va < vb) return direction === 'ASC' ? -1 : 1;
          if (va > vb) return direction === 'ASC' ? 1 : -1;
          return 0;
        });
      }
    }

    if (options?.offset !== undefined) {
      rows = rows.slice(options.offset);
    }
    if (options?.limit !== undefined) {
      rows = rows.slice(0, options.limit);
    }

    return { rows, count };
  }

  sum(
    tableName: string,
    field: string,
    options?: { where?: Record<string, any> }
  ): number {
    const records = this.findAll(tableName, options);
    return records.reduce((acc: number, r: any) => {
      const v = r[field];
      return acc + (typeof v === 'number' ? v : 0);
    }, 0);
  }

  groupBy(
    tableName: string,
    groupFields: string[],
    options?: { where?: Record<string, any>; aggregations?: { field: string; fn: 'COUNT' | 'SUM'; alias?: string }[] }
  ): any[] {
    this.ensureTable(tableName);
    let records = this.data[tableName];
    if (options?.where) {
      records = this.applyWhere(records, options.where);
    }

    const groups = new Map<string, any[]>();
    for (const record of records) {
      const key = groupFields.map((f) => JSON.stringify((record as any)[f])).join('|');
      if (!groups.has(key)) {
        groups.set(key, []);
      }
      groups.get(key)!.push(record);
    }

    const results: any[] = [];
    for (const [key, groupRecords] of groups) {
      const result: any = {};
      groupFields.forEach((f, i) => {
        const keyParts = key.split('|');
        result[f] = JSON.parse(keyParts[i]);
      });

      if (options?.aggregations) {
        for (const agg of options.aggregations) {
          const alias = agg.alias || `${agg.fn.toLowerCase()}_${agg.field}`;
          if (agg.fn === 'COUNT') {
            result[alias] = groupRecords.length;
          } else if (agg.fn === 'SUM') {
            result[alias] = groupRecords.reduce((acc, r: any) => acc + (typeof r[agg.field] === 'number' ? r[agg.field] : 0), 0);
          }
        }
      }
      results.push(result);
    }

    return results;
  }

  private applyWhere<T extends DBRecord>(records: T[], where: Record<string, any>): T[] {
    return records.filter((record: any) => {
      for (const key of Object.keys(where)) {
        const condition = where[key];

        if (key === '[Op.or]' || key === '$or' || key === 'or') {
          const orConditions = condition as Record<string, any>[];
          const orResult = orConditions.some((orCond) => {
            return this.applyWhere([record], orCond).length > 0;
          });
          if (!orResult) return false;
          continue;
        }

        if (key === '[Op.and]' || key === '$and' || key === 'and') {
          const andConditions = condition as Record<string, any>[];
          for (const andCond of andConditions) {
            if (this.applyWhere([record], andCond).length === 0) return false;
          }
          continue;
        }

        const recordValue = record[key];

        if (condition === null || condition === undefined) {
          if (recordValue !== null && recordValue !== undefined) return false;
          continue;
        }

        if (typeof condition === 'object' && !(condition instanceof Date)) {
          if ('[Op.like]' in condition || condition['$like']) {
            const pattern = (condition['[Op.like]'] || condition['$like']) as string;
            const regex = new RegExp('^' + pattern.replace(/%/g, '.*').replace(/_/g, '.') + '$', 'i');
            if (!regex.test(String(recordValue || ''))) return false;
            continue;
          }
          if ('[Op.gte]' in condition || condition['$gte']) {
            const target = condition['[Op.gte]'] || condition['$gte'];
            const rv = recordValue instanceof Date ? recordValue.getTime() : recordValue;
            const tv = target instanceof Date ? target.getTime() : target;
            if (rv < tv) return false;
            continue;
          }
          if ('[Op.lte]' in condition || condition['$lte']) {
            const target = condition['[Op.lte]'] || condition['$lte'];
            const rv = recordValue instanceof Date ? recordValue.getTime() : recordValue;
            const tv = target instanceof Date ? target.getTime() : target;
            if (rv > tv) return false;
            continue;
          }
          if ('[Op.gt]' in condition || condition['$gt']) {
            const target = condition['[Op.gt]'] || condition['$gt'];
            const rv = recordValue instanceof Date ? recordValue.getTime() : recordValue;
            const tv = target instanceof Date ? target.getTime() : target;
            if (rv <= tv) return false;
            continue;
          }
          if ('[Op.lt]' in condition || condition['$lt']) {
            const target = condition['[Op.lt]'] || condition['$lt'];
            const rv = recordValue instanceof Date ? recordValue.getTime() : recordValue;
            const tv = target instanceof Date ? target.getTime() : target;
            if (rv >= tv) return false;
            continue;
          }
          if ('[Op.ne]' in condition || condition['$ne']) {
            if (recordValue === (condition['[Op.ne]'] || condition['$ne'])) return false;
            continue;
          }
          if ('[Op.in]' in condition || condition['$in']) {
            const values = condition['[Op.in]'] || condition['$in'];
            if (!Array.isArray(values) || !values.includes(recordValue)) return false;
            continue;
          }
          if ('[Op.notIn]' in condition || condition['$notIn']) {
            const values = condition['[Op.notIn]'] || condition['$notIn'];
            if (Array.isArray(values) && values.includes(recordValue)) return false;
            continue;
          }
          if ('[Op.not]' in condition || condition['$not']) {
            const notCond = { [key]: condition['[Op.not]'] || condition['$not'] };
            if (this.applyWhere([record], notCond).length > 0) return false;
            continue;
          }
        }

        if (recordValue instanceof Date && condition instanceof Date) {
          if (recordValue.getTime() !== condition.getTime()) return false;
        } else {
          if (recordValue !== condition) return false;
        }
      }
      return true;
    });
  }

  async transaction<T>(fn: (tx: JsonDatabase) => Promise<T>): Promise<T> {
    const snapshot = JSON.parse(JSON.stringify({ data: this.data, sequences: this.sequences }));
    try {
      const result = await fn(this);
      this.persist();
      return result;
    } catch (e) {
      this.data = snapshot.data;
      this.sequences = snapshot.sequences;
      this.deserializeDates();
      throw e;
    }
  }

  async authenticate(): Promise<void> {
    return Promise.resolve();
  }

  async sync(): Promise<void> {
    this.persist();
    return Promise.resolve();
  }

  close(): void {
    this.persist();
  }

  fn(fnName: string, col: string): any {
    return { fn: fnName, col };
  }

  col(name: string): any {
    return { col: name };
  }

  literal(value: string): any {
    return { literal: value };
  }
}

export const db = new JsonDatabase();

export const Op = {
  and: '[Op.and]',
  or: '[Op.or]',
  eq: '[Op.eq]',
  ne: '[Op.ne]',
  is: '[Op.is]',
  not: '[Op.not]',
  col: '[Op.col]',
  gt: '[Op.gt]',
  gte: '[Op.gte]',
  lt: '[Op.lt]',
  lte: '[Op.lte]',
  between: '[Op.between]',
  notBetween: '[Op.notBetween]',
  in: '[Op.in]',
  notIn: '[Op.notIn]',
  like: '[Op.like]',
  notLike: '[Op.notLike]',
  startsWith: '[Op.startsWith]',
  endsWith: '[Op.endsWith]',
  substring: '[Op.substring]',
  regexp: '[Op.regexp]'
};

export default db;
