import express from 'express';
import {
  getAllGems,
  getGemById,
  createGem,
  updateGem,
  deleteGem,
  uploadGemImage
} from '../controllers/gemController.js';
import { authenticateUser } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticateUser);

router.get('/', getAllGems);
router.get('/:id', getGemById);
router.post('/', createGem);
router.put('/:id', updateGem);
router.delete('/:id', deleteGem);
router.post('/:id/upload-image', uploadGemImage);

export default router;