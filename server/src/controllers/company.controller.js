const Company = require('../models/Company');
const Lead = require('../models/Lead');
const { HttpError, asyncHandler, escapeRegex, getPagination } = require('../utils/helpers');
const { leadVisibilityFilter } = require('../utils/access');

exports.listCompanies = asyncHandler(async (req, res) => {
  const { page, limit, skip } = getPagination(req.query, 50);
  const { search } = req.query;

  const filter = {};
  if (search && search.trim()) {
    filter.name = new RegExp(escapeRegex(search.trim()), 'i');
  }

  const [companies, total] = await Promise.all([
    Company.find(filter).sort({ name: 1 }).skip(skip).limit(limit),
    Company.countDocuments(filter),
  ]);

  res.json({
    data: companies,
    pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
  });
});

exports.createCompany = asyncHandler(async (req, res) => {
  const { name, industry, location } = req.body;
  const company = await Company.create({ name, industry, location, createdBy: req.user._id });
  res.status(201).json(company);
});

exports.getCompany = asyncHandler(async (req, res) => {
  const company = await Company.findById(req.params.id);
  if (!company) throw new HttpError(404, 'Company not found');

 
  const leads = await Lead.find({
    $and: [{ company: company._id }, leadVisibilityFilter(req.user)],
  })
    .populate('assignedTo', 'name')
    .sort({ createdAt: -1 });

  res.json({ company, leads });
});