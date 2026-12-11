// Run with:  npm run seed
// Creates a few demo users, companies and leads so you can log in right away.
// It is safe to run more than once - it skips anything that already exists.
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Company = require('./models/Company');
const Lead = require('./models/Lead');

const demoUsers = [
  { name: 'Admin', email: 'admin@minicrm.com', password: 'Admin@123', role: 'admin' },
  { name: 'John', email: 'john@minicrm.com', password: 'User@123', role: 'user' },
  { name: 'Priya', email: 'priya@minicrm.com', password: 'User@123', role: 'user' },
];

const run = async () => {
  await mongoose.connect(process.env.MONGO_URI);

  const users = {};
  for (const u of demoUsers) {
    users[u.name] = (await User.findOne({ email: u.email })) || (await User.create(u));
  }

  if ((await Company.countDocuments()) === 0) {
    const [abc, zen] = await Company.create([
      { name: 'ABC Corp', industry: 'IT', location: 'Chennai', createdBy: users.Admin._id },
      { name: 'Zen Traders', industry: 'Retail', location: 'Karur', createdBy: users.Admin._id },
    ]);

    await Lead.create([
      { name: 'Ravi', email: 'ravi@mail.com', phone: '9876543210', status: 'New', assignedTo: users.John._id, company: abc._id, createdBy: users.Admin._id },
      { name: 'Meena', email: 'meena@mail.com', phone: '9876500000', status: 'Qualified', assignedTo: users.Priya._id, company: zen._id, createdBy: users.Admin._id },
      { name: 'Karthik', email: 'karthik@mail.com', status: 'Contacted', assignedTo: users.John._id, company: abc._id, createdBy: users.John._id },
    ]);
  }

  console.log('Seed done. Login with admin@minicrm.com / Admin@123');
  await mongoose.disconnect();
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});