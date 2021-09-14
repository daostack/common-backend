import { inputObjectType } from 'nexus';

export const EntitiesIdsInput = inputObjectType({
  name: 'EntitiesIds',
  definition(t) {
    t.nonNull.list.nonNull.id('ids');
  }
});