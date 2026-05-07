module.exports = {
  verify: jest.fn(),
  decode: jest.fn().mockReturnValue({ header: { kid: 'test-kid' }, payload: {} }),
};
