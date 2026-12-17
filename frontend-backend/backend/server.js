
const express = require("express");
const cors = require("cors");
const connectDB = require("./db");
const Student = require("./models/Student");

const app = express();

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

        res.status(201).json({
            message: "Student Saved Successfully!",
            student
        });
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// Get Students
app.get("/api/register", async (req, res) => {
    try {
        const students = await Student.find();
        res.json(students);
    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

app.listen(5000, () => {
    console.log("Server running on port 5000");
});
