import { Router } from 'express';
import { createRefinement } from '../controllers';

const router = Router();

router.post('/', createRefinement);

export default router;
