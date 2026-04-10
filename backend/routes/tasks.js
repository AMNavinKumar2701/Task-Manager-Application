const express = require("express");
const router = express.Router();
const {
  getAllTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
} = require("../controllers/taskController");
const { validateCreate, validateUpdate } = require("../middleware/validate");

router.get("/", getAllTasks);
router.get("/:id", getTaskById);
router.post("/", validateCreate, createTask);
router.patch("/:id", validateUpdate, updateTask);
router.delete("/:id", deleteTask);

module.exports = router;
