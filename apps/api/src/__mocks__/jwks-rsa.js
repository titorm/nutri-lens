const mockGetSigningKey = jest.fn();
const mockClient = { getSigningKey: mockGetSigningKey };
const jwksRsa = jest.fn().mockReturnValue(mockClient);
jwksRsa.__mockGetSigningKey = mockGetSigningKey;
jwksRsa.__mockClient = mockClient;
module.exports = jwksRsa;
