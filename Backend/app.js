import { db } from "./../Database/database.js";
import express from "express";
import { scrypt, randomBytes, timingSafeEqual, createHash } from "crypto";
import { promisify  } from "util";
const app = express();
app.use(express.json());

const scryptAsync = promisify(scrypt);

// Enable CORS for frontend requests
app.use((req, res, next) => {
    res.header("Access-Control-Allow-Origin", "*");
    res.header("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE, OPTIONS");
    res.header("Access-Control-Allow-Headers", "Content-Type, Authorization");

    if (req.method === "OPTIONS") {
        return res.sendStatus(204);
    }

    next();
});

app.post("/register", async (req, res) => {
    const { email, username, password } = req.body;
    if (!email || !username || !password) {
        return res.status(400).json({
            error: "Fill it!"
        });
    }
  try {
    const salt = randomBytes(16);
    const hashedPassword = await scryptAsync(password, salt, 64);
    const saltHex = salt.toString("hex");
    const hashHex = hashedPassword.toString("hex");
    const stored = `${saltHex}:${hashHex}`;

    db.prepare(
        "INSERT INTO Users (email, username, password_hash) VALUES (?, ?, ?)"
    ).run(email, username, stored);
    return res.status(201).json({
         message: "User registered" 
        });
  } catch (error) {
    console.error(error);

    if (error.code === "ERR_SQLITE_CONSTRAINT_UNIQUE") {
        return res.status(409).json({
            error: "Email already exists"
        });
    }

    return res.status(500).json({
        error: "Something went wrong!"
    });
    }
});

app.post("/login", async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({
            error: "Fill it!"
        })
    }
    try {
        const user = db.prepare(`
            SELECT * FROM Users WHERE email= ?
            `).get(email);

            if (!user) {
            return res.status(401).json({
            error: "Invalid email or password"
        });
} 

        const [saltHex, hashHex] = user.password_hash.split(":");
        const salt = Buffer.from(saltHex, "hex");
        const inputHash = await scryptAsync(password, salt, 64);
        const storedHash = Buffer.from(hashHex, "hex");
        const compare = timingSafeEqual(inputHash, storedHash); 
        if (!compare) {
            return res.status(401).json({
                error: "Invalid email or password."
            })
        };

        const token = randomBytes(32).toString("hex");
        const tokenHash = createHash("sha256").update(token).digest("hex");
        const expiresAt = new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString();
        const sessionId = randomBytes(16).toString("hex");

        db.prepare(`
            INSERT INTO Sessions (id, user_id, token_hash, expires_at) VALUES (?, ?, ?, ?)
            `).run(sessionId, user.id, tokenHash, expiresAt);
            return res.status(200).json({
                message: "Success!",
                token: token
            });
        
    } catch (error) {
        console.log(error)
        res.status(500).json({
            error: "Something went wrong! try again later" 
        })
    }
       
});


function authMiddleware(req, res, next) {
    const token = req.headers.authorization;
    if (!token) {
        return res.status(401).json({
            error: "Unauthorized!"
        });
    }
        const parts = token.split(" ");
        if (parts.length !== 2 || parts[0] !== "Bearer" || !parts[1]) {
            return res.status(401).json({
                error: "Invalid token format!"
            })
        }
        const tokenValue = parts[1];
        
        const tokenHash = createHash("sha256").update(tokenValue).digest("hex");

        console.log("SESSION COUNT:", db.prepare(
            "SELECT COUNT(*) AS total FROM Sessions"
        ).get());

        console.log("ALL HASHES:", db.prepare(
            "SELECT token_hash FROM Sessions"
        ).all());

        const session = db.prepare(`
            SELECT * FROM Sessions WHERE token_hash = ?
            `).get(tokenHash);

            console.log("SESSION:", session);

            if (!session) {
                return res.status(401).json({
                    error: "Unauthorized!"
                })
            }

            if (Date.parse(session.expires_at) <= Date.now()) {
                return res.status(401).json({
                    error: "It has expired."
                })
            } else {
                const user = db.prepare(`
                    SELECT id, username, email, role FROM Users WHERE id = ?
                    `).get(session.user_id);

                    console.log("USER:", user);

                    if (!user) {
                        return res.status(401).json({
                            error: "Unauthorized!"
                        })
                    }
                req.user = user;
            }
            next();
};

app.get("/profile", authMiddleware, (req, res) => {
    res.json({
        user: req.user
    });
});

app.get("/orders", authMiddleware, (req, res) => {
    try {
        const orders = db.prepare(`
        SELECT id, product, quantity, price, status, created_at 
        FROM Orders WHERE user_id = ?
        `).all(req.user.id);

       return res.json({
            orders: orders
        });

    } catch(error) {
        console.error(error);
        res.status(500).json({
            error: "Internal server error!"
        })
    }
});

app.post("/orders", authMiddleware, (req, res) => {
    const { price, product, quantity } = req.body;
    try {
        if (typeof product !== "string" ||
          product.trim() === "" ||
          !Number.isInteger(quantity) || quantity <= 0 ||
          !Number.isFinite(price) || price < 0) {
            return res.status(400).json({
            error: "Inavlid order data!"
        });
    }
        db.prepare(`
            INSERT INTO Orders (user_id, product, quantity, price, status) 
            VALUES (?, ?, ?, ?, 'Pending')
            `).run(req.user.id, product.trim(), quantity, price);

    return res.status(201).json({
        message: "Order created successfully!"
    })
    } catch(error) {
        console.error(error);

        return res.status(500).json({
            error: "Internal server error!"
        });
    }
    
});


function managerOnly(req, res, next) {
    if (req.user.role !== 'manager') {
        return res.status(403).json({
            error: "Access denied!"
        })
    }
    next();
}


app.get("/users", authMiddleware, managerOnly, (req, res) => {
    try {
     const getinfoU = db.prepare(`
        SELECT id, username, email, role FROM Users
        `).all();
        return res.json({
            users: getinfoU 
        });   
    } catch (error) {
        console.log(error)
        res.status(500).json({
            error: "Internal server error!"
        })
    }
});

app.patch("/orders/:id/status", authMiddleware, managerOnly, (req, res) => {
    const orderId = Number(req.params.id);
    const { status } = req.body;
    try {
    const validStatuses = ['Pending', 'Processing', 'Delivered', 'Cancelled']; 

    if (!Number.isInteger(orderId) || orderId <= 0) {
        return res.status(400).json({
            error: "Invalid order ID!"
        });
    }

    if (!validStatuses.includes(status)) {
        return res.status(400).json({
            error: "Invalid Status!"
        });
    };

        const result = db.prepare(`
        UPDATE Orders 
        SET status = ?
        WHERE id = ?
        `).run(status, orderId);

        if (result.changes === 0) {
            return res.status(404).json({
                error: "Not Found!"
            });
        };

        return res.status(200).json({
            message: "Successed!"
        }); 

    } catch (error) {
        console.error(error);
        res.status(500).json({
            error: "Internal server error!"
        })
    }
    
});


app.listen(3000, () => {
    console.log("app is running on port 3000");
});
