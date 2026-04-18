const express = require("express");
const router = express.Router();
const Task = require("../models/Task");
const multer = require("multer");
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  }
});

const upload = multer({ storage });
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");



// CREATE TASK (ADMIN)
router.post("/create", authMiddleware, roleMiddleware("admin"), async (req, res) => {
  const { title, description, assignedTo,deadline } = req.body;

  const task = new Task({
    title,
    description,
    assignedTo,
    deadline
  });

  await task.save();
  res.json("Task created successfully");
});

// DELETE TASK (ADMIN)
router.delete("/delete/:id", authMiddleware, roleMiddleware("admin"), async (req, res) => {
  try {
    await Task.findByIdAndDelete(req.params.id);
    res.json("Task deleted successfully");
  } catch (error) {
    console.log(error);
    res.status(500).json("Error deleting task");
  }
});

// GET MY TASKS (EMPLOYEE)
router.get("/my", authMiddleware, async (req, res) => {
  const tasks = await Task.find({ assignedTo: req.user.id });
  res.json(tasks);
});

// GET ALL TASKS (ADMIN)
router.get("/all", authMiddleware, roleMiddleware("admin"), async (req, res) => {
  const tasks = await Task.find().populate("assignedTo", "name email");
  res.json(tasks);
});

// UPDATE TASK STATUS (EMPLOYEE)
router.put("/update/:id", authMiddleware, async (req, res) => {
  const task = await Task.findById(req.params.id);

  task.status = req.body.status;

  await task.save();
  res.json("Task updated");
});

router.put(
  "/verify/:id",
  authMiddleware,
  roleMiddleware("admin"),
  async (req, res) => {
    try {
      console.log("Verified by admin:", req.user.id);
      const task = await Task.findById(req.params.id);

      if (!task) {
        return res.status(404).json("Task not found");
      }

      task.status = "completed";
      task.verified = true;

      await task.save();

      res.json("Task verified and completed");
    } catch (error) {
      console.log(error);
      res.status(500).json("Verification failed");
    }
  }
);

// UPDATE TASK (ADMIN)
router.put("/edit/:id", authMiddleware, roleMiddleware("admin"), async (req, res) => {
  try {
    const { title, description, deadline } = req.body;

    await Task.findByIdAndUpdate(req.params.id, {
      title,
      description,
      deadline
    });

    res.json("Task updated successfully");
  } catch (error) {
    console.log(error);
    res.status(500).json("Error updating task");
  }
});
router.post(
  "/upload/:id",
  authMiddleware,
  upload.single("file"),
  async (req, res) => {
    try {
      // ❌ No file selected
      if (!req.file) {
        return res.status(400).json("No file uploaded");
      }

      // ✅ Check task exists
      const task = await Task.findById(req.params.id);
      if (!task) {
        return res.status(404).json("Task not found");
      }

      // ❌ Prevent wrong user upload
      // ✅ FIXED AUTH CHECK
      if (task.assignedTo.toString() !== req.user.id.toString()) {
        return res.status(403).json("Not authorized for this task");
      }

      // ✅ Save file
      task.proof = req.file.filename;
      await task.save();

      res.json("File uploaded successfully");
    } catch (error) {
      console.log(error);
      res.status(500).json("Upload failed");
    }
  }
);

module.exports = router;