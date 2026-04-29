import { Router } from 'express';
import {
  getAllCollars,
  createCollar,
  deleteCollar,
  getAllCuffs,
  createCuff,
  deleteCuff,
  getAllFabrics,
  createFabric,
  deleteFabric,
} from '../controllers/assetsController.js';
import { upload } from '../middleware/upload.js';
import { requireAdmin } from '../middleware/authMiddleware.js';

const router = Router();

// ============ COLLAR ROUTES ============
router.get('/collars', getAllCollars);
router.post('/collars', requireAdmin, upload.single('image'), createCollar);
router.delete('/collars/:id', requireAdmin, deleteCollar);

// ============ CUFF ROUTES ============
router.get('/cuffs', getAllCuffs);
router.post('/cuffs', requireAdmin, upload.single('image'), createCuff);
router.delete('/cuffs/:id', requireAdmin, deleteCuff);

// ============ FABRIC ROUTES ============
router.get('/fabrics', getAllFabrics);
router.post('/fabrics', requireAdmin, upload.single('image'), createFabric);
router.delete('/fabrics/:id', requireAdmin, deleteFabric);

export default router;
