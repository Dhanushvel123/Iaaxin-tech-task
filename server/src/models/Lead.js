const mongoose = require('mongoose');

const LEAD_STATUSES = ['New', 'Contacted', 'Qualified', 'Lost'];

const leadSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Lead name is required'], trim: true },
    email: {
      type: String,
      required: [true, 'Lead email is required'],
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
    },
    phone: { type: String, trim: true, default: '' },
    status: {
      type: String,
      enum: { values: LEAD_STATUSES, message: `Status must be one of: ${LEAD_STATUSES.join(', ')}` },
      default: 'New',
    },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', default: null },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

    isDeleted: { type: Boolean, default: false },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true }
);


function hideDeletedLeads() {
  if (this.getFilter().isDeleted === undefined) {
    this.where({ isDeleted: false });
  }
}
leadSchema.pre(['find', 'findOne', 'findOneAndUpdate', 'countDocuments'], hideDeletedLeads);

leadSchema.index({ status: 1, createdAt: -1 });

module.exports = mongoose.model('Lead', leadSchema);
module.exports.LEAD_STATUSES = LEAD_STATUSES;