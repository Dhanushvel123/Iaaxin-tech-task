const Lead = require('../models/Lead');
const Task = require('../models/Task');
const { asyncHandler } = require('../utils/helpers');
const { leadVisibilityFilter, isAdmin } = require('../utils/access');


exports.getStats = asyncHandler(async (req, res) => {
  const leadStats = await Lead.aggregate([
    { $match: { isDeleted: false, ...leadVisibilityFilter(req.user) } },
    {
      $group: {
        _id: null,
        totalLeads: { $sum: 1 },
        qualifiedLeads: { $sum: { $cond: [{ $eq: ['$status', 'Qualified'] }, 1, 0] } },
      },
    },
  ]);


  const startOfToday = new Date();
  startOfToday.setUTCHours(0, 0, 0, 0);
  const endOfToday = new Date(startOfToday);
  endOfToday.setUTCDate(endOfToday.getUTCDate() + 1);

  // On the dashboard, task numbers show "my tasks" (admin sees everything).
  const taskMatch = isAdmin(req.user) ? {} : { assignedTo: req.user._id };

  const taskStats = await Task.aggregate([
    { $match: taskMatch },
    {
      $group: {
        _id: null,
        tasksDueToday: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $eq: ['$status', 'Pending'] },
                  { $gte: ['$dueDate', startOfToday] },
                  { $lt: ['$dueDate', endOfToday] },
                ],
              },
              1,
              0,
            ],
          },
        },
        completedTasks: { $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] } },
      },
    },
  ]);

  // If a collection is empty, $group returns nothing - so fall back to zeros.
  res.json({
    totalLeads: leadStats[0]?.totalLeads || 0,
    qualifiedLeads: leadStats[0]?.qualifiedLeads || 0,
    tasksDueToday: taskStats[0]?.tasksDueToday || 0,
    completedTasks: taskStats[0]?.completedTasks || 0,
  });
});