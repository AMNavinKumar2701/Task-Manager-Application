const Task = require("../models/Task");

// GET /tasks
const getAllTasks = async (req, res) => {
  const { filter } = req.query;
  const query = {};

  if (filter === "completed") query.completed = true;
  else if (filter === "incomplete") query.completed = false;

  const tasks = await Task.find(query).sort({ createdAt: -1 });
  res.json({ data: tasks, count: tasks.length });
};

// GET /tasks/:id
const getTaskById = async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ error: "Task not found" });
  res.json({ data: task });
};

// POST /tasks
const createTask = async (req, res) => {
  const { title, description } = req.body;
  const task = await Task.create({ title, description });
  res.status(201).json({ data: task, message: "Task created successfully" });
};

// PATCH /tasks/:id
const updateTask = async (req, res) => {
  const { title, description, completed } = req.body;
  const fields = {};

  if (title !== undefined) fields.title = title;
  if (description !== undefined) fields.description = description;
  if (completed !== undefined) fields.completed = completed;

  const task = await Task.findByIdAndUpdate(req.params.id, fields, {
    new: true,
    runValidators: true,
  });

  if (!task) return res.status(404).json({ error: "Task not found" });
  res.json({ data: task, message: "Task updated successfully" });
};

// DELETE /tasks/:id
const deleteTask = async (req, res) => {
  const task = await Task.findByIdAndDelete(req.params.id);
  if (!task) return res.status(404).json({ error: "Task not found" });
  res.json({ message: "Task deleted successfully" });
};

module.exports = { getAllTasks, getTaskById, createTask, updateTask, deleteTask };
