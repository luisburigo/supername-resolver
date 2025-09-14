# Name Resolver

A comprehensive name resolver that supports both EVM (Ethereum) and Fuel blockchain addresses and names. It can resolve ENS names, bako.id names, and validate address checksums across different networks.

## Features

- **EVM Support**: Resolves ENS names and validates Ethereum addresses
- **Fuel Support**: Resolves bako.id names and validates Fuel addresses  
- **Checksum Validation**: Validates address checksums for both EVM and Fuel
- **Smart Resolution**: Automatically detects address type based on length and format
- **Fallback Resolution**: Tries both ENS and bako.id for short strings
- **Comprehensive Error Handling**: Returns appropriate warnings and errors

## Resolution Logic

### Input Length < 66 characters
- **EVM Address Format**: Validates checksum and fetches ENS username
- **Short String**: Tries ENS first, then bako.id as fallback
- **Invalid Checksum + No ENS**: Returns warning
- **Completely Invalid**: Returns error

### Input Length = 66 characters  
- **Fuel Address**: Validates checksum and fetches bako.id name
- **Invalid Checksum + No bako.id**: Returns warning
- **Completely Invalid**: Returns error

### Input Length > 66 characters
- **Invalid Format**: Returns error

## Installation

```bash
npm install
# or
pnpm install
```

## Usage

```typescript
import { AddressValidator, EVMResolver, FuelResolver } from './index';
import { Provider } from 'fuels';

// Initialize resolvers
const evmResolver = new EVMResolver();
const fuelResolver = new FuelResolver(new Provider('https://mainnet.fuel.network/v1/graphql'));

// Create address validator
const addressValidator = new AddressValidator([evmResolver, fuelResolver]);

// Examples of usage:

// 1. Resolve EVM address with ENS
const result1 = await addressValidator.resolve('0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045');
console.log(result1);
// Output: { 
//   status: 'success', 
//   type: 'EVM', 
//   resolverAddress: '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045',
//   username: 'vitalik.eth', 
//   thumbnail: 'https://metadata.ens.domains/mainnet/avatar/vitalik.eth',
//   input: '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045'
// }

// 2. Resolve ENS name
const result2 = await addressValidator.resolve('vitalik.eth');
console.log(result2);
// Output: { 
//   status: 'success', 
//   type: 'EVM', 
//   resolverAddress: '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045',
//   username: 'vitalik.eth', 
//   thumbnail: 'https://metadata.ens.domains/mainnet/avatar/vitalik.eth',
//   input: 'vitalik.eth'
// }

// 3. Resolve Fuel address (66 characters)
const result3 = await addressValidator.resolve('0x5B86cb30d1af24c3666fee3f65d26dfa657f6f8b96d186097ce2c94c7c97194a');
console.log(result3);
// Output: { 
//   status: 'success', 
//   type: 'FUEL', 
//   resolverAddress: '0x5B86cb30d1af24c3666fee3f65d26dfa657f6f8b96d186097ce2c94c7c97194a',
//   username: 'nick', 
//   thumbnail: 'https://bako.id/avatar/nick',
//   input: '0x5B86cb30d1af24c3666fee3f65d26dfa657f6f8b96d186097ce2c94c7c97194a'
// }

// 4. Resolve bako.id name
const result4 = await addressValidator.resolve('@nick');
console.log(result4);
// Output: { 
//   status: 'success', 
//   type: 'FUEL', 
//   resolverAddress: '0x5B86cb30d1af24c3666fee3f65d26dfa657f6f8b96d186097ce2c94c7c97194a',
//   username: 'nick', 
//   thumbnail: 'https://bako.id/avatar/nick',
//   input: '@nick'
// }

// 5. Resolve bako.id name without @ prefix (automatically normalized)
const result5 = await addressValidator.resolve('nick');
console.log(result5);
// Output: { 
//   status: 'success', 
//   type: 'FUEL', 
//   resolverAddress: '0x5B86cb30d1af24c3666fee3f65d26dfa657f6f8b96d186097ce2c94c7c97194a',
//   username: 'nick', 
//   thumbnail: 'https://bako.id/avatar/nick',
//   input: 'nick'
// }

// 6. Handle invalid checksum with warning
const result6 = await addressValidator.resolve('0x00f6fB96e7BDdd7545410dDBf7b07D5A11f813c4');
console.log(result6);
// Output: { 
//   status: 'warning', 
//   type: 'EVM', 
//   message: 'Address checksum is not valid and no ENS name found',
//   input: '0x00f6fB96e7BDdd7545410dDBf7b07D5A11f813c4'
// }

// 7. Handle invalid input
const result7 = await addressValidator.resolve('invalid-input');
console.log(result7);
// Output: { 
//   status: 'error', 
//   type: 'EVM', 
//   message: 'No valid ENS or bako.id resolution found for this name',
//   input: 'invalid-input'
// }
```

## Response Types

### Success Response
```typescript
{
  status: 'success',
  type: 'EVM' | 'FUEL',
  resolverAddress: string,
  username?: string,
  thumbnail?: string,
  input: string
}
```

### Warning Response
```typescript
{
  status: 'warning',
  type: 'EVM' | 'FUEL',
  message: string,
  input: string
}
```

### Error Response
```typescript
{
  status: 'error',
  type: 'EVM' | 'FUEL',
  message: string,
  input: string
}
```

## Testing

```bash
# Run all tests (including mocked unit tests)
pnpm test

# Run only integration tests (real network calls)
pnpm test tests/integration.test.ts

# Run tests with coverage
pnpm test -- --coverage
```

## Test Structure

- **Unit Tests**: Fast, mocked tests for all components
- **Integration Tests**: Real network calls for critical functionality
- **Coverage**: 89%+ statement coverage