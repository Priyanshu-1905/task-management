const mongoose = require("mongoose");

const taskSchema = new mongoose.Schema({
  title: String,
  description: String,
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },
  status: {
    type: String,
    default: "pending"
  },
  deadline: {
    type: Date
  },

  proof: {
    type: String
  },
  verified: {
    type: Boolean,
    default: false
  }
});

module.exports = mongoose.model("Task", taskSchema);