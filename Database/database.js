import { DatabaseSync } from "node:sqlite";
const db = new DatabaseSync("./orderly.db");

import { readFileSync } from "node:fs";
import { isDeepStrictEqual } from "node:util";
const rd = readFileSync("./schema.sql", "utf-8");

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

