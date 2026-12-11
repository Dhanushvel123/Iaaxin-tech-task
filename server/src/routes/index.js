const express = require('express');
const { protect } = require('../middleware/auth');

const auth = require('../controllers/auth.controller');
const users = require('../controllers/user.controller');
const leads = require('../controllers/lead.controller');
const companies = require('../controllers/company.controller');
const tasks = require('../controllers/task.controller');
const dashboard = require('../controllers/dashboard.controller');

const router = express.Router();

// ---- Public: the only route that doesn't need a token ----
router.post('/auth/login', auth.login);

router.use(protect);

router.get('/auth/me', auth.me);
router.get('/users', users.listUsers);
router.get('/dashboard/stats', dashboard.getStats);

router.route('/leads').get(leads.listLeads).post(leads.createLead);
router.route('/leads/:id').get(leads.getLead).put(leads.updateLead).delete(leads.deleteLead);
router.patch('/leads/:id/status', leads.updateLeadStatus);

router.route('/companies').get(companies.listCompanies).post(companies.createCompany);
router.get('/companies/:id', companies.getCompany);

router.route('/tasks').get(tasks.listTasks).post(tasks.createTask);
router.patch('/tasks/:id/status', tasks.updateTaskStatus);

module.exports = router;