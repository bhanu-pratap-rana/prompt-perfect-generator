// jest.config.js
module.exports = {
    testEnvironment: 'jsdom',
    transform: {
      '^.+\\.jsx?$': 'babel-jest'
    },
    transformIgnorePatterns: [
      '/node_modules/(?!(@langchain|ai))'
    ],
    setupFilesAfterEnv: ['./test/setup-jest.js'],
    moduleNameMapper: {
      '\\.(css|less)$': '<rootDir>/test/mocks/style-mock.js'
    },
    testTimeout: 10000
  };