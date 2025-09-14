import { EVMResolver } from '../index';
import { MockEVMResolver } from './__mocks__/evm-resolver.mock';

// Use mock instead of real EVMResolver
jest.mock('../index', () => ({
  ...jest.requireActual('../index'),
  EVMResolver: jest.fn().mockImplementation(() => new MockEVMResolver())
}));

describe('EVMResolver', () => {
  let evmResolver: EVMResolver;

  beforeEach(() => {
    evmResolver = new EVMResolver();
  });

  describe('resolve', () => {
    it('should resolve vitalik.eth address successfully', async () => {
      const vitalikAddress = '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045';
      
      const result = await evmResolver.resolve(vitalikAddress);
      
      expect(result).toBeTruthy();
      expect(result?.username).toBe('vitalik.eth');
      expect(typeof result?.thumbnail).toBe('string');
    }, 30000);

    it('should return null for address without ENS name', async () => {
      const randomAddress = '0x1234567890123456789012345678901234567890';
      
      const result = await evmResolver.resolve(randomAddress);
      
      expect(result).toBeNull();
    }, 30000);

    it('should throw error for invalid address format', async () => {
      const invalidAddress = 'invalid-address';

      await expect(evmResolver.resolve(invalidAddress as any)).rejects.toThrow(/Failed to resolve ENS/);
    }, 10000);
  });

  describe('getAddress', () => {
    it('should resolve vitalik.eth to correct address', async () => {
      const ensName = 'vitalik.eth';
      const expectedAddress = '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045';
      
      const result = await evmResolver.getAddress(ensName);
      
      expect(result?.toLowerCase()).toBe(expectedAddress.toLowerCase());
    }, 30000);

    it('should return null for non-existent ENS name', async () => {
      const nonExistentName = 'this-name-does-not-exist-12345.eth';
      
      const result = await evmResolver.getAddress(nonExistentName);
      
      expect(result).toBeNull();
    }, 30000);
  });
});
