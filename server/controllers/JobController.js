import Job from '../models/jobschema.js';
import asyncHandler from 'express-async-handler';
import GenrateJobId from '../utils/GenrateJobId.js';
import Org from '../models/Orgschema.js';
import User from '../models/Userschema.js';
import Candidate from '../models/Candidateschema.js';
import { checkCandidateValid, checkJobValid } from '../utils/checkValidId.js';
import mongoose from 'mongoose';

const Createjob = async (req, res, next) => {
   try {
      const userId = req.user._id;
      const OrgId = req.user.Org;
      const jobId = await GenrateJobId();
      const IsAvailableOrg = await Org.findOne({ owner: userId });
      if (!IsAvailableOrg) {
         return res
            .status(400)
            .json({ message: 'Please Create an first Organization ' });
      } else {
         const newJobData = {
            ...req.body,
            author: userId,
            orgname: OrgId,
            jobId,
         };
         const newJob = await Job.create(newJobData);
         if (newJob) {
            const updatedOrg = await Org.findOneAndUpdate(
               { owner: userId },
               { $push: { jobs: newJob._id } },
               { new: true },
            );
            const updatedUser = await User.findOneAndUpdate(
               { _id: userId },
               { $push: { jobs: newJob._id } },
               { new: true },
            );

            if (updatedOrg || updatedUser || (updatedOrg && updatedUser)) {
               return res.status(201).json(newJob._id);
            } else {
               return res
                  .status(500)
                  .json({ error: 'Failed to update Information' });
            }
         }
      }
   } catch (err) {
      if (err.name === 'ValidationError') {
         const validationErrors = {};
         for (const field in err.errors) {
            validationErrors[field] = err.errors[field].message;
         }
         return res.status(400).json({
            error: 'please Fill required fields',
            details: validationErrors,
         });
      } else {
         next(err);
      }
   }
};

const getAllJobs = asyncHandler(async (req, res, next) => {
   try {
      const sortDirection = req.query.sort === 'latest' ? -1 : 1;
      const LimitofJob = Number.parseInt(req.query.limit, 10) || 0;

      const jobs = await Job.find()
         .sort({ updatedAt: sortDirection })
         .limit(LimitofJob)
         .populate('orgname');
      if (!jobs || jobs.length === 0) {
         return res.status(404).json({ message: 'no jobs found' });
      } else {
         return res.status(200).json(jobs);
      }
   } catch (err) {
      next(err);
   }
});

const DeleteAlljob = asyncHandler(async (req, res, next) => {
   try {
      const jobs = await Job.deleteMany();
      return res.status(200).json({ message: 'successfully deleted' });
   } catch (err) {
      next(err);
   }
});

const GetJobById = asyncHandler(async (req, res, next) => {
   try {
      const { id } = req.params;
      const job = await Job.findById(id).populate('orgname');

      if (!job) {
         return res.status(404).json({ message: 'Job not found' });
      }
      return res.status(200).json({ job });
   } catch (err) {
      if (err instanceof mongoose.Error.CastError) {
         return res
            .status(400)
            .json({ message: 'we could not find any Job 🧐' });
      }
      next(err);
   }
});

const AppliedCandidate = asyncHandler(async (req, res, next) => {
   try {
      const { id } = req.params;
      const { Org } = req.user;

      const job = await Job.findById(id).populate('applicants');

      if (!job) {
         return res.status(404).json({ message: 'Job not found.' });
      }

      const Permission = job.orgname?.toString() === Org?.toString();

      if (!Permission) {
         return res.status(403).json({
            message: "You don't have permission to perform this action",
         });
      } else {
         //  const FilteredJob = job.applicants.map(applicant => applicant.appliedJobs.find(job => job.jobId.toString() === id))
         //  const filteredApplicants = job.applicants.map(applicant => applicant.appliedJobs.find(job => job.jobId.toString() === id))

         return res.status(200).json({ job, Permission });
      }
   } catch (err) {
      if (err instanceof mongoose.Error.CastError) {
         return res
            .status(404)
            .json({ message: 'Please verify the ID and try again.' });
      }
      next(err);
   }
});

const SearchJobPost = asyncHandler(async (req, res, next) => {
   try {
      const {
         title,
         category,
         state,
         city,
         country,
         skills,
         jobtype,
         joblevel,
         salary,
         sort,
         page,
         limit,
         search,
         datePosted,
         orgId,
      } = req.query;
      let query = {};

      if (title) {
         query.title = { $regex: new RegExp(title, 'i') };
      }
      if (category) {
         query.category = { $regex: new RegExp(category, 'i') };
      }
      if (city) {
         query.city = { $regex: new RegExp(city, 'i') };
      }
      if (state) {
         query.state = { $regex: new RegExp(state, 'i') };
      }
      if (country) {
         query.country = { $regex: new RegExp(country, 'i') };
      }
      if (salary) {
         query.salary = { $regex: new RegExp(salary, 'i') };
      }
      if (skills) {
         const skillArray = skills
            .split(',')
            .map((skill) => new RegExp(skill.trim(), 'i'));
         query.skills = { $in: skillArray };
      }
      if (jobtype) {
         query.jobtype = { $regex: new RegExp(jobtype, 'i') };
      }
      if (joblevel) {
         query.joblevel = { $regex: new RegExp(joblevel, 'i') };
      }
      if (orgId) {
         query.orgname = orgId;
      }
      if (search) {
         query.$or = [
            { title: { $regex: new RegExp(search, 'i') } },
            { category: { $regex: new RegExp(search, 'i') } },
            { shortdesc: { $regex: new RegExp(search, 'i') } },
            { skills: { $in: [new RegExp(search, 'i')] } }
         ];
      }
      if (datePosted) {
         const now = new Date();
         if (datePosted === '24h' || datePosted === 'today') {
            query.createdAt = { $gte: new Date(now.getTime() - 24 * 60 * 60 * 1000) };
         } else if (datePosted === 'week') {
            query.createdAt = { $gte: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000) };
         } else if (datePosted === 'month') {
            query.createdAt = { $gte: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) };
         }
      }

      // Default to newest first if not specified
      let sortBy = { createdAt: -1 };
      if (sort === 'oldest') {
         sortBy = { createdAt: 1 };
      } else if (sort === 'newest') {
         sortBy = { createdAt: -1 };
      }

      // Pagination
      const currentPage = parseInt(page, 10) || 1;
      const currentLimit = parseInt(limit, 10) || 12;
      const skip = (currentPage - 1) * currentLimit;

      const totalJobs = await Job.countDocuments(query);
      const jobPosts = await Job.find(query)
         .populate('orgname')
         .sort(sortBy)
         .skip(skip)
         .limit(currentLimit);

      const totalPages = Math.ceil(totalJobs / currentLimit);

      return res.status(200).json({
         jobs: jobPosts,
         currentPage,
         totalPages,
         totalJobs,
         limit: currentLimit,
      });
   } catch (err) {
      next(err);
   }
});

const getPernoalizePost = asyncHandler(async (req, res, next) => {
   try {
      const { authorid } = req.params;

      const isValidAuthorId = mongoose.Types.ObjectId.isValid(authorid);
      if (!isValidAuthorId) {
         return res.status(400).json({ message: 'Invalid author ID' });
      }
      if (authorid) {
         const JobPosts = await Job.find({ author: authorid });
         if (!JobPosts || JobPosts.length === 0) {
            return res.status(404).json({ message: 'no Job Found' });
         } else {
            return res.status(200).json(JobPosts);
         }
      }
   } catch (err) {
      next(err);
      console.error('Error updating job:', err.message);
   }
});

const GenrateCategory = asyncHandler(async (req, res) => {
   try {
      const categories = await Job.aggregate([
         {
            $group: {
               _id: { $toLower: '$category' },
            },
         },
         { $sort: { _id: 1 } },
      ]);
      const uniqueCategories = categories.map((categoryObj) => categoryObj._id);

      return res.status(200).json(uniqueCategories);
   } catch (err) {
      return res.status(400).json({ message: 'no category found' });
   }
});

const ShortListSingleCandidate = asyncHandler(async (req, res, next) => {
   try {
      const { applicationId, candidateId } = req.params;

      const isValidIds = await Promise.all([
         checkJobValid(applicationId),
         checkCandidateValid(candidateId),
      ]);

      if (!isValidIds[0]) {
         return res
            .status(400)
            .json({ message: 'Please check the provided data and try again ' });
      }

      if (!isValidIds[1]) {
         return res
            .status(400)
            .json({ message: 'Please check the provided data and try again.' });
      }
      const Availablejob = await Job.findById(applicationId);
      if (!Availablejob) {
         return res.status(400).json({ message: 'Job not found' });
      }

      if (Availablejob.orgname.toString() !== req.user.Org.toString()) {
         return res
            .status(403)
            .json({ message: 'No permission for this action' });
      }
      const AvailableCandidate = await Candidate.findById(candidateId);
      if (!AvailableCandidate) {
         return res.status(403).json({ message: 'Candidate not found' });
      } else {
         const jobApplication = AvailableCandidate.appliedJobs.find(
            (job) => job.jobId.toString() === Availablejob._id.toString(),
         );

         // Check if the candidate is already shortlisted
         if (jobApplication.status.toLowerCase() === 'shortlisted') {
            return res
               .status(400)
               .json({ message: 'Candidate is already Shortlisted' });
         }

         const ShortlistText = {
            'appliedJobs.$.status': 'shortlisted',
            'appliedJobs.$.success.status': 'hired',
            'appliedJobs.$.success.dateHired': new Date(),
         };
         const updatedCandidate = await Candidate.findOneAndUpdate(
            { _id: candidateId, 'appliedJobs.jobId': Availablejob._id },
            { $set: ShortlistText },
            { new: true },
         );
         if (updatedCandidate) {
            return res.status(200).json({
               message: 'candidate has been successfully shortlisted',
            });
         } else {
            return res
               .status(200)
               .json({ message: ' Oops! Something went wrong' });
         }
      }
   } catch (err) {
      next(err);
   }
});

const RejectedSingleCandidate = asyncHandler(async (req, res, next) => {
   try {
      const { applicationId, candidateId } = req.params;

      const isValidIds = await Promise.all([
         checkJobValid(applicationId),
         checkCandidateValid(candidateId),
      ]);

      if (!isValidIds[0]) {
         return res
            .status(400)
            .json({ message: 'Please check the provided data and try again ' });
      }

      if (!isValidIds[1]) {
         return res
            .status(400)
            .json({ message: 'Please check the provided data and try again.' });
      }
      const Availablejob = await Job.findById(applicationId);
      if (!Availablejob) {
         return res.status(400).json({ message: 'Job not found' });
      }

      if (Availablejob.orgname.toString() !== req.user.Org.toString()) {
         return res
            .status(403)
            .json({ message: 'No permission for this action' });
      }
      const AvailableCandidate = await Candidate.findById(candidateId);
      if (!AvailableCandidate) {
         return res.status(403).json({ message: 'Candidate not found' });
      } else {
         const jobApplication = AvailableCandidate.appliedJobs.find(
            (job) => job.jobId.toString() === Availablejob._id.toString(),
         );

         // Check if the candidate is already rejected
         if (jobApplication.status.toLowerCase() === 'rejected') {
            return res
               .status(400)
               .json({ message: 'Candidate is already rejected' });
         }

         const RejectedText = {
            'appliedJobs.$.status': 'rejected',
            'appliedJobs.$.success.status': 'pending',
         };

         const updatedCandidate = await Candidate.findOneAndUpdate(
            { _id: candidateId, 'appliedJobs.jobId': Availablejob._id },
            { $set: RejectedText },
            { new: true },
         );
         if (updatedCandidate) {
            return res
               .status(200)
               .json({ message: 'candidate has been successfully rejected ' });
         } else {
            return res
               .status(200)
               .json({ message: ' Oops! Something went wrong' });
         }
      }
   } catch (err) {
      next(err);
   }
});

// Get job report with statistics and comprehensive activity tracking
const getJobReport = asyncHandler(async (req, res, next) => {
   try {
      const { jobId } = req.params;
      const userId = req.user._id;
      const orgId = req.user.Org;

      // Validate job ID
      if (!mongoose.Types.ObjectId.isValid(jobId)) {
         return res.status(400).json({ message: 'Invalid job ID' });
      }

      // Find the job and verify ownership
      const job = await Job.findById(jobId).populate('orgname');
      if (!job) {
         return res.status(404).json({ message: 'Job not found' });
      }

      if (job.orgname._id.toString() !== orgId.toString()) {
         return res
            .status(403)
            .json({ message: 'No permission to view this job report' });
      }

      // Get all candidates who applied to this job
      const candidates = await Candidate.find({
         'appliedJobs.jobId': jobId,
      }).select('fullname avtar appliedJobs');

      // Get all interviews for this job
      const Interview = (await import('../models/InterviewSchema.js')).default;
      const interviews = await Interview.find({ job: jobId })
         .populate('candidate', 'fullname avtar')
         .sort({ createdAt: -1 });

      // Calculate statistics
      const totalApplications = candidates.length;
      let shortlisted = 0;
      let rejected = 0;
      let pending = 0;

      const recentActivity = [];

      // Process application activities
      candidates.forEach((candidate) => {
         const application = candidate.appliedJobs.find(
            (app) => app.jobId.toString() === jobId,
         );
         if (application) {
            switch (application.status.toLowerCase()) {
               case 'shortlisted':
                  shortlisted++;
                  break;
               case 'rejected':
                  rejected++;
                  break;
               default:
                  pending++;
            }

            // Add application activity
            recentActivity.push({
               type: 'application',
               action: 'applied',
               candidateName: candidate.fullname,
               candidateId: candidate._id,
               status: application.status,
               timestamp: application.dateApplied,
               avatar:
                  candidate.avtar ||
                  `https://ui-avatars.com/api/?name=${encodeURIComponent(candidate.fullname)}&background=random`,
               details: `Applied for ${job.title}`,
            });

            // Add status change activities if status is not 'pending'
            if (application.status.toLowerCase() !== 'pending') {
               recentActivity.push({
                  type: 'status_change',
                  action: application.status.toLowerCase(),
                  candidateName: candidate.fullname,
                  candidateId: candidate._id,
                  status: application.status,
                  timestamp: application.dateApplied, // You might want to track when status was changed
                  avatar:
                     candidate.avtar ||
                     `https://ui-avatars.com/api/?name=${encodeURIComponent(candidate.fullname)}&background=random`,
                  details: `Status changed to ${application.status}`,
               });
            }
         }
      });

      // Process interview activities
      interviews.forEach((interview) => {
         const candidate = interview.candidate;
         if (candidate) {
            // Interview scheduled
            recentActivity.push({
               type: 'interview',
               action: 'scheduled',
               candidateName: candidate.fullname,
               candidateId: candidate._id,
               status: interview.status,
               timestamp: interview.createdAt,
               avatar:
                  candidate.avtar ||
                  `https://ui-avatars.com/api/?name=${encodeURIComponent(candidate.fullname)}&background=random`,
               details: `Interview scheduled: ${interview.title}${interview.roundTitle ? ` - ${interview.roundTitle}` : ''}`,
               interviewData: {
                  round: interview.round,
                  scheduledStart: interview.scheduledStart,
                  scheduledEnd: interview.scheduledEnd,
                  meetingPlatform: interview.meetingPlatform,
                  meetingLink: interview.meetingLink,
               },
            });

            // Interview completed with feedback
            if (interview.status === 'completed') {
               recentActivity.push({
                  type: 'interview',
                  action: 'completed',
                  candidateName: candidate.fullname,
                  candidateId: candidate._id,
                  status: interview.status,
                  timestamp: interview.updatedAt,
                  avatar:
                     candidate.avtar ||
                     `https://ui-avatars.com/api/?name=${encodeURIComponent(candidate.fullname)}&background=random`,
                  details: `Interview completed: ${interview.title}${interview.roundTitle ? ` - ${interview.roundTitle}` : ''}`,
                  interviewData: {
                     round: interview.round,
                     feedback: interview.feedback,
                     notes: interview.notes,
                     evaluations: interview.evaluations,
                  },
               });
            }

            // Interview cancelled
            if (interview.status === 'cancelled') {
               recentActivity.push({
                  type: 'interview',
                  action: 'cancelled',
                  candidateName: candidate.fullname,
                  candidateId: candidate._id,
                  status: interview.status,
                  timestamp: interview.updatedAt,
                  avatar:
                     candidate.avtar ||
                     `https://ui-avatars.com/api/?name=${encodeURIComponent(candidate.fullname)}&background=random`,
                  details: `Interview cancelled: ${interview.title}${interview.roundTitle ? ` - ${interview.roundTitle}` : ''}`,
                  interviewData: {
                     round: interview.round,
                     notes: interview.notes,
                  },
               });
            }
         }
      });

      // Sort all activities by timestamp (newest first) and limit to 20
      recentActivity.sort(
         (a, b) => new Date(b.timestamp) - new Date(a.timestamp),
      );
      const limitedActivity = recentActivity.slice(0, 20);

      const stats = {
         totalApplications,
         shortlisted,
         rejected,
         pending,
         jobId: job.jobId,
         jobTitle: job.title,
         recentActivity: limitedActivity,
         totalInterviews: interviews.length,
         completedInterviews: interviews.filter((i) => i.status === 'completed')
            .length,
         scheduledInterviews: interviews.filter((i) => i.status === 'scheduled')
            .length,
         cancelledInterviews: interviews.filter((i) => i.status === 'cancelled')
            .length,
      };

      return res.status(200).json(stats);
   } catch (err) {
      next(err);
   }
});

const UpdateJobInformation = asyncHandler(async (req, res, next) => {
   try {
      const userId = req?.user?.Org; // Assuming the user is a recruiter
      const { jobId, jobData } = req.body;
      const existingJob = await Job.findById(jobId);
      if (!existingJob) {
         return res.status(404).json({ message: 'Job not found' });
      }
      // Check if the user is authorized to edit this job
      if (existingJob?.orgname.toString() !== userId.toString()) {
         return res
            .status(403)
            .json({ message: 'Unauthorized to edit this job' });
      }

      // Update the job fields
      const updatableFields = [
         'title',
         'orgname',
         'city',
         'state',
         'country',
         'salary',
         'jobtype',
         'joblevel',
         'NumberOfPost',
         'category',
         'skills',
         'shortdesc',
         'responsibilities',
      ];

      updatableFields.forEach((field) => {
         if (jobData[field] !== undefined) {
            existingJob[field] = jobData[field];
         }
      });

      // Save the updated job
      await existingJob.save({ validateModifiedOnly: true });

      res.status(200).json({
         message: 'Job updated successfully',
         job: existingJob,
      });
   } catch (err) {
      if (err.name === 'ValidationError') {
         const validationErrors = {};
         for (const field in err.errors) {
            validationErrors[field] = err.errors[field].message;
         }
         return res.status(400).json({
            message: 'Please check input and try again',
            details: validationErrors,
         });
      }

      next(err);
   }
});

export {
   AppliedCandidate,
   Createjob,
   DeleteAlljob,
   getAllJobs,
   GetJobById,
   UpdateJobInformation,
   getPernoalizePost,
   SearchJobPost,
   GenrateCategory,
   ShortListSingleCandidate,
   RejectedSingleCandidate,
   getJobReport,
};
