import { db } from './json-db';

interface ModelAttributes {
  id?: number;
  created_at?: Date;
  updated_at?: Date;
  [key: string]: any;
}

interface DBRecord {
  id?: number;
  created_at?: Date;
  updated_at?: Date;
  [key: string]: any;
}

export class BaseModel<T extends ModelAttributes> {
  protected static tableName: string;

  static getTableName(): string {
    return (this as any).tableName;
  }

  private static hydrate<U>(record: any): U {
    if (!record) return record as U;
    const instance: any = new (this as any)();
    for (const key of Object.keys(record)) {
      instance[key] = record[key];
    }
    return instance as U;
  }

  private static hydrateMany<U>(records: any[]): U[] {
    return records.map((r) => this.hydrate<U>(r));
  }

  static async create<U extends DBRecord>(data: Partial<U>, options?: any): Promise<U> {
    const record = db.create<U>((this as any).tableName, data);
    return this.hydrate<U>(record);
  }

  static async findAll<U extends DBRecord>(options?: any): Promise<U[]> {
    const records = db.findAll<U>((this as any).tableName, options);
    return this.hydrateMany<U>(records);
  }

  static async findOne<U extends DBRecord>(options?: any): Promise<U | null> {
    const record = db.findOne<U>((this as any).tableName, options);
    return record ? this.hydrate<U>(record) : null;
  }

  static async findByPk<U extends DBRecord>(id: number, options?: any): Promise<U | null> {
    const record = db.findByPk<U>((this as any).tableName, id);
    return record ? this.hydrate<U>(record) : null;
  }

  static async count(options?: any): Promise<number> {
    return db.count((this as any).tableName, options);
  }

  static async sum(field: string, options?: any): Promise<number> {
    return db.sum((this as any).tableName, field, options);
  }

  static async findAndCountAll<U extends DBRecord>(options?: any): Promise<{ rows: U[]; count: number }> {
    const result = db.findAndCountAll<U>((this as any).tableName, options);
    return {
      rows: this.hydrateMany<U>(result.rows),
      count: result.count
    };
  }

  static async update<U extends DBRecord>(values: Partial<U>, options: any): Promise<number> {
    return db.update<U>((this as any).tableName, values, options);
  }

  static async destroy(options?: any): Promise<number> {
    return db.destroy((this as any).tableName, options);
  }

  static groupBy(groupFields: string[], options?: any): any[] {
    return db.groupBy((this as any).tableName, groupFields, options);
  }

  async save(options?: any): Promise<this> {
    const tableName = (this.constructor as any).tableName;
    const data: any = {};
    for (const key of Object.keys(this)) {
      data[key] = (this as any)[key];
    }
    if (data.id) {
      db.updateById(tableName, data.id, data);
    }
    (this as any).updated_at = new Date();
    return this;
  }

  async update(values: Partial<T>, options?: any): Promise<this> {
    for (const key of Object.keys(values)) {
      (this as any)[key] = (values as any)[key];
    }
    (this as any).updated_at = new Date();
    return this.save();
  }

  async destroy(): Promise<void> {
    const tableName = (this.constructor as any).tableName;
    const id = (this as any).id;
    if (id) {
      db.destroy(tableName, { where: { id } });
    }
  }

  toJSON(): any {
    const result: any = {};
    for (const key of Object.keys(this)) {
      result[key] = (this as any)[key];
    }
    return result;
  }
}

export function hasMany(target: any, options: { foreignKey: string; as: string }) {
  const sourceModel = (target as any).tableName ? target : null;
  if (sourceModel) {
    return;
  }
}

export function belongsTo(target: any, options: { foreignKey: string }) {
  return;
}

export default {
  BaseModel,
  hasMany,
  belongsTo
};
