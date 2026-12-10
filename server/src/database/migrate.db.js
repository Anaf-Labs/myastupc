import pool from "./postgres.db.js";
import fs from "fs";
import path from "path";

const doMigration = async () => {
    const fileName = process.argv[2];

    if (!fileName) {
        console.error("No file name provided.");
        process.exit(1);
    };

    try {
        const sqlPath = path.resolve(process.cwd(), "src", "migrations", `${fileName}.sql`);
        if (!fs.existsSync(sqlPath)) {
            console.error("File not found.");
            process.exit(1);
        };
        const sql = fs.readFileSync(sqlPath, "utf-8");
        console.log("Running migration...");
        await pool.query(sql);
        console.log("Migration success.");
    } catch(error) {
        console.error("Error migrating database:",error.message);
    } finally {
        await pool.end();
        process.exit();
    };
};

doMigration();