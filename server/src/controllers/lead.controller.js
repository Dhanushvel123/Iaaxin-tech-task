const Lead = require('../models/Lead');
const User = require('../models/User');
const Company = require('../models/Company');
const { HttpError, asyncHandler, escapeRegex, getPagination } = require('../utils/helpers');
const { leadVisibilityFilter, canModifyLead, canDeleteLead } = require('../utils/access');


const EDITABLE_FIELDS = ['name', 'email', 'phone', 'status', 'assignedTo', 'company'];

const pickEditableFields = (body) => {
  const data = {};
  EDITABLE_FIELDS.forEach((field) => {
    if (body[field] !== undefined) {
      // The frontend sends '' for an empty dropdown - store that as null.
      data[field] = body[field] === '' ? null : body[field];
    }
  });
  return data;
};

const checkReferences = async ({ assignedTo, company }) => {
  if (assignedTo && !(await User.exists({ _id: assignedTo }))) {
    throw new HttpError(400, 'Assigned user does not exist');
  }
  if (company && !(await Company.exists({ _id: company }))) {
    throw new HttpError(400, 'Company does not exist');
  }
};

const withRelations = (query) =>
  query.populate('assignedTo', 'name email').populate('company', 'name');

exports.listLeads = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query);
  const { search, status } = req.query;


  const conditions = [leadVisibilityFilter(req.user)];

  if (status) conditions.push({ status });

  if (search && search.trim()) {
    const regex = new RegExp(escapeRegex(search.trim()), 'i');
    conditions.push({ $or: [{ name: regex }, { email: regex }, { phone: regex }] });
  }

  const filter = { $and: conditions };

  const [leads, total] = await Promise.all([
    withRelations(Lead.find(filter)).sort({ createdAt: -1 }).skip(skip).limit(limit),
    Lead.countDocuments(filter),
  ]);

  res.json({
    data: leads,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
});

exports.getLead = asyncHandler(async (req, res) => {
  const lead = await withRelations(
    Lead.findOne({ $and: [{ _id: req.params.id }, leadVisibilityFilter(req.user)] })
  );
  if (!lead) throw new HttpError(404, 'Lead not found');
  res.json(lead);
});

exports.createLead = asyncHandler(async (req, res) => {
  const data = pickEditableFields(req.body);
  await checkReferences(data);

  const lead = await Lead.create({
    ...data,
    // If nobody was picked in the dropdown, the creator owns the lead.
    assignedTo: data.assignedTo || req.user._id,
    createdBy: req.user._id,
  });

  res.status(201).json(await withRelations(Lead.findById(lead._id)));
});

exports.updateLead = asyncHandler(async (req, res) => {
  const lead = await Lead.findById(req.params.id);
  if (!lead) throw new HttpError(404, 'Lead not found');
  if (!canModifyLead(req.user, lead)) {
    throw new HttpError(403, 'You are not allowed to edit this lead');
  }

  const data = pickEditableFields(req.body);
  await checkReferences(data);

  lead.set(data);
  await lead.save();

  res.json(await withRelations(Lead.findById(lead._id)));
});

exports.updateLeadStatus = asyncHandler(async (req, res) => {
  const lead = await Lead.findById(req.params.id);
  if (!lead) throw new HttpError(404, 'Lead not found');
  if (!canModifyLead(req.user, lead)) {
    throw new HttpError(403, 'You are not allowed to change this lead');
  }

  lead.status = req.body.status;
  await lead.save();

  res.json(await withRelations(Lead.findById(lead._id)));
});

exports.deleteLead = asyncHandler(async (req, res) => {
  const lead = await Lead.findById(req.params.id);
  if (!lead) throw new HttpError(404, 'Lead not found');
  if (!canDeleteLead(req.user, lead)) {
    throw new HttpError(403, 'Only an admin or the lead creator can delete this lead');
  }

  lead.isDeleted = true;
  lead.deletedAt = new Date();
  await lead.save();

  res.json({ message: 'Lead deleted' });
});