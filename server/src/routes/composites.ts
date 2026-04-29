import { Router } from 'express';
import {
  getCompositeByIds,
  getAllComposites,
  createComposite,
  deleteComposite,
} from '../controllers/compositesController.js';
import { upload } from '../middleware/upload.js';
import { requireAdmin } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', (req, res) => {
  if (req.query.collarId && req.query.cuffId && req.query.fabricId) {
    return getCompositeByIds(req, res);
  }
  return getAllComposites(req, res);
});

router.post('/', requireAdmin, upload.single('image'), createComposite);
router.delete('/:id', requireAdmin, deleteComposite);

export default router;
