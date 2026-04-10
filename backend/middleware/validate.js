const validateCreate = (req, res, next) => {
  const { title } = req.body;
  const errors = [];

  if (!title || typeof title !== "string") {
    errors.push("title is required and must be a string");
  } else if (title.trim().length === 0) {
    errors.push("title cannot be empty");
  } else if (title.trim().length > 200) {
    errors.push("title cannot exceed 200 characters");
  }

  if (errors.length) {
    return res.status(400).json({ error: "Validation failed", details: errors });
  }
  next();
};

const validateUpdate = (req, res, next) => {
  const { completed, title } = req.body;
  const errors = [];

  if (Object.keys(req.body).length === 0) {
    errors.push("at least one field must be provided");
  }

  if (completed !== undefined && typeof completed !== "boolean") {
    errors.push("completed must be a boolean");
  }

  if (title !== undefined) {
    if (typeof title !== "string") errors.push("title must be a string");
    else if (title.trim().length === 0) errors.push("title cannot be empty");
    else if (title.trim().length > 200) errors.push("title cannot exceed 200 characters");
  }

  if (errors.length) {
    return res.status(400).json({ error: "Validation failed", details: errors });
  }
  next();
};

module.exports = { validateCreate, validateUpdate };
