import { config } from "dotenv";
import path from "path";
import { EnvSchema } from "../utils/zode.schema.js";

if (process.env.NOD_ENV!=="production")
    config({path: path.resolve(process.cwd(), ".env")});

const _env = EnvSchema.safeParse(process.env);

if (!_env.success) {
    console.error("Invalid Environment Variables.");
    console.table(_env.error.flatten().fieldErrors);
    process.exit(1);
};

export const env = _env.data;