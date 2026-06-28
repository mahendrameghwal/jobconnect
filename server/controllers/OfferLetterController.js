import asyncHandler from 'express-async-handler';
import { format } from 'date-fns';
import mongoose from 'mongoose';
import OfferLetter from '../models/OfferLetterSchema.js';
import OfferLetterTemplate from '../models/OfferLetterTemplateSchema.js';
import Job from '../models/jobschema.js';
import Candidate from '../models/Candidateschema.js';
import User from '../models/Userschema.js';
import {
   sendOfferLetterEmail,
   sendOfferWithdrawalEmail,
} from '../utils/emailServices.js';

// ==================== TEMPLATE MANAGEMENT ====================

// Create new offer letter template
export const createOfferLetterTemplate = asyncHandler(async (req, res) => {
   const {
      name,
      description,
      content,
      htmlContent,
      category,
      tags,
      defaultValues,
   } = req.body;
   const employerId = req.user._id;

   // Validate required fields
   if (!name || !content || !htmlContent) {
      return res.status(400).json({
         success: false,
         message: 'Template name, content, and HTML content are required',
      });
   }

   // Check if template name already exists for this employer
   const existingTemplate = await OfferLetterTemplate.findOne({
      employerId,
      name: { $regex: new RegExp(`^${name}$`, 'i') },
      isActive: true,
   });

   if (existingTemplate) {
      return res.status(400).json({
         success: false,
         message: 'Template with this name already exists',
      });
   }

   const template = await OfferLetterTemplate.create({
      name,
      description,
      content,
      htmlContent,
      category: category || 'standard',
      tags: tags || [],
      defaultValues: defaultValues || {},
      employerId,
   });

   res.status(201).json({
      success: true,
      message: 'Template created successfully',
      data: template,
   });
});

// Get all templates for an employer
export const getOfferLetterTemplates = asyncHandler(async (req, res) => {
   const employerId = req.user._id;
   const { category, search } = req.query;

   let query = { employerId, isActive: true };

   if (category) {
      query.category = category;
   }

   if (search) {
      query.$or = [
         { name: { $regex: search, $options: 'i' } },
         { description: { $regex: search, $options: 'i' } },
         { tags: { $in: [new RegExp(search, 'i')] } },
      ];
   }

   const templates = await OfferLetterTemplate.find(query).sort({
      isDefault: -1,
      usageCount: -1,
      createdAt: -1,
   });

   res.json({
      success: true,
      data: templates,
   });
});

// Get single template
export const getOfferLetterTemplate = asyncHandler(async (req, res) => {
   const { templateId } = req.params;
   const employerId = req.user._id;

   const template = await OfferLetterTemplate.findOne({
      _id: templateId,
      employerId,
      isActive: true,
   });

   if (!template) {
      return res.status(404).json({
         success: false,
         message: 'Template not found',
      });
   }

   res.json({
      success: true,
      data: template,
   });
});

// Update template
export const updateOfferLetterTemplate = asyncHandler(async (req, res) => {
   const { templateId } = req.params;
   const employerId = req.user._id;
   const {
      name,
      description,
      content,
      htmlContent,
      category,
      tags,
      defaultValues,
   } = req.body;

   const template = await OfferLetterTemplate.findOne({
      _id: templateId,
      employerId,
      isActive: true,
   });

   if (!template) {
      return res.status(404).json({
         success: false,
         message: 'Template not found',
      });
   }

   // Create version before updating
   await template.createVersion(content, htmlContent, employerId);

   // Update template
   template.name = name || template.name;
   template.description = description || template.description;
   template.content = content || template.content;
   template.htmlContent = htmlContent || template.htmlContent;
   template.category = category || template.category;
   template.tags = tags || template.tags;
   template.defaultValues = { ...template.defaultValues, ...defaultValues };

   await template.save();

   res.json({
      success: true,
      message: 'Template updated successfully',
      data: template,
   });
});

// Delete template
export const deleteOfferLetterTemplate = asyncHandler(async (req, res) => {
   const { templateId } = req.params;
   const employerId = req.user._id;

   const template = await OfferLetterTemplate.findOne({
      _id: templateId,
      employerId,
      isActive: true,
   });

   if (!template) {
      return res.status(404).json({
         success: false,
         message: 'Template not found',
      });
   }

   // Check if template is being used in any offer letters
   const offerCount = await OfferLetter.countDocuments({ templateId });
   if (offerCount > 0) {
      return res.status(400).json({
         success: false,
         message: 'Cannot delete template that is being used in offer letters',
      });
   }

   template.isActive = false;
   await template.save();

   res.json({
      success: true,
      message: 'Template deleted successfully',
   });
});

// Set default template
export const setDefaultTemplate = asyncHandler(async (req, res) => {
   const { templateId } = req.params;
   const employerId = req.user._id;

   const template = await OfferLetterTemplate.findOne({
      _id: templateId,
      employerId,
      isActive: true,
   });

   if (!template) {
      return res.status(404).json({
         success: false,
         message: 'Template not found',
      });
   }

   // Remove default from all other templates
   await OfferLetterTemplate.updateMany(
      { employerId, isActive: true },
      { isDefault: false },
   );

   // Set this template as default
   template.isDefault = true;
   await template.save();

   res.json({
      success: true,
      message: 'Default template updated successfully',
      data: template,
   });
});

// ==================== OFFER LETTER MANAGEMENT ====================

// Create offer letter from template
export const createOfferLetter = asyncHandler(async (req, res) => {
   const { templateId, jobId, candidateId, dynamicData, deadline, notes } =
      req.body;
   const employerId = req.user._id;

   // Validate required fields
   if (!templateId || !jobId || !candidateId || !dynamicData || !deadline) {
      return res.status(400).json({
         success: false,
         message:
            'Template ID, Job ID, Candidate ID, dynamic data, and deadline are required',
      });
   }

   // Verify template exists and belongs to employer
   const template = await OfferLetterTemplate.findOne({
      _id: templateId,
      employerId,
      isActive: true,
   });

   if (!template) {
      return res.status(404).json({
         success: false,
         message: 'Template not found',
      });
   }

   // Verify job exists and belongs to employer
   const job = await Job.findOne({ _id: jobId, author: employerId });
   if (!job) {
      return res.status(404).json({
         success: false,
         message: 'Job not found',
      });
   }

   // Verify candidate exists
   const candidate = await Candidate.findById(candidateId);
   if (!candidate) {
      return res.status(404).json({
         success: false,
         message: 'Candidate not found',
      });
   }

   // Check if offer already exists for this candidate and job
   const existingOffer = await OfferLetter.findOne({
      jobId,
      candidateId,
      status: { $nin: ['rejected', 'withdrawn'] },
   });

   if (existingOffer) {
      return res.status(400).json({
         success: false,
         message: 'An active offer already exists for this candidate and job',
      });
   }

   // Generate offer letter content by replacing placeholders
   let content = template.htmlContent;
   const placeholders = {
      '{{employeeName}}':
         dynamicData.employeeName || candidate.fullname || candidate.name,
      '{{position}}': dynamicData.position || job.title,
      '{{salary}}': dynamicData.salary || job.salary || 'To be discussed',
      '{{startDate}}': dynamicData.startDate || 'To be determined',
      '{{department}}': dynamicData.department || job.department || 'N/A',
      '{{jobDescription}}':
         dynamicData.jobDescription || job.description || 'N/A',
      '{{workHours}}': dynamicData.workHours || job.workHours || 'Full-time',
      '{{companyName}}':
         dynamicData.companyName || job.companyName || 'Our Company',
      '{{companyAddress}}': dynamicData.companyAddress || job.location || 'N/A',
      '{{hiringManager}}': dynamicData.hiringManager || 'Hiring Manager',
      '{{hiringManagerPosition}}':
         dynamicData.hiringManagerPosition || 'Manager',
      '{{companyContactInfo}}': dynamicData.companyContactInfo || 'N/A',
      '{{offerValidityPeriod}}': dynamicData.offerValidityPeriod || '7 days',
      '{{returnDeadlineDate}}':
         dynamicData.returnDeadlineDate ||
         new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString(),
      '{{numberOfHoursPerWeek}}': dynamicData.numberOfHoursPerWeek || '40',
      '{{confidentialityClauses}}': dynamicData.confidentialityClauses || '',
      '{{nonCompeteClause}}': dynamicData.nonCompeteClause || '',
      '{{leavePolicy}}': dynamicData.leavePolicy || '',
      '{{relocationAssistance}}': dynamicData.relocationAssistance || '',
      '{{signingBonus}}': dynamicData.signingBonus || '',
      '{{stockOptions}}': dynamicData.stockOptions || '',
      '{{jobLocation}}': dynamicData.jobLocation || job.location || 'N/A',
      '{{employeeNumber}}': dynamicData.employeeNumber || 'TBD',
      '{{benefits}}':
         dynamicData.benefits || job.benefits || 'Standard benefits package',
   };

   // Replace all placeholders
   Object.entries(placeholders).forEach(([placeholder, value]) => {
      content = content.replace(new RegExp(placeholder, 'g'), value);
   });

   // Ensure all required dynamicData fields have values
   const completeDynamicData = {
      employeeName:
         dynamicData.employeeName ||
         candidate.fullname ||
         candidate.name ||
         'Employee',
      position: dynamicData.position || job.title || 'Position',
      salary: dynamicData.salary || job.salary || 'To be discussed',
      startDate: dynamicData.startDate || 'To be determined',
      department: dynamicData.department || job.department || 'N/A',
      jobDescription: dynamicData.jobDescription || job.description || 'N/A',
      workHours: dynamicData.workHours || job.workHours || 'Full-time',
      companyName: dynamicData.companyName || job.companyName || 'Our Company',
      companyAddress: dynamicData.companyAddress || job.location || 'N/A',
      hiringManager: dynamicData.hiringManager || 'Hiring Manager',
      hiringManagerPosition: dynamicData.hiringManagerPosition || 'Manager',
      companyContactInfo: dynamicData.companyContactInfo || 'N/A',
      offerValidityPeriod: dynamicData.offerValidityPeriod || '7 days',
      returnDeadlineDate:
         dynamicData.returnDeadlineDate ||
         new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString(),
      numberOfHoursPerWeek: dynamicData.numberOfHoursPerWeek || '40',
      confidentialityClauses: dynamicData.confidentialityClauses || '',
      nonCompeteClause: dynamicData.nonCompeteClause || '',
      leavePolicy: dynamicData.leavePolicy || '',
      relocationAssistance: dynamicData.relocationAssistance || '',
      signingBonus: dynamicData.signingBonus || '',
      stockOptions: dynamicData.stockOptions || '',
      jobLocation: dynamicData.jobLocation || job.location || 'N/A',
      employeeNumber: dynamicData.employeeNumber || 'TBD',
      benefits:
         dynamicData.benefits || job.benefits || 'Standard benefits package',
   };

   // Create offer letter
   const offerLetter = await OfferLetter.create({
      templateId,
      templateName: template.name,
      jobId,
      candidateId,
      employerId,
      dynamicData: completeDynamicData,
      content,
      deadline: new Date(deadline),
      notes,
      auditTrail: [
         {
            action: 'created',
            performedBy: employerId,
            details: 'Offer letter created from template',
         },
      ],
   });

   // Increment template usage count
   await template.incrementUsage();

   res.status(201).json({
      success: true,
      message: 'Offer letter created successfully',
      data: offerLetter,
   });
});

// Send offer letter to candidate
export const sendOfferLetter = asyncHandler(async (req, res) => {
   const { offerLetterId } = req.params;
   const employerId = req.user._id;

   const offerLetter = await OfferLetter.findOne({
      _id: offerLetterId,
      employerId,
   })
      .populate('candidateId', 'email fullname name')
      .populate('jobId', 'title companyName');

   if (!offerLetter) {
      return res.status(404).json({
         success: false,
         message: 'Offer letter not found',
      });
   }

   if (offerLetter.status !== 'draft') {
      return res.status(400).json({
         success: false,
         message: 'Only draft offer letters can be sent',
      });
   }

   try {
      // Send email to candidate
      const candidate = offerLetter.candidateId;
      const job = offerLetter.jobId;

      const acceptURL = `${process.env.FRONTEND_APP_URL}/offer-letter/${offerLetterId}/accept`;
      const rejectURL = `${process.env.FRONTEND_APP_URL}/offer-letter/${offerLetterId}/reject`;

      await sendOfferLetterEmail(
         offerLetter,
         candidate.email,
         candidate.fullname || candidate.name,
         job.companyName,
         job.title,
         offerLetter.deadline,
         acceptURL,
         rejectURL,
      );

      // Update offer letter status
      offerLetter.status = 'sent';
      offerLetter.sentAt = new Date();
      offerLetter.emailStatus = 'sent';
      offerLetter.auditTrail.push({
         action: 'sent',
         performedBy: employerId,
         details: 'Offer letter sent to candidate via email',
      });

      await offerLetter.save();

      res.json({
         success: true,
         message: 'Offer letter sent successfully',
      });
   } catch (error) {
      console.error('Error sending offer letter:', error);
      res.status(500).json({
         success: false,
         message: 'Failed to send offer letter email',
      });
   }
});

// Get offer letters for employer
export const getEmployerOfferLetters = asyncHandler(async (req, res) => {
   const employerId = req.user._id;
   const { status, jobId, candidateId, page = 1, limit = 10 } = req.query;

   let query = { employerId };

   if (status) {
      query.status = status;
   }
   if (jobId) {
      query.jobId = jobId;
   }
   if (candidateId) {
      query.candidateId = candidateId;
   }

   const skip = (page - 1) * limit;

   const offerLetters = await OfferLetter.find(query)
      .populate('candidateId', 'fullname name email')
      .populate('jobId', 'title companyName')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

   const total = await OfferLetter.countDocuments(query);

   res.json({
      success: true,
      data: offerLetters,
      pagination: {
         current: parseInt(page),
         pages: Math.ceil(total / limit),
         total,
      },
   });
});

// Get single offer letter
export const getOfferLetter = asyncHandler(async (req, res) => {
   const { offerLetterId } = req.params;
   const userId = req.user._id;

   let query = { _id: offerLetterId };

   if (req.user.Isorg === true) {
      query.employerId = userId;
   } else if (req.user.Isorg === false) {
      const candidate = await Candidate.findOne({ owner: userId }).select(
         '_id',
      );
      if (!candidate) {
         return res
            .status(404)
            .json({ success: false, message: 'Candidate profile not found' });
      }
      query.candidateId = candidate._id;
   }

   const offerLetter = await OfferLetter.findOne(query)
      .populate('candidateId', 'fullname name email')
      .populate('jobId', 'title companyName description')
      .populate('employerId', 'fullname name email');

   if (!offerLetter) {
      return res.status(404).json({
         success: false,
         message: 'Offer letter not found',
      });
   }

   // If candidate is viewing, mark as viewed
   if (req.user.Isorg === false && offerLetter.status === 'sent') {
      offerLetter.status = 'viewed';
      offerLetter.viewedAt = new Date();
      offerLetter.auditTrail.push({
         action: 'viewed',
         performedBy: userId,
         details: 'Candidate viewed the offer letter',
      });
      await offerLetter.save();
   }

   res.json({
      success: true,
      data: offerLetter,
   });
});

// Update offer letter (draft only)
export const updateOfferLetter = asyncHandler(async (req, res) => {
   const { offerLetterId } = req.params;
   const employerId = req.user._id;
   const { dynamicData, deadline, notes } = req.body;

   const offerLetter = await OfferLetter.findOne({
      _id: offerLetterId,
      employerId,
      status: 'draft',
   });

   if (!offerLetter) {
      return res.status(404).json({
         success: false,
         message: 'Draft offer letter not found',
      });
   }

   // Update fields
   if (dynamicData) {
      offerLetter.dynamicData = { ...offerLetter.dynamicData, ...dynamicData };
   }
   if (deadline) {
      offerLetter.deadline = new Date(deadline);
   }
   if (notes !== undefined) {
      offerLetter.notes = notes;
   }

   // Regenerate content if dynamic data changed
   if (dynamicData) {
      const template = await OfferLetterTemplate.findById(
         offerLetter.templateId,
      );
      if (template) {
         let content = template.htmlContent;
         const placeholders = {
            '{{employeeName}}': offerLetter.dynamicData.employeeName,
            '{{position}}': offerLetter.dynamicData.position,
            '{{salary}}': offerLetter.dynamicData.salary,
            '{{startDate}}': offerLetter.dynamicData.startDate,
            '{{department}}': offerLetter.dynamicData.department,
            '{{jobDescription}}': offerLetter.dynamicData.jobDescription,
            '{{workHours}}': offerLetter.dynamicData.workHours,
            '{{companyName}}': offerLetter.dynamicData.companyName,
            '{{companyAddress}}': offerLetter.dynamicData.companyAddress,
            '{{hiringManager}}': offerLetter.dynamicData.hiringManager,
            '{{companyContactInfo}}':
               offerLetter.dynamicData.companyContactInfo,
            '{{offerValidityPeriod}}':
               offerLetter.dynamicData.offerValidityPeriod,
            '{{confidentialityClauses}}':
               offerLetter.dynamicData.confidentialityClauses,
            '{{nonCompeteClause}}': offerLetter.dynamicData.nonCompeteClause,
            '{{leavePolicy}}': offerLetter.dynamicData.leavePolicy,
            '{{relocationAssistance}}':
               offerLetter.dynamicData.relocationAssistance,
            '{{signingBonus}}': offerLetter.dynamicData.signingBonus,
            '{{stockOptions}}': offerLetter.dynamicData.stockOptions,
            '{{jobLocation}}': offerLetter.dynamicData.jobLocation,
            '{{employeeNumber}}': offerLetter.dynamicData.employeeNumber,
            '{{benefits}}': offerLetter.dynamicData.benefits,
         };

         Object.entries(placeholders).forEach(([placeholder, value]) => {
            content = content.replace(new RegExp(placeholder, 'g'), value);
         });

         offerLetter.content = content;
      }
   }

   offerLetter.auditTrail.push({
      action: 'updated',
      performedBy: employerId,
      details: 'Offer letter updated',
   });

   await offerLetter.save();

   res.json({
      success: true,
      message: 'Offer letter updated successfully',
      data: offerLetter,
   });
});

// Delete offer letter (draft only)
export const deleteOfferLetter = asyncHandler(async (req, res) => {
   const { offerLetterId } = req.params;
   const employerId = req.user._id;

   const offerLetter = await OfferLetter.findOne({
      _id: offerLetterId,
      employerId,
      status: 'draft',
   });

   if (!offerLetter) {
      return res.status(404).json({
         success: false,
         message: 'Draft offer letter not found',
      });
   }

   await OfferLetter.findByIdAndDelete(offerLetterId);

   res.json({
      success: true,
      message: 'Offer letter deleted successfully',
   });
});

// Withdraw offer letter
export const withdrawOfferLetter = asyncHandler(async (req, res) => {
   const { offerLetterId } = req.params;
   const employerId = req.user._id;
   const { reason } = req.body;

   const offerLetter = await OfferLetter.findOne({
      _id: offerLetterId,
      employerId,
   })
      .populate('candidateId', 'email fullname name')
      .populate('jobId', 'title companyName');

   if (!offerLetter) {
      return res.status(404).json({
         success: false,
         message: 'Offer letter not found',
      });
   }

   if (
      offerLetter.status === 'accepted' ||
      offerLetter.status === 'rejected' ||
      offerLetter.status === 'withdrawn'
   ) {
      return res.status(400).json({
         success: false,
         message: 'Cannot withdraw offer letter in current status',
      });
   }

   try {
      // Send withdrawal email to candidate
      const candidate = offerLetter.candidateId;
      const job = offerLetter.jobId;

      await sendOfferWithdrawalEmail(
         candidate.email,
         candidate.fullname || candidate.name,
         job.companyName,
         job.title,
      );

      // Update offer letter status
      offerLetter.status = 'withdrawn';
      offerLetter.withdrawnAt = new Date();
      offerLetter.auditTrail.push({
         action: 'withdrawn',
         performedBy: employerId,
         details: `Offer letter withdrawn. Reason: ${reason || 'No reason provided'}`,
      });

      await offerLetter.save();

      res.json({
         success: true,
         message: 'Offer letter withdrawn successfully',
      });
   } catch (error) {
      console.error('Error withdrawing offer letter:', error);
      res.status(500).json({
         success: false,
         message: 'Failed to send withdrawal email',
      });
   }
});

// Extend offer letter deadline
export const extendOfferDeadline = asyncHandler(async (req, res) => {
   const { offerLetterId } = req.params;
   const employerId = req.user._id;
   const { newDeadline, reason } = req.body;

   if (!newDeadline) {
      return res.status(400).json({
         success: false,
         message: 'New deadline is required',
      });
   }

   const offerLetter = await OfferLetter.findOne({
      _id: offerLetterId,
      employerId,
   });

   if (!offerLetter) {
      return res.status(404).json({
         success: false,
         message: 'Offer letter not found',
      });
   }

   try {
      await offerLetter.extendDeadline(
         new Date(newDeadline),
         reason,
         employerId,
      );

      res.json({
         success: true,
         message: 'Deadline extended successfully',
         data: offerLetter,
      });
   } catch (error) {
      res.status(400).json({
         success: false,
         message: error.message,
      });
   }
});

// ==================== CANDIDATE ACTIONS ====================

// Get offer letters for candidate
export const getCandidateOfferLetters = asyncHandler(async (req, res) => {
   let candidateId = req.user.candidate;
   const { page = 1, limit = 10 } = req.query;

   if (!candidateId) {
      const candidate = await Candidate.findOne({ owner: req.user._id }).select(
         '_id',
      );
      candidateId = candidate?._id;
   }

   if (!candidateId) {
      return res.status(400).json({
         success: false,
         message: 'Candidate profile not found',
      });
   }

   const query = { candidateId };
   const skip = (page - 1) * limit;

   const offerLetters = await OfferLetter.find(query)
      .populate('jobId', 'title companyName')
      .populate('employerId', 'fullname name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

   const total = await OfferLetter.countDocuments(query);

   res.json({
      success: true,
      data: offerLetters,
      pagination: {
         current: parseInt(page),
         pages: Math.ceil(total / limit),
         total,
      },
   });
});

// Check if offer letter exists for candidate and job
export const checkExistingOfferLetter = asyncHandler(async (req, res) => {
   const { candidateId, jobId } = req.params;

   const job = await Job.findOne({ _id: jobId, author: req.user._id }).select(
      '_id',
   );
   if (!job) {
      return res
         .status(403)
         .json({
            success: false,
            message: 'No permission to check offers for this job',
         });
   }

   const existingOffer = await OfferLetter.findOne({
      candidateId,
      jobId,
      status: {
         $in: ['draft', 'pending', 'accepted', 'rejected', 'sent', 'viewed'],
      },
   });

   res.status(200).json({
      success: true,
      exists: !!existingOffer,
      offerLetter: existingOffer || null,
   });
});

// Accept offer letter
export const acceptOfferLetter = asyncHandler(async (req, res) => {
   const { offerLetterId } = req.params;
   const candidate = await Candidate.findOne({ owner: req.user._id }).select(
      '_id',
   );

   if (!candidate) {
      return res
         .status(404)
         .json({ success: false, message: 'Candidate profile not found' });
   }

   const candidateId = candidate._id;
   const offerLetter = await OfferLetter.findOne({
      _id: offerLetterId,
      candidateId,
   });

   if (!offerLetter) {
      return res.status(404).json({
         success: false,
         message: 'Offer letter not found',
      });
   }

   if (offerLetter.status !== 'sent' && offerLetter.status !== 'viewed') {
      return res.status(400).json({
         success: false,
         message: 'Offer letter cannot be accepted in current status',
      });
   }

   if (new Date() > offerLetter.deadline) {
      return res.status(400).json({
         success: false,
         message: 'Offer letter has expired',
      });
   }

   offerLetter.status = 'accepted';
   offerLetter.acceptedAt = new Date();
   offerLetter.respondedAt = new Date();
   offerLetter.auditTrail.push({
      action: 'accepted',
      performedBy: candidateId,
      details: 'Candidate accepted the offer letter',
   });

   await offerLetter.save();

   res.json({
      success: true,
      message: 'Offer letter accepted successfully',
   });
});

// Reject offer letter
export const rejectOfferLetter = asyncHandler(async (req, res) => {
   const { offerLetterId } = req.params;
   const candidate = await Candidate.findOne({ owner: req.user._id }).select(
      '_id',
   );
   const { reason } = req.body;

   if (!candidate) {
      return res
         .status(404)
         .json({ success: false, message: 'Candidate profile not found' });
   }

   const candidateId = candidate._id;
   const offerLetter = await OfferLetter.findOne({
      _id: offerLetterId,
      candidateId,
   });

   if (!offerLetter) {
      return res.status(404).json({
         success: false,
         message: 'Offer letter not found',
      });
   }

   if (offerLetter.status !== 'sent' && offerLetter.status !== 'viewed') {
      return res.status(400).json({
         success: false,
         message: 'Offer letter cannot be rejected in current status',
      });
   }

   offerLetter.status = 'rejected';
   offerLetter.rejectedAt = new Date();
   offerLetter.respondedAt = new Date();
   offerLetter.auditTrail.push({
      action: 'rejected',
      performedBy: candidateId,
      details: `Candidate rejected the offer letter. Reason: ${reason || 'No reason provided'}`,
   });

   await offerLetter.save();

   res.json({
      success: true,
      message: 'Offer letter rejected successfully',
   });
});

// ==================== STATISTICS ====================

// Get offer letter statistics
export const getOfferLetterStats = asyncHandler(async (req, res) => {
   const employerId = req.user._id;
   const { period = '30d' } = req.query;

   // Calculate date range based on period
   const endDate = new Date();
   let startDate = new Date();

   switch (period) {
      case '7d':
         startDate.setDate(endDate.getDate() - 7);
         break;
      case '30d':
         startDate.setDate(endDate.getDate() - 30);
         break;
      case '90d':
         startDate.setDate(endDate.getDate() - 90);
         break;
      case '1y':
         startDate.setFullYear(endDate.getFullYear() - 1);
         break;
      default:
         startDate.setDate(endDate.getDate() - 30);
   }

   // Get current period stats
   const currentStats = await OfferLetter.aggregate([
      {
         $match: {
            employerId: new mongoose.Types.ObjectId(employerId),
            createdAt: { $gte: startDate, $lte: endDate },
         },
      },
      {
         $group: {
            _id: '$status',
            count: { $sum: 1 },
         },
      },
   ]);

   // Get previous period stats for comparison
   const previousStartDate = new Date(startDate);
   const previousEndDate = new Date(startDate);
   const periodDays = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24));
   previousStartDate.setDate(previousStartDate.getDate() - periodDays);
   previousEndDate.setDate(previousEndDate.getDate() - periodDays);

   const previousStats = await OfferLetter.aggregate([
      {
         $match: {
            employerId: new mongoose.Types.ObjectId(employerId),
            createdAt: { $gte: previousStartDate, $lte: previousEndDate },
         },
      },
      {
         $group: {
            _id: '$status',
            count: { $sum: 1 },
         },
      },
   ]);

   // Calculate totals
   const currentTotal = currentStats.reduce((sum, stat) => sum + stat.count, 0);
   const previousTotal = previousStats.reduce(
      (sum, stat) => sum + stat.count,
      0,
   );

   // Calculate acceptance rate
   const acceptedCount =
      currentStats.find((s) => s._id === 'accepted')?.count || 0;
   const sentCount = currentStats.find((s) => s._id === 'sent')?.count || 0;
   const viewedCount = currentStats.find((s) => s._id === 'viewed')?.count || 0;
   const acceptedCountPrev =
      previousStats.find((s) => s._id === 'accepted')?.count || 0;
   const sentCountPrev =
      previousStats.find((s) => s._id === 'sent')?.count || 0;
   const viewedCountPrev =
      previousStats.find((s) => s._id === 'viewed')?.count || 0;

   const acceptanceRate =
      sentCount > 0 ? Math.round((acceptedCount / sentCount) * 100) : 0;
   const responseRate =
      sentCount > 0 ? Math.round((viewedCount / sentCount) * 100) : 0;

   const acceptanceRatePrev =
      sentCountPrev > 0
         ? Math.round((acceptedCountPrev / sentCountPrev) * 100)
         : 0;
   const responseRatePrev =
      sentCountPrev > 0
         ? Math.round((viewedCountPrev / sentCountPrev) * 100)
         : 0;

   // Calculate trends
   const totalOffersTrend =
      previousTotal > 0
         ? Math.round(((currentTotal - previousTotal) / previousTotal) * 100)
         : 0;
   const acceptanceRateTrend =
      acceptanceRatePrev > 0
         ? Math.round(
              ((acceptanceRate - acceptanceRatePrev) / acceptanceRatePrev) *
                 100,
           )
         : 0;
   const responseRateTrend =
      responseRatePrev > 0
         ? Math.round(
              ((responseRate - responseRatePrev) / responseRatePrev) * 100,
           )
         : 0;

   // Get average response time
   const responseTimeStats = await OfferLetter.aggregate([
      {
         $match: {
            employerId: new mongoose.Types.ObjectId(employerId),
            createdAt: { $gte: startDate, $lte: endDate },
            viewedAt: { $exists: true },
         },
      },
      {
         $project: {
            responseTime: {
               $divide: [
                  { $subtract: ['$viewedAt', '$sentAt'] },
                  1000 * 60 * 60 * 24, // Convert to days
               ],
            },
         },
      },
      {
         $group: {
            _id: null,
            avgResponseTime: { $avg: '$responseTime' },
         },
      },
   ]);

   const avgResponseTime =
      responseTimeStats.length > 0
         ? Math.round(responseTimeStats[0].avgResponseTime)
         : 0;

   // Format status breakdown
   const statusBreakdown = currentStats.map((stat) => ({
      status: stat._id,
      count: stat.count,
      percentage:
         currentTotal > 0 ? Math.round((stat.count / currentTotal) * 100) : 0,
   }));

   const recentActivity = await OfferLetter.find({
      employerId,
      createdAt: { $gte: startDate, $lte: endDate },
   })
      .populate('candidateId', 'fullname name')
      .populate('jobId', 'title')
      .sort({ createdAt: -1 })
      .limit(5)
      .select('status candidateId jobId createdAt');

   const recentActivityFormatted = recentActivity.map((offer) => ({
      description: `Offer ${offer.status} for ${offer.candidateId?.fullname || offer.candidateId?.name || 'Unknown'} - ${offer.jobId?.title || 'Unknown Position'}`,
      timestamp: format(new Date(offer.createdAt), 'MMM dd, yyyy HH:mm'),
   }));

   const responseStats = {
      totalOffers: currentTotal,
      totalOffersTrend,
      acceptanceRate,
      acceptanceRateTrend,
      responseRate,
      responseRateTrend,
      avgResponseTime,
      statusBreakdown,
      recentActivity: recentActivityFormatted,
   };

   res.json({
      success: true,
      data: responseStats,
   });
});

// Update expired offers (cron job)
export const updateExpiredOffers = asyncHandler(async (req, res) => {
   const expiredCount = await OfferLetter.updateExpiredOffers();

   res.json({
      success: true,
      message: `${expiredCount} expired offers updated`,
      expiredCount,
   });
});
