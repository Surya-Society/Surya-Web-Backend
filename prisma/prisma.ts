// prisma/prisma.ts
import { PrismaClient } from '../generated/prisma/index.js';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import { config } from 'dotenv';
import { resolve } from 'path';

// ✅ Charger .env depuis la racine
config({ path: resolve(process.cwd(), '.env') });

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  pool: Pool | undefined;
};

// ✅ S'assurer que DATABASE_URL est définie
const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  console.error('❌ DATABASE_URL n\'est pas définie dans .env');
  process.exit(1);
}

// ✅ Créer le pool avec des options explicites
const pool = globalForPrisma.pool ?? new Pool({
  connectionString: databaseUrl,
  // ✅ Options explicites pour résoudre les problèmes d'authentification
  ssl: false,
  max: 10,
  idleTimeoutMillis: 30000,
  // ✅ Ajouter le mot de passe explicitement si nécessaire
  ...(databaseUrl.includes('@') && {
    user: databaseUrl.split('://')[1]?.split(':')[0],
    password: databaseUrl.split(':')[2]?.split('@')[0],
    host: databaseUrl.split('@')[1]?.split(':')[0],
    port: parseInt(databaseUrl.split(':')[3]?.split('/')[0] || '5432'),
    database: databaseUrl.split('/').pop(),
  }),
});

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.pool = pool;
}

// ✅ Créer l'adaptateur
const adapter = new PrismaPg(pool);

export const prisma = globalForPrisma.prisma ?? new PrismaClient({ adapter });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}