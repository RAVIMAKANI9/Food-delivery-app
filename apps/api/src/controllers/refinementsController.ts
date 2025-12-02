import { Request, Response, NextFunction } from 'express';
import { Refinement, ProjectBrief } from '../models';
import { ApiError } from '../middleware/errorHandler';
import { logger } from '../config/logger';
import { CreateRefinementRequest, CreateRefinementResponse } from '../types/api';
import { REFINEMENT_STATUS } from '../config/constants';

export const createRefinement = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { projectBriefId, prompt, sectionName } = req.body as CreateRefinementRequest;

    if (!projectBriefId || !prompt) {
      throw new ApiError('Project brief ID and prompt are required', 400);
    }

    const brief = await ProjectBrief.findById(projectBriefId);
    if (!brief) {
      throw new ApiError('Project brief not found', 404);
    }

    const userId = '000000000000000000000001';

    const refinement = await Refinement.create({
      projectBriefId,
      userId,
      prompt,
      sectionName,
      status: REFINEMENT_STATUS.PENDING,
    });

    logger.info('Refinement created', {
      refinementId: refinement._id.toString(),
      projectBriefId,
      userId,
      sectionName,
    });

    const response: CreateRefinementResponse = {
      id: refinement._id.toString(),
      projectBriefId: refinement.projectBriefId.toString(),
      status: refinement.status,
      message: 'Refinement request has been queued and will be processed shortly.',
    };

    res.status(202).json({
      success: true,
      data: response,
    });
  } catch (error) {
    next(error);
  }
};
