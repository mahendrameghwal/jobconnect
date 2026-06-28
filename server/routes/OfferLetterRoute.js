import express from 'express';
import {
   // Template Management
   createOfferLetterTemplate,
   getOfferLetterTemplates,
   getOfferLetterTemplate,
   updateOfferLetterTemplate,
   deleteOfferLetterTemplate,
   setDefaultTemplate,

   // Offer Letter Management
   createOfferLetter,
   sendOfferLetter,
   getEmployerOfferLetters,
   getOfferLetter,
   updateOfferLetter,
   deleteOfferLetter,
   withdrawOfferLetter,
   extendOfferDeadline,

   // Candidate Actions
   getCandidateOfferLetters,
   checkExistingOfferLetter,
   acceptOfferLetter,
   rejectOfferLetter,

   // Statistics
   getOfferLetterStats,
   updateExpiredOffers,
} from '../controllers/OfferLetterController.js';
import verifytoken from '../middlewares/verifytoken.js';
import Verifyorg from '../middlewares/Verifyorg.js';
import VerifyCandidate from '../middlewares/VerifyCandidate.js';
import VerifyAdmin from '../middlewares/VerifyAdmin.js';

const router = express.Router();

// ==================== TEMPLATE MANAGEMENT ROUTES ====================

// Create new template (Employer only)
router.post('/templates', verifytoken, Verifyorg, createOfferLetterTemplate);

// Get all templates for employer (Employer only)
router.get('/templates', verifytoken, Verifyorg, getOfferLetterTemplates);

// Get single template (Employer only)
router.get(
   '/templates/:templateId',
   verifytoken,
   Verifyorg,
   getOfferLetterTemplate,
);

// Update template (Employer only)
router.put(
   '/templates/:templateId',
   verifytoken,
   Verifyorg,
   updateOfferLetterTemplate,
);

// Delete template (Employer only)
router.delete(
   '/templates/:templateId',
   verifytoken,
   Verifyorg,
   deleteOfferLetterTemplate,
);

// Set default template (Employer only)
router.patch(
   '/templates/:templateId/set-default',
   verifytoken,
   Verifyorg,
   setDefaultTemplate,
);

// ==================== OFFER LETTER MANAGEMENT ROUTES ====================

// Create offer letter from template (Employer only)
router.post('/', verifytoken, Verifyorg, createOfferLetter);

// Static routes must be registered before /:offerLetterId routes.
router.get('/employer', verifytoken, Verifyorg, getEmployerOfferLetters);
router.get(
   '/candidate/list',
   verifytoken,
   VerifyCandidate,
   getCandidateOfferLetters,
);
router.get(
   '/check/:candidateId/:jobId',
   verifytoken,
   Verifyorg,
   checkExistingOfferLetter,
);
router.get('/stats/overview', verifytoken, Verifyorg, getOfferLetterStats);
router.post('/admin/update-expired', VerifyAdmin, updateExpiredOffers);

// Dynamic offer letter routes.
router.post('/:offerLetterId/send', verifytoken, Verifyorg, sendOfferLetter);
router.get('/:offerLetterId', verifytoken, getOfferLetter);
router.put('/:offerLetterId', verifytoken, Verifyorg, updateOfferLetter);
router.delete('/:offerLetterId', verifytoken, Verifyorg, deleteOfferLetter);
router.post(
   '/:offerLetterId/withdraw',
   verifytoken,
   Verifyorg,
   withdrawOfferLetter,
);
router.patch(
   '/:offerLetterId/extend-deadline',
   verifytoken,
   Verifyorg,
   extendOfferDeadline,
);
router.post(
   '/:offerLetterId/accept',
   verifytoken,
   VerifyCandidate,
   acceptOfferLetter,
);
router.post(
   '/:offerLetterId/reject',
   verifytoken,
   VerifyCandidate,
   rejectOfferLetter,
);

export default router;
