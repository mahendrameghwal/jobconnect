import mongoose from 'mongoose';

const offerLetterSchema = new mongoose.Schema({
  // Template Information
  templateId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'OfferLetterTemplate',
    required: true
  },
  templateName: {
    type: String,
    required: true
  },
  
  // Job and Candidate Information
  jobId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job',
    required: true
  },
  candidateId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'candidate',
    required: true
  },
  employerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Dynamic Data Fields
  dynamicData: {
    employeeName: { type: String, required: true },
    position: { type: String, required: true },
    salary: { type: String, required: true },
    startDate: { type: String, required: true },
    department: { type: String, required: true },
    jobDescription: { type: String, required: true },
    workHours: { type: String, required: true },
    companyName: { type: String, required: true },
    companyAddress: { type: String, required: true },
    hiringManager: { type: String, required: true },
    companyContactInfo: { type: String, required: true },
    offerValidityPeriod: { type: String, required: true },
    confidentialityClauses: { type: String, default: '' },
    nonCompeteClause: { type: String, default: '' },
    leavePolicy: { type: String, default: '' },
    relocationAssistance: { type: String, default: '' },
    signingBonus: { type: String, default: '' },
    stockOptions: { type: String, default: '' },
    jobLocation: { type: String, required: true },
    employeeNumber: { type: String, default: '' },
    benefits: { type: String, default: '' }
  },
  
  // Offer Letter Content (Generated HTML)
  content: {
    type: String,
    required: true
  },
  
  // Status Management
  status: {
    type: String,
    enum: ['draft', 'sent', 'viewed', 'accepted', 'rejected', 'expired', 'withdrawn'],
    default: 'draft'
  },
  
  // Timeline
  sentAt: { type: Date },
  viewedAt: { type: Date },
  respondedAt: { type: Date },
  acceptedAt: { type: Date },
  rejectedAt: { type: Date },
  withdrawnAt: { type: Date },
  
  // Deadline Management
  deadline: {
    type: Date,
    required: true
  },
  deadlineExtended: {
    type: Boolean,
    default: false
  },
  previousDeadlines: [{
    deadline: Date,
    extendedAt: Date,
    reason: String
  }],
  
  // Audit Trail
  auditTrail: [{
    action: {
      type: String,
      enum: ['created', 'sent', 'viewed', 'accepted', 'rejected', 'expired', 'withdrawn', 'deadline_extended']
    },
    timestamp: { type: Date, default: Date.now },
    performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    details: String
  }],
  
  // Email Status
  emailStatus: {
    type: String,
    enum: ['not_sent', 'sent', 'delivered', 'failed'],
    default: 'not_sent'
  },
  emailMessageId: String,
  
  // Additional Notes
  notes: String,
  
  // Version Control
  version: { type: Number, default: 1 },
  previousVersions: [{
    content: String,
    dynamicData: Object,
    createdAt: { type: Date, default: Date.now },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  }]
}, {
  timestamps: true
});

// Indexes for better performance
offerLetterSchema.index({ employerId: 1, status: 1 });
offerLetterSchema.index({ candidateId: 1, status: 1 });
offerLetterSchema.index({ jobId: 1 });
offerLetterSchema.index({ deadline: 1 });
offerLetterSchema.index({ status: 1, deadline: 1 });

// Static method to update expired offers
offerLetterSchema.statics.updateExpiredOffers = async function() {
  const now = new Date();
  const result = await this.updateMany(
    {
      status: { $in: ['sent', 'viewed'] },
      deadline: { $lt: now }
    },
    {
      $set: {
        status: 'expired',
        respondedAt: now
      },
      $push: {
        auditTrail: {
          action: 'expired',
          timestamp: now,
          details: 'Offer expired due to deadline'
        }
      }
    }
  );
  return result.modifiedCount;
};

// Method to extend deadline
offerLetterSchema.methods.extendDeadline = function(newDeadline, reason, userId) {
  if (this.status === 'expired' || this.status === 'accepted' || this.status === 'rejected') {
    throw new Error('Cannot extend deadline for this offer status');
  }
  
  this.previousDeadlines.push({
    deadline: this.deadline,
    extendedAt: new Date(),
    reason: reason || 'Deadline extended'
  });
  
  this.deadline = newDeadline;
  this.deadlineExtended = true;
  
  this.auditTrail.push({
    action: 'deadline_extended',
    performedBy: userId,
    details: `Deadline extended to ${newDeadline}. Reason: ${reason || 'No reason provided'}`
  });
  
  return this.save();
};

// Method to add audit entry
offerLetterSchema.methods.addAuditEntry = function(action, userId, details) {
  this.auditTrail.push({
    action,
    performedBy: userId,
    details
  });
  return this.save();
};

export default mongoose.model('OfferLetter', offerLetterSchema);

