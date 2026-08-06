import { err } from './utils.js';

jest.mock('@system.file', () => {
  return {
    remove: jest.fn(),
    readText: jest.fn()
  };
}, { virtual: true });

describe('err', () => {
  let consoleErrorSpy;

  beforeEach(() => {
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
  });

  it('should call console.error with the correct formatted message', () => {
    const tag = 'TEST_TAG';
    const message = 'This is a test error message';
    err(tag, message);
    expect(consoleErrorSpy).toHaveBeenCalledWith(`[ERROR ${tag}] ${message}`);
  });
});
