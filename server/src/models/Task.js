const mongoose = require('mongoose');

const TASK_STATUSES = ['Pending', 'Completed'];

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Task title is required'], trim: true },
    lead: { type: mongoose.Schema.Types.ObjectId, ref: 'Lead', required: [true, 'Lead is required'] },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: [true, 'Please assign the task to a user'] },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    dueDate: { type: Date, required: [true, 'Due date is required'] },
    status: {
      type: String,
      enum: { values: TASK_STATUSES, message: `Status must be one of: ${TASK_STATUSES.join(', ')}` },
      default: 'Pending',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Task', taskSchema);
module.exports.TASK_STATUSES = TASK_STATUSES;