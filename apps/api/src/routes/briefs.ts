import { Router } from 'express';
import { createBrief, getBriefById, getBriefs } from '../controllers';

const router = Router();

router.post('/', createBrief);
router.get('/', getBriefs);
router.get('/:id', getBriefById);

export default router;
