const Task = require('../models/Task');
const Lead = require('../models/Lead');
const User = require('../models/User');
const { HttpError, asyncHandler } = require('../utils/helpers');
const { leadVisibilityFilter, taskVisibilityFilter, canUpdateTaskStatus } = require('../utils/access');

const withRelations = (query) =>
  query.populate('lead', 'name').populate('assignedTo', 'name email').populate('createdBy', 'name');

exports.listTasks = asyncHandler(async (req, res) => {
  const conditions = [taskVisibilityFilter(req.user)];
  if (req.query.status) conditions.push({ status: req.query.status });
  if (req.query.lead) conditions.push({ lead: req.query.lead });

  const tasks = await withRelations(Task.find({ $and: conditions }))
    .sort({ dueDate: 1 })
    .limit(200);

  res.json(tasks);
});

exports.createTask = asyncHandler(async (req, res) => {
  const { title, lead, assignedTo, dueDate } = req.body;

  if (!lead) throw new HttpError(400, 'Lead is required');
  if (!assignedTo) throw new HttpError(400, 'Please assign the task to a user');

  // You can only create tasks for leads you are allowed to see.
  const leadDoc = await Lead.findOne({ $and: [{ _id: lead }, leadVisibilityFilter(req.user)] });
  if (!leadDoc) throw new HttpError(404, 'Lead not found');

  if (!(await User.exists({ _id: assignedTo }))) {
    throw new HttpError(400, 'Assigned user does not exist');
  }

  const task = await Task.create({ title, lead, assignedTo, dueDate, createdBy: req.user._id });
  res.status(201).json(await withRelations(Task.findById(task._id)));
});

exports.updateTaskStatus = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) throw new HttpError(404, 'Task not found');

  // The rule from the assignment: only the person the task is assigned to can update it.
  if (!canUpdateTaskStatus(req.user, task)) {
    throw new HttpError(403, 'Only the assigned user can update this task');
  }

  task.status = req.body.status;
  await task.save();

  res.json(await withRelations(Task.findById(task._id)));
});