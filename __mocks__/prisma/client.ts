// Mock Prisma client for testing
export const mockPrisma = {
  note: {
    create: jest.fn()
  }
};

// Mock implementation of the actual prisma client
export const prisma = mockPrisma;
export default mockPrisma;