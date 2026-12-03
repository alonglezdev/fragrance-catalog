import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import openapiTS, { astToString } from 'openapi-typescript';
import ts from 'typescript';

const defaultOpenApiUrl = 'http://localhost:59146/openapi/v1.json';
const openApiUrl = process.env['API_OPENAPI_URL'] ?? defaultOpenApiUrl;
const outputPath = join(import.meta.dirname, '..', 'src', 'app', 'core', 'api', 'api-types.ts');
const numericTypes = new Set(['number', 'integer']);

const isNumberAcceptedAsString = (schemaObject) =>
  Array.isArray(schemaObject.type) &&
  schemaObject.type.includes('string') &&
  schemaObject.type.some((type) => numericTypes.has(type));

const numberType = () => ts.factory.createKeywordTypeNode(ts.SyntaxKind.NumberKeyword);

const nullableNumberType = () =>
  ts.factory.createUnionTypeNode([
    numberType(),
    ts.factory.createLiteralTypeNode(ts.factory.createNull()),
  ]);

const transformNumbers = (schemaObject) => {
  if (!isNumberAcceptedAsString(schemaObject)) {
    return undefined;
  }
  return schemaObject.type.includes('null') ? nullableNumberType() : numberType();
};

const ast = await openapiTS(new URL(openApiUrl), { transform: transformNumbers });
writeFileSync(outputPath, astToString(ast));
console.log(`API types written to ${outputPath} from ${openApiUrl}`);
