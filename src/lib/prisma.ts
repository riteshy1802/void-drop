import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../../generated/prisma/client';

const prismaClientSingleton = () => {
  // 1. Setup the PG Pool
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  // 2. Setup the Adapter
  const adapter = new PrismaPg(pool);
  // 3. Return the Client with the adapter
  return new PrismaClient({ adapter });
}

declare global {
  var prisma: undefined | ReturnType<typeof prismaClientSingleton>
}

const prisma = globalThis.prisma ?? prismaClientSingleton()

export default prisma

if (process.env.NODE_ENV !== 'production') globalThis.prisma = prisma