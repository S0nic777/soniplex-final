export const db = {
  request: {
    count: async (args?: any) => 0,
    findMany: async (args?: any) => [],
    create: async (args?: any) => ({})
  },
  user: {
    count: async () => 0,
    findUnique: async (args?: any) => null,
    create: async (args?: any) => ({})
  }
};
