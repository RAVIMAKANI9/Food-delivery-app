import { Request, Response, NextFunction } from 'express';
import { ProjectBrief, BriefSection } from '../models';
import { ApiError } from '../middleware/errorHandler';
import { logger } from '../config/logger';
import {
  CreateBriefRequest,
  CreateBriefResponse,
  BriefResponse,
  PaginatedResponse,
} from '../types/api';
import { BRIEF_STATUS, PAGINATION } from '../config/constants';

export const createBrief = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { title, description, prompt, metadata } = req.body as CreateBriefRequest;

    if (!title || !prompt) {
      throw new ApiError('Title and prompt are required', 400);
    }

    const userId = '000000000000000000000001';

    const brief = await ProjectBrief.create({
      userId,
      title,
      description,
      prompt,
      metadata,
      status: BRIEF_STATUS.GENERATING,
      isDraft: false,
    });

    logger.info('Brief generation scheduled', {
      briefId: brief._id.toString(),
      userId,
      title,
    });

    const response: CreateBriefResponse = {
      id: brief._id.toString(),
      title: brief.title,
      status: brief.status,
      message: 'Brief generation has been scheduled and will be processed shortly.',
      estimatedCompletionTime: '2-5 minutes',
    };

    res.status(202).json({
      success: true,
      data: response,
    });
  } catch (error) {
    next(error);
  }
};

export const getBriefById = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { id } = req.params;

    const brief = await ProjectBrief.findById(id);

    if (!brief) {
      throw new ApiError('Brief not found', 404);
    }

    const sections = await BriefSection.find({ projectBriefId: brief._id }).sort({ order: 1 });

    const response: BriefResponse = {
      id: brief._id.toString(),
      userId: brief.userId.toString(),
      title: brief.title,
      description: brief.description,
      status: brief.status,
      prompt: brief.prompt,
      metadata: brief.metadata,
      sections: sections.map((section) => ({
        id: section._id.toString(),
        sectionName: section.sectionName,
        content: section.content,
        order: section.order,
      })),
      createdAt: brief.createdAt.toISOString(),
      updatedAt: brief.updatedAt.toISOString(),
    };

    res.status(200).json({
      success: true,
      data: response,
    });
  } catch (error) {
    next(error);
  }
};

export const getBriefs = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || PAGINATION.DEFAULT_PAGE;
    const limit = Math.min(
      parseInt(req.query.limit as string) || PAGINATION.DEFAULT_LIMIT,
      PAGINATION.MAX_LIMIT
    );
    const status = req.query.status as string;

    const userId = '000000000000000000000001';

    const query: Record<string, unknown> = { userId };
    if (status) {
      query.status = status;
    }

    const skip = (page - 1) * limit;

    const [briefs, total] = await Promise.all([
      ProjectBrief.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
      ProjectBrief.countDocuments(query),
    ]);

    const briefResponses: BriefResponse[] = briefs.map((brief) => ({
      id: brief._id.toString(),
      userId: brief.userId.toString(),
      title: brief.title,
      description: brief.description,
      status: brief.status,
      prompt: brief.prompt,
      metadata: brief.metadata,
      createdAt: brief.createdAt.toISOString(),
      updatedAt: brief.updatedAt.toISOString(),
    }));

    const totalPages = Math.ceil(total / limit);

    const response: PaginatedResponse<BriefResponse[]> = {
      success: true,
      data: briefResponses,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
};
