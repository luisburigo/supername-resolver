## Description

A super name resolver method should do the following
- Receive a EVM or Fuel addres to be provided, bako.id or ens handle on any network (base, eth, fuel)
- If address length < 66
  - Check if the address checksum is a valid EVM
  - Fetch ENS username (it could be )
  - If address is not checksum valid and no ENS is found return warning
  - Return success, resolver address, username and thumbnail
  - If the address is completly invalid return error
- If address length == 66
  - Check if the address checksum is a valid FUEL
  - Fetch bako.id name
  - If address is not valid and no ENS is found return warning
  - If the address is completly invalid return error
  - Return success, resolver address, username and thumbnail
- If address is a short string fetch ens and bako.id
  - If returns a valid resolver
    - Return success, resolver address, username and thumbnail

## Usage

```typescript
import { AddressValidator, EVMResolver, FuelResolver } from './index';
import { Provider } from 'fuels';

// Initialize resolvers
const evmResolver = new EVMResolver();
const fuelResolver = new FuelResolver({} as Provider); // Mock provider for now

// Create address validator
const addressValidator = new AddressValidator([evmResolver, fuelResolver]);

// Examples of usage:

// 1. Resolve EVM address with ENS
const result1 = await addressValidator.resolve('0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045');
console.log(result1);
// Output: { status: 'success', type: 'EVM', username: 'vitalik.eth', ... }

// 2. Resolve ENS name
const result2 = await addressValidator.resolve('vitalik.eth');
console.log(result2);
// Output: { status: 'success', type: 'EVM', username: 'vitalik.eth', ... }

// 3. Resolve Fuel address (66 characters)
const result3 = await addressValidator.resolve('0x29CcDab6523634479fec5d4Eea2C6aB0e9b9249ea3bcE11805862078ff413546');
console.log(result3);
// Output: { status: 'success', type: 'FUEL', username: '@luisburigo', ... }

// 4. Resolve bako.id name
const result4 = await addressValidator.resolve('@luisburigo');
console.log(result4);
// Output: { status: 'success', type: 'FUEL', username: '@luisburigo', ... }

// 5. Resolve bako.id name without @ prefix (automatically normalized)
const result5 = await addressValidator.resolve('luisburigo');
console.log(result5);
// Output: { status: 'success', type: 'FUEL', username: '@luisburigo', ... }

// 6. Handle invalid input
const result6 = await addressValidator.resolve('invalid-input');
console.log(result6);
// Output: { status: 'warning', type: 'EVM', message: 'No ENS or bako.id resolution found for this name', ... }
```