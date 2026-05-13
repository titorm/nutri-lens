const hasHardwareAsync = jest.fn().mockResolvedValue(true);
const isEnrolledAsync = jest.fn().mockResolvedValue(true);
const authenticateAsync = jest.fn().mockResolvedValue({ success: true });
const AuthenticationType = { FINGERPRINT: 1, FACIAL_RECOGNITION: 2, IRIS: 3 };

module.exports = { hasHardwareAsync, isEnrolledAsync, authenticateAsync, AuthenticationType };
