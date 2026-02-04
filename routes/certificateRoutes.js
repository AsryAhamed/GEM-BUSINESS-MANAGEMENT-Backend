import express from 'express';
import {
  getAllCertificates,
  getCertificateById,
  createCertificate,
  updateCertificate,
  deleteCertificate,
  uploadCertificateFile
} from '../controllers/certificateController.js';
import { authenticateUser } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticateUser);

router.get('/', getAllCertificates);
router.get('/:id', getCertificateById);
router.post('/', createCertificate);
router.put('/:id', updateCertificate);
router.delete('/:id', deleteCertificate);
router.post('/:id/upload-file', uploadCertificateFile);

export default router;