import { EVMResolver, FuelResolver, AddressValidator } from '../index';
import { MockEVMResolver } from './__mocks__/evm-resolver.mock';
import { MockFuelResolver } from './__mocks__/fuel-resolver.mock';
import {Address} from "fuels";

jest.mock('../index', () => ({
  ...jest.requireActual('../index'),
  EVMResolver: jest.fn().mockImplementation(() => new MockEVMResolver()),
  FuelResolver: jest.fn().mockImplementation(() => new MockFuelResolver())
}));

describe('AddressValidator', () => {
  let addressValidator: AddressValidator;

  beforeEach(() => {
    const evmResolver = new EVMResolver();
    const fuelResolver = new FuelResolver({} as any); // Mock provider
    addressValidator = new AddressValidator([evmResolver, fuelResolver]);
  });

  describe('resolve', () => {
    describe('EVM addresses', () => {
      it('should resolve vitalik.eth address with success status', async () => {
        const vitalikAddress = '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045';
        
        const result = await addressValidator.resolve(vitalikAddress);
        
        expect(result.status).toBe('success');
        expect(result.type).toBe('EVM');
        expect(result.resolverAddress).toBe(vitalikAddress);
        expect(result.username).toBe('vitalik.eth');
        expect(result.input).toBe(vitalikAddress);
        expect(typeof result.thumbnail).toBe('string');
      }, 30000);

      it('should handle valid EVM address without ENS name', async () => {
        const validAddress = '0x1234567890123456789012345678901234567890';
        
        const result = await addressValidator.resolve(validAddress);
        
        expect(result.status).toBe('success');
        expect(result.type).toBe('EVM');
        expect(result.resolverAddress).toBe(validAddress);
        expect(result.input).toBe(validAddress);
      }, 30000);

      it('should resolve ENS name to address', async () => {
        const ensName = 'vitalik.eth';
        
        const result = await addressValidator.resolve(ensName);
        
        expect(result.status).toBe('success');
        expect(result.type).toBe('EVM');
        expect(result.username).toBe('vitalik.eth');
        expect(result.resolverAddress?.toLowerCase()).toBe('0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045'.toLowerCase());
        expect(result.input).toBe(ensName);
      }, 30000);

      it('should handle non-existent ENS name', async () => {
        const nonExistentName = 'this-name-does-not-exist-12345.eth';
        
        const result = await addressValidator.resolve(nonExistentName);
        
        expect(result.status).toBe('error');
        expect(result.message).toBe('No valid ENS or bako.id resolution found for this name');
        expect(result.input).toBe(nonExistentName);
        expect(result.type).toBe('EVM');
      }, 30000);

      it('should resolve bako.id name when ENS name does not exist', async () => {
        const bakoName = 'nick';
        
        const result = await addressValidator.resolve(bakoName);
        
        expect(result.status).toBe('success');
        expect(result.type).toBe('FUEL');
        expect(result.username).toBe('nick');
        expect(result.resolverAddress?.toLowerCase()).toBe('0x5B86cb30d1af24c3666fee3f65d26dfa657f6f8b96d186097ce2c94c7c97194a'.toLowerCase());
        expect(result.input).toBe(bakoName);
        expect(typeof result.thumbnail).toBe('string');
      }, 30000);
    });

    describe('Fuel addresses (66 characters)', () => {
      it('should handle Fuel address without bako.id name', async () => {
        const fuelAddress = '0x1234567890123456789012345678901234567890123456789012345678901234';
        
        const result = await addressValidator.resolve(fuelAddress);
        
        expect(result.status).toBe('success');
        expect(result.type).toBe('FUEL');
        expect(result.resolverAddress).toBe(fuelAddress);
        expect(result.input).toBe(fuelAddress);
      });

      it('should return warning for invalid checksum Fuel address with no bako.id name', async () => {
        const invalidChecksum = '0x123456789012345678901234567890123456789012345678901234567890123A';
        
        const result = await addressValidator.resolve(invalidChecksum);
        
        expect(result.status).toBe('warning');
        expect(result.type).toBe('FUEL');
        expect(result.message).toBe('Address checksum is not valid and no bako.id name found');
        expect(result.input).toBe(invalidChecksum);
        expect(result.resolverAddress).toBeUndefined();
        expect(result.username).toBeUndefined();
        expect(result.thumbnail).toBeUndefined();
      }, 30000);

      it('should return success for invalid checksum Fuel address with bako.id name', async () => {
        const invalidChecksum = '0x5b86cb30d1af24c3666fee3f65d26dfa657f6f8b96d186097ce2c94c7c97194a';
        
        const result = await addressValidator.resolve(invalidChecksum);
        
        expect(result.status).toBe('success');
        expect(result.type).toBe('FUEL');
        expect(result.resolverAddress).toBe(invalidChecksum);
        expect(result.username).toBe('nick');
        expect(result.input).toBe(invalidChecksum);
        expect(typeof result.thumbnail).toBe('string');
      }, 30000);
    });

    describe('Invalid inputs', () => {
      it('should handle invalid address format', async () => {
        const invalidAddress = 'invalid-address-format';
        
        const result = await addressValidator.resolve(invalidAddress);
        
        expect(result.status).toBe('error');
        expect(result.message).toBe('No valid ENS or bako.id resolution found for this name');
        expect(result.input).toBe(invalidAddress);
      }, 30000);

      it('should handle empty string', async () => {
        const emptyInput = '';
        
        const result = await addressValidator.resolve(emptyInput);
        
        expect(result.status).toBe('error');
        expect(result.message).toBe('No valid ENS or bako.id resolution found for this name');
        expect(result.input).toBe(emptyInput);
        expect(result.type).toBe('EVM');
      });

      it('should handle very long invalid input', async () => {
        const longInvalidInput = '0x' + '1'.repeat(100);
        
        const result = await addressValidator.resolve(longInvalidInput);
        
        expect(result.status).toBe('error');
        expect(result.message).toBe('Invalid input format');
        expect(result.input).toBe(longInvalidInput);
        expect(result.type).toBe('EVM');
      });
    });

    describe('Edge cases', () => {
      it('should return warning for invalid checksum address with no ENS name', async () => {
        const invalidChecksumAddress = '0x00f6fB96e7BDdd7545410dDBf7b07D5A11f813c4';
        
        const result2 = await addressValidator.resolve(invalidChecksumAddress);
        
        expect(result2.status).toBe('warning');
        expect(result2.type).toBe('EVM');
        expect(result2.message).toBe('Address checksum is not valid and no ENS name found');
        expect(result2.input).toBe(invalidChecksumAddress);
        expect(result2.resolverAddress).toBeUndefined();
        expect(result2.username).toBeUndefined();
        expect(result2.thumbnail).toBeUndefined();
      }, 30000);

      it('should return success for invalid checksum address with ENS name', async () => {
        const invalidChecksumVitalik = '0xd8da6bf26964af9d7eed9e03e53415d37aa96045';
        
        const result = await addressValidator.resolve(invalidChecksumVitalik);
        
        expect(result.status).toBe('success');
        expect(result.type).toBe('EVM');
        expect(result.resolverAddress).toBe(invalidChecksumVitalik);
        expect(result.username).toBe('vitalik.eth');
        expect(result.input).toBe(invalidChecksumVitalik);
        expect(typeof result.thumbnail).toBe('string');
      }, 30000);

      it('should handle short string that is not an address format', async () => {
        const shortString = 'testname';
        
        const result = await addressValidator.resolve(shortString);
        
        expect(result.status).toBe('error');
        expect(result.message).toBe('No valid ENS or bako.id resolution found for this name');
        expect(result.input).toBe(shortString);
        expect(result.type).toBe('EVM');
      }, 30000);

      it('should handle address with length between 42 and 66 characters', async () => {
        const mediumLengthAddress = '0x123456789012345678901234567890123456789012345678901234567890';
        
        const result = await addressValidator.resolve(mediumLengthAddress);
        
        expect(result.status).toBe('error');
        expect(result.message).toBe('No valid ENS or bako.id resolution found for this name');
        expect(result.input).toBe(mediumLengthAddress);
        expect(result.type).toBe('EVM');
      }, 30000);
    });
  });
});
