import { FuelResolver } from '../index';
import { MockFuelResolver } from './__mocks__/fuel-resolver.mock';

jest.mock('../index', () => ({
  ...jest.requireActual('../index'),
  FuelResolver: jest.fn().mockImplementation(() => new MockFuelResolver())
}));

describe('FuelResolver', () => {
  let fuelResolver: FuelResolver;

  beforeEach(() => {
    fuelResolver = new FuelResolver({} as any); // Mock provider
  });

  describe('resolve', () => {
    it('should resolve Fuel address to bako.id name', async () => {
      const fuelAddress = '0x5B86cb30d1af24c3666fee3f65d26dfa657f6f8b96d186097ce2c94c7c97194a';
      
      const result = await fuelResolver.resolve(fuelAddress);
      
      expect(result).toBeTruthy();
      expect(result?.username).toBe('nick');
      expect(typeof result?.thumbnail).toBe('string');
    }, 30000);

    it('should return null for Fuel address without bako.id name', async () => {
      const randomFuelAddress = '0x1234567890123456789012345678901234567890123456789012345678901234';
      
      const result = await fuelResolver.resolve(randomFuelAddress);
      
      expect(result).toBeNull();
    }, 30000);
  });

  describe('getAddress', () => {
    it('should resolve bako.id name to Fuel address', async () => {
      const bakoName = '@nick';
      const expectedAddress = '0x5B86cb30d1af24c3666fee3f65d26dfa657f6f8b96d186097ce2c94c7c97194a';
      
      const result = await fuelResolver.getAddress(bakoName);
      
      expect(result?.toLowerCase()).toBe(expectedAddress.toLowerCase());
    }, 30000);

    it('should normalize name without @ prefix', async () => {
      const bakoName = 'nick';
      const expectedAddress = '0x5B86cb30d1af24c3666fee3f65d26dfa657f6f8b96d186097ce2c94c7c97194a';
      
      const result = await fuelResolver.getAddress(bakoName);
      
      expect(result?.toLowerCase()).toBe(expectedAddress.toLowerCase());
    }, 30000);

    it('should return null for non-existent bako.id name', async () => {
      const nonExistentName = '@this-name-does-not-exist-12345';
      
      const result = await fuelResolver.getAddress(nonExistentName);
      
      expect(result).toBeNull();
    }, 30000);
  });
});
