import { NetworkResolverResult } from '../../index';

export class MockEVMResolver {
  type = "EVM" as const;

  private mockData: Record<string, any> = {
    '0xd8da6bf26964af9d7eed9e03e53415d37aa96045': {
      username: 'vitalik.eth',
      thumbnail: 'https://metadata.ens.domains/mainnet/avatar/vitalik.eth'
    },
    '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045': {
      username: 'vitalik.eth',
      thumbnail: 'https://metadata.ens.domains/mainnet/avatar/vitalik.eth'
    },
    'vitalik.eth': '0xd8dA6BF26964aF9D7eEd9e03E53415D37aA96045'
  };

  async resolve(address: string): Promise<NetworkResolverResult | null> {
    await new Promise(resolve => setTimeout(resolve, 10));

    if (!address.startsWith('0x') || address.length < 40) {
      throw new Error(`Failed to resolve ENS for address ${address}: Invalid address format`);
    }

    const normalizedAddress = address.toLowerCase();
    const result = this.mockData[normalizedAddress];
    
    if (result && typeof result === 'object' && 'username' in result) {
      return {
        username: result.username,
        thumbnail: result.thumbnail
      };
    }
    
    return null;
  }

  async getAddress(name: string): Promise<string | null> {
    await new Promise(resolve => setTimeout(resolve, 10));

    const result = this.mockData[name];
    
    if (result && typeof result === 'string') {
      return result;
    }
    
    return null;
  }
}
