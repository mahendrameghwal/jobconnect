import GetAPIKEY from '../controllers/GetAPIkey.js';
import express from 'express';
import VerifyAdmin from '../middlewares/VerifyAdmin.js';
const router = express.Router();

router.get('/secretkey', VerifyAdmin, GetAPIKEY);

export default router;
