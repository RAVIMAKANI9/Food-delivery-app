import { Request, Response, NextFunction } from 'express';
import { healthCheck } from '../healthController';

describe('Health Controller', () => {
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;
  let nextFunction: NextFunction;

  beforeEach(() => {
    mockRequest = {};
    mockResponse = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    nextFunction = jest.fn();
  });

  it('should return health status', async () => {
    await healthCheck(
      mockRequest as Request,
      mockResponse as Response,
      nextFunction
    );

    expect(mockResponse.status).toHaveBeenCalled();
    expect(mockResponse.json).toHaveBeenCalledWith(
      expect.objectContaining({
        status: expect.stringMatching(/healthy|unhealthy/),
        timestamp: expect.any(String),
        uptime: expect.any(Number),
        services: expect.objectContaining({
          database: expect.stringMatching(/connected|disconnected/),
          redis: expect.stringMatching(/connected|disconnected/),
        }),
      })
    );
  });
});
