import { execFileSync } from 'node:child_process';

const postgresContainer = process.env['E2E_POSTGRES_CONTAINER'] ?? 'fragrance-catalog-postgres';
const psqlInContainer = 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -v ON_ERROR_STOP=1 -qtA';

/**
 * Runs SQL against the local database of the API, inside its Docker container, and returns what it prints. Only for
 * seeding data the API cannot create, such as a failed sync, and removing it afterwards.
 */
export function runSql(sql: string): string {
  return execFileSync('docker', ['exec', '-i', postgresContainer, 'sh', '-c', psqlInContainer], {
    input: sql,
    encoding: 'utf8',
  }).trim();
}
