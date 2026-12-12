import { DatabaseSync } from "node:sqlite";
const db = new DatabaseSync("./orderly.db");

import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new DatabaseSync(path.join(__dirname, "orderly.db"));

db.exec("PRAGMA foreign_keys = ON;")

const rd = readFileSync(path.join(__dirname, "schema.sql"),
    "utf-8"
);

db.exec(rd);

const insertUser = db.prepare(`
    INSERT INTO Users (username, email, password_hash)
    VALUES (?, ?, ?)
`);

/*const result = insertUser.run(
    "Arad",
    "AradKuhzad@gmail.com",
    "test"
)
*/

//console.log("User ID:", result.lastInsertRowid);

const users = db.prepare(`
    SELECT * FROM Users
    `).all();

    console.log(users)

export { db };

