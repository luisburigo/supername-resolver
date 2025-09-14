import { NetworkResolverResult } from '../../index';

export class MockFuelResolver {
  type = "FUEL" as const;

  private mockData: Record<string, any> = {
    '0x5b86cb30d1af24c3666fee3f65d26dfa657f6f8b96d186097ce2c94c7c97194a': {
      username: 'nick',
      thumbnail: 'https://bako.id/avatar/nick'
    },
    '0x5B86cb30d1af24c3666fee3f65d26dfa657f6f8b96d186097ce2c94c7c97194a': {
      username: 'nick',
      thumbnail: 'https://bako.id/avatar/nick'
    },
    'nick': '0x5B86cb30d1af24c3666fee3f65d26dfa657f6f8b96d186097ce2c94c7c97194a',
    '@nick': '0x5B86cb30d1af24c3666fee3f65d26dfa657f6f8b96d186097ce2c94c7c97194a'
  };

  async resolve(address: string): Promise<NetworkResolverResult | null> {
    await new Promise(resolve => setTimeout(resolve, 10));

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

    const normalizedName = name.startsWith('@') ? name.slice(1) : name;
    const result = this.mockData[normalizedName] || this.mockData[name];
    
    if (result && typeof result === 'string') {
      return result;
    }
    
    return null;
  }
}
