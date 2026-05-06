import { AllExceptionsFilter } from './all-exceptions.filter';
import { HttpException, HttpStatus } from '@nestjs/common';
import { ArgumentsHost } from '@nestjs/common';

describe('AllExceptionsFilter', () => {
  let filter: AllExceptionsFilter;

  const mockJson = jest.fn();
  const mockStatus = jest.fn().mockReturnValue({ send: mockJson });
  const mockGetResponse = jest.fn().mockReturnValue({ status: mockStatus, send: mockJson });
  const mockGetRequest = jest.fn().mockReturnValue({ url: '/api/v1/test' });
  const mockSwitchToHttp = jest.fn().mockReturnValue({
    getResponse: mockGetResponse,
    getRequest: mockGetRequest,
  });
  const mockHost = {
    switchToHttp: mockSwitchToHttp,
  } as unknown as ArgumentsHost;

  beforeEach(() => {
    filter = new AllExceptionsFilter();
    jest.clearAllMocks();
    mockGetResponse.mockReturnValue({ status: mockStatus, send: mockJson });
    mockStatus.mockReturnValue({ send: mockJson });
  });

  it('should handle HttpException with correct status and structured response', () => {
    const exception = new HttpException('Not Found', HttpStatus.NOT_FOUND);
    filter.catch(exception, mockHost);

    expect(mockStatus).toHaveBeenCalledWith(404);
    expect(mockJson).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 404,
        message: 'Not Found',
        path: '/api/v1/test',
        timestamp: expect.any(String) as string,
      }),
    );
  });

  it('should handle unknown exceptions with 500 status', () => {
    const exception = new Error('Something went wrong');
    filter.catch(exception, mockHost);

    expect(mockStatus).toHaveBeenCalledWith(500);
    expect(mockJson).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 500,
        path: '/api/v1/test',
        timestamp: expect.any(String) as string,
      }),
    );
  });

  it('should never expose stack trace', () => {
    const originalEnv = process.env['NODE_ENV'];
    process.env['NODE_ENV'] = 'production';

    const exception = new Error('Internal error');
    filter.catch(exception, mockHost);

    expect(mockJson).not.toHaveBeenCalledWith(
      expect.objectContaining({ stack: expect.anything() }),
    );

    process.env['NODE_ENV'] = originalEnv;
  });
});
