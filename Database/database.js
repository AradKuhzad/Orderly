import { DatabaseSync } from "node:sqlite";
const db = new DatabaseSync("./orderly.db");

import { readFileSync } from "node:fs";
import { table } from "node:console";
const rd = readFileSync("./schema.sql", "utf-8");

db.exec(rd);

const tables = db.prepare(`
    SELECT name 
    FROM sqlite_master
    WHERE type = 'table'
    `).all();

    console.log(tables)

export { db };

