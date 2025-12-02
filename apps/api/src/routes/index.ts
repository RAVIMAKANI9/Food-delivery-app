import { Router } from 'express';
import healthRoutes from './health';
import briefsRoutes from './briefs';
import refinementsRoutes from './refinements';

const router = Router();

router.use('/health', healthRoutes);
router.use('/briefs', briefsRoutes);
router.use('/refinements', refinementsRoutes);

export default router;
