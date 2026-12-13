import { db } from "./../Database/database.js";
import express from "express";
import { scrypt, randomBytes, timingSafeEqual, createHash } from "crypto";
import { promisify  } from "util";
const app = express();
app.use(express.json());

const scryptAsync = promisify(scrypt);

app.post("/register", async (req, res) => {
    const { email, username, password } = req.body;
    if (!email || !username || !password) {
        res.status(400).json({
            error: "Fill it!"
        });
        return;
    }else {
        const salt = randomBytes(16);
        const hashedPassword = await scryptAsync(password, salt, 64);
        res.status(200).json({
            message: "It work successfully"
        })
    }
    
});


app.listen(3000, () => {
    console.log("app is running on port 3000");
});
