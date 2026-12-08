import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import openapiTS, { astToString } from "openapi-typescript";
import ts from "typescript";

const { values } = parseArgs({
  options: {
    check: { type: "boolean", default: false },
    schema: { type: "string" },
  },
});

const schema = values.schema
  ? pathToFileURL(resolve(values.schema))
  : new URL("../../CafeManagementSystem/docs/api-contract.openapi.yaml", import.meta.url);
const ast = await openapiTS(schema, {
  defaultNonNullable: false,
  transform(schemaObject) {
    if (schemaObject.type === "string" && schemaObject.format === "binary") {
      return ts.factory.createTypeReferenceNode("Blob");
    }
  },
});
const header = "// Generated from the Spring OpenAPI contract. Refresh with npm run dto:generate.\n";
const output = header + astToString(ast).replaceAll("\r\n", "\n");

for (const app of ["userapp", "staffapp", "my-app"]) {
  const directory = new URL(`../${app}/dto/`, import.meta.url);
  const target = new URL("generated.ts", directory);
  if (values.check) {
    const existing = await readFile(target, "utf8");
    if (existing.replaceAll("\r\n", "\n") !== output) {
      console.error(`${app}/dto/generated.ts differs from the Spring contract. Run npm run dto:generate.`);
      process.exitCode = 1;
    }
  } else {
    await mkdir(directory, { recursive: true });
    await writeFile(target, output);
    console.log(`Generated ${fileURLToPath(target)}`);
  }
}
