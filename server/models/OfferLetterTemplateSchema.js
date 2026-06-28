import mongoose from 'mongoose';

const offerLetterTemplateSchema = new mongoose.Schema({
  // Template Information
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    trim: true
  },
  
  // Template Content (Lexical Editor State)
  content: {
    type: String, // JSON string of Lexical editor state
    required: true
  },
  
  // Template HTML (for preview and rendering)
  htmlContent: {
    type: String,
    required: true
  },
  
  // Template Owner
  employerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Template Status
  isActive: {
    type: Boolean,
    default: true
  },
  isDefault: {
    type: Boolean,
    default: false
  },
  
  // Template Metadata
  category: {
    type: String,
    enum: ['standard', 'executive', 'contract', 'internship', 'custom'],
    default: 'standard'
  },
  
  // Usage Statistics
  usageCount: {
    type: Number,
    default: 0
  },
  lastUsed: Date,
  
  // Version Control
  version: { type: Number, default: 1 },
  previousVersions: [{
    content: String,
    htmlContent: String,
    createdAt: { type: Date, default: Date.now },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  }],
  
  // Template Tags
  tags: [String],
  
  // Default Values for Dynamic Fields
  defaultValues: {
    employeeName: { type: String, default: '{{employeeName}}' },
    position: { type: String, default: '{{position}}' },
    salary: { type: String, default: '{{salary}}' },
    startDate: { type: String, default: '{{startDate}}' },
    department: { type: String, default: '{{department}}' },
    jobDescription: { type: String, default: '{{jobDescription}}' },
    workHours: { type: String, default: '{{workHours}}' },
    companyName: { type: String, default: '{{companyName}}' },
    companyAddress: { type: String, default: '{{companyAddress}}' },
    hiringManager: { type: String, default: '{{hiringManager}}' },
    hiringManagerPosition: { type: String, default: '{{hiringManagerPosition}}' },
    companyContactInfo: { type: String, default: '{{companyContactInfo}}' },
    offerValidityPeriod: { type: String, default: '{{offerValidityPeriod}}' },
    returnDeadlineDate: { type: String, default: '{{returnDeadlineDate}}' },
    numberOfHoursPerWeek: { type: String, default: '{{numberOfHoursPerWeek}}' },
    confidentialityClauses: { type: String, default: '{{confidentialityClauses}}' },
    nonCompeteClause: { type: String, default: '{{nonCompeteClause}}' },
    leavePolicy: { type: String, default: '{{leavePolicy}}' },
    relocationAssistance: { type: String, default: '{{relocationAssistance}}' },
    signingBonus: { type: String, default: '{{signingBonus}}' },
    stockOptions: { type: String, default: '{{stockOptions}}' },
    jobLocation: { type: String, default: '{{jobLocation}}' },
    employeeNumber: { type: String, default: '{{employeeNumber}}' },
    benefits: { type: String, default: '{{benefits}}' }
  }
}, {
  timestamps: true
});

// Indexes
offerLetterTemplateSchema.index({ employerId: 1, isActive: 1 });
offerLetterTemplateSchema.index({ employerId: 1, isDefault: 1 });
offerLetterTemplateSchema.index({ category: 1 });

// Method to increment usage count
offerLetterTemplateSchema.methods.incrementUsage = function() {
  this.usageCount += 1;
  this.lastUsed = new Date();
  return this.save();
};

// Method to create new version
offerLetterTemplateSchema.methods.createVersion = function(newContent, newHtmlContent, userId) {
  this.previousVersions.push({
    content: this.content,
    htmlContent: this.htmlContent,
    createdBy: userId
  });
  
  this.content = newContent;
  this.htmlContent = newHtmlContent;
  this.version += 1;
  
  return this.save();
};

// Static method to get default template
offerLetterTemplateSchema.statics.getDefaultTemplate = function(employerId) {
  return this.findOne({ employerId, isDefault: true, isActive: true });
};

export default mongoose.model('OfferLetterTemplate', offerLetterTemplateSchema);

