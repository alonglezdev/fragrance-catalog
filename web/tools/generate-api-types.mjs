import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import openapiTS, { astToString } from 'openapi-typescript';

const defaultOpenApiUrl = 'http://localhost:59146/openapi/v1.json';
const openApiUrl = process.env['API_OPENAPI_URL'] ?? defaultOpenApiUrl;
const outputPath = join(import.meta.dirname, '..', 'src', 'app', 'core', 'api', 'api-types.ts');

const ast = await openapiTS(new URL(openApiUrl));
writeFileSync(outputPath, astToString(ast));
console.log(`API types written to ${outputPath} from ${openApiUrl}`);
