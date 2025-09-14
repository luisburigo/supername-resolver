import { EVMResolver, FuelResolver, AddressValidator } from '../index';
import { Provider } from 'fuels';

describe('Integration Tests (Critical Cases Only)', () => {
    let addressValidator: AddressValidator;

    beforeAll(() => {
        const evmResolver = new EVMResolver();
        const fuelResolver = new FuelResolver(new Provider('https://mainnet.fuel.network/v1/graphql'));
        addressValidator = new AddressValidator([evmResolver, fuelResolver]);
    });

    it('should resolve ENS name to address with real network call', async () => {
        const ensName = 'vitalik.eth';
        
        const result = await addressValidator.resolve(ensName);
        
        expect(result.status).toBe('success');
        expect(result.type).toBe('EVM');
        expect(result.username).toBe('vitalik.eth');
        expect(result.resolverAddress?.toLowerCase()).toBe('0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045'.toLowerCase());
        expect(result.input).toBe(ensName);
        expect(typeof result.thumbnail).toBe('string');
    }, 30000);

    it('should resolve bako.id name to address with real network call', async () => {
        const bakoName = 'luisburigo';
        
        const result = await addressValidator.resolve(bakoName);
        
        expect(result.status).toBe('success');
        expect(result.type).toBe('FUEL');
        expect(result.username).toBe('luisburigo');
        expect(result.resolverAddress?.toLowerCase()).toBe('0x29CcDab6523634479fec5d4Eea2C6aB0e9b9249ea3bcE11805862078ff413546'.toLowerCase());
        expect(result.input).toBe(bakoName);
        expect(typeof result.thumbnail).toBe('string');
    }, 30000);

    it('should resolve EVM address with ENS name with real network call', async () => {
        const vitalikAddress = '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045';
        
        const result = await addressValidator.resolve(vitalikAddress);
        
        expect(result.status).toBe('success');
        expect(result.type).toBe('EVM');
        expect(result.resolverAddress).toBe(vitalikAddress);
        expect(result.username).toBe('vitalik.eth');
        expect(result.input).toBe(vitalikAddress);
        expect(typeof result.thumbnail).toBe('string');
    }, 30000);

    it('should resolve Fuel address with bako.id name with real network call', async () => {
        const fuelAddress = '0x29CcDab6523634479fec5d4Eea2C6aB0e9b9249ea3bcE11805862078ff413546';
        
        const result = await addressValidator.resolve(fuelAddress);
        
        expect(result.status).toBe('success');
        expect(result.type).toBe('FUEL');
        expect(result.resolverAddress).toBe(fuelAddress);
        expect(result.username).toBe('luisburigo');
        expect(result.input).toBe(fuelAddress);
        expect(typeof result.thumbnail).toBe('string');
    }, 30000);
});
