import pkg from "pg";
import { env } from "../config/env.js";

const { Pool } = pkg;
const pool = new Pool({
    connectionString: env.DATABASE_URL,
    ...(env.NODE_ENV==="production&&" && {
        ssl: {
            rejectUnauthorized: true,
        }
    }),
    max: 10,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 10000,
});

export default pool;