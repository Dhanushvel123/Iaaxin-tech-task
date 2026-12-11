// ALL authorization rules live in this one file, so they are easy to read

const sameId = (a, b) => Boolean(a && b) && String(a._id || a) === String(b._id || b);

const isAdmin = (user) => user.role === 'admin';


const leadVisibilityFilter = (user) =>
  isAdmin(user) ? {} : { $or: [{ createdBy: user._id }, { assignedTo: user._id }] };

const taskVisibilityFilter = (user) =>
  isAdmin(user) ? {} : { $or: [{ createdBy: user._id }, { assignedTo: user._id }] };

const canModifyLead = (user, lead) =>
  isAdmin(user) || sameId(lead.createdBy, user) || sameId(lead.assignedTo, user);


const canDeleteLead = (user, lead) => isAdmin(user) || sameId(lead.createdBy, user);


const canUpdateTaskStatus = (user, task) => sameId(task.assignedTo, user);

module.exports = {
  sameId,
  isAdmin,
  leadVisibilityFilter,
  taskVisibilityFilter,
  canModifyLead,
  canDeleteLead,
  canUpdateTaskStatus,
};