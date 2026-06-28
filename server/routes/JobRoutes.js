import express from 'express';
import {
   Createjob,
   RejectedSingleCandidate,
   ShortListSingleCandidate,
   getAllJobs,
   GetJobById,
   DeleteAlljob,
   UpdateJobInformation,
   getPernoalizePost,
   SearchJobPost,
   AppliedCandidate,
   GenrateCategory,
   getJobReport,
} from '../controllers/JobController.js';
import Verifyorg from '../middlewares/Verifyorg.js';
import VerifyToken from '../middlewares/verifytoken.js';
import VerifySubscription from '../middlewares/VerifySubscription.js';
import VerifyAdmin from '../middlewares/VerifyAdmin.js';

const router = express.Router();
router.post('/create', VerifyToken, Verifyorg, VerifySubscription, Createjob);
router.get('/getall/jobs', getAllJobs);
router.get('/category', GenrateCategory);
router.get('/getjob/:id', GetJobById);
router.get('/jobdetail/:id', VerifyToken, Verifyorg, AppliedCandidate);
router.get('/posts/my-posts/:authorid', getPernoalizePost);
router.get('/post/search', SearchJobPost);
router.delete('/deletejob/all', VerifyAdmin, DeleteAlljob);
router.patch(
   '/updatejob',
   VerifyToken,
   Verifyorg,
   VerifySubscription,
   UpdateJobInformation,
);
router.patch(
   '/reject/:applicationId/:candidateId',
   VerifyToken,
   Verifyorg,
   RejectedSingleCandidate,
);
router.patch(
   '/shortlist/:applicationId/:candidateId',
   Verifyorg,
   VerifyToken,
   ShortListSingleCandidate,
);
router.get(
   '/report/:jobId',
   VerifyToken,
   Verifyorg,
   VerifySubscription,
   getJobReport,
);

export default router;
