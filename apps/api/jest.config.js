/** @type {import('jest').Config} */
module.exports = {
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: 'src',
  testRegex: '.*\\.spec\\.ts$',
  modulePaths: ['<rootDir>/../node_modules'],
  transform: {
    '^.+\\.(t|j)s$': ['ts-jest', { tsconfig: 'tsconfig.json' }],
  },
  transformIgnorePatterns: [],
  collectCoverageFrom: ['**/*.(t|j)s'],
  coverageDirectory: '../coverage',
  testEnvironment: 'node',
  moduleNameMapper: {
    '^@nutri-lens/shared$': '<rootDir>/../../packages/shared/src/index',
    '^@nutri-lens/shared/(.*)$': '<rootDir>/../../packages/shared/src/$1',
    '^jwks-rsa$': '<rootDir>/__mocks__/jwks-rsa.js',
    '^jsonwebtoken$': '<rootDir>/__mocks__/jsonwebtoken.js',
  },
};
