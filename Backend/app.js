import { db } from "./../Database/database.js";
import express from "express";
const app = express();
app.use(express.json());


            message: "It work successfully"
        })
    }
    
});


app.listen(3000, () => {
    console.log("app is running on port 3000");
});
