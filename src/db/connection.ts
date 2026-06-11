import { db } from './json-db';

const sequelize: any = {
  authenticate: async () => Promise.resolve(),
  sync: async () => { db.persist(); return Promise.resolve(); },
  close: () => { db.persist(); },
  fn: (fnName: string, col: string) => ({ fn: fnName, col }),
  col: (name: string) => ({ col: name }),
  literal: (value: string) => ({ literal: value })
};

export default sequelize;
export { Op } from './json-db';
