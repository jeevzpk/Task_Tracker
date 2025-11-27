const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema({
  title: String,
  description: String,
  assigneeId: { 
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  status: { 
    type: String, 
    enum: ["todo", "in-progress", "done"], 
    default: "todo" 
  },
  dueDate: Date,
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model("Task", taskSchema);
