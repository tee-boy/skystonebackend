import dotenv from "dotenv";
dotenv.config();
import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.js";

const app = express();
const PORT = process.env.PORT || 5000;

// allow all origins tighten in production
app.use(cors({origin: true}));
app.use(express.json());

app.use("/auth", authRoutes);

app.get("/", (req, res) => {
    res.send("SkyStone Backend is running");
});

app.listen(PORT, () => {
console.log(`Server running on port ${PORT}`);
});