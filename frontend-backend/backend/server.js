require("dotenv").config(); // Remove if you load dotenv inside ./db.js
const express = require("express");
const cors = require("cors");
const connectDB = require("./db");
const Student = require("./models/Student");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Database Connection
connectDB();

// Home Route
app.get("/", (req, res) => {
    res.send("Backend Connected Successfully!");
});

// Save Student
app.post("/api/register", async (req, res) => {
    try {
        const student = await Student.create(req.body);

        return res.status(201).json({
            message: "Student Saved Successfully!",
            student
        });
    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({ message: error.message });
        }
        if (error.code === 11000) {
            return res.status(409).json({ message: "Duplicate student record." });
        }
        return res.status(500).json({ message: error.message });
    }
});

// Get Students
app.get("/api/register", async (req, res) => {
    try {
        const students = await Student.find();
        return res.json(students);
    } catch (error) {
        return res.status(500).json({ message: error.message });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});