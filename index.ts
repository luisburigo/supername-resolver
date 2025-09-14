import {Provider, isB256, Address} from "fuels";
import {mainnet} from "viem/chains";
import {createPublicClient, http, PublicClient, isAddress} from "viem";
import {BakoIDClient} from "@bako-id/sdk";


export type ResolverStatus = "success" | "warning" | "error";

export type Network = "EVM" | "FUEL";

export interface ResolverResult {
    status: ResolverStatus;
    /** The normalized / resolved address (EVM or Fuel) */
    resolverAddress?: string;
    /** Human-readable name (ENS, bako.id, etc.) if found */
    username?: string;
    /** Thumbnail or avatar URL (from ENS, bako.id, etc.) */
    thumbnail?: string;
    /** Error or warning message if applicable */
    message?: string;
    /** Original input provided by the user */
    input: string;
    /** Type of resolution detected */
    type: Network;
}

export type NetworkResolverResult = { username: string, thumbnail?: string }

export interface NetworkResolver {
    type: Network;
    resolve(address: string): Promise<NetworkResolverResult | null>;
    getAddress(name: string): Promise<string | null>;
}

export class EVMResolver implements NetworkResolver {
    type: Network = "EVM";

    private client: PublicClient;

    constructor() {
        this.client = createPublicClient({
            chain: mainnet,
            transport: http()
        });
    }

    async resolve(address: string): Promise<NetworkResolverResult | null> {
        try {
            const username = await this.client.getEnsName({
                address: address as `0x${string}`
            });

            if (!username) {
                return null;
            }

            const avatar = await this.client.getEnsAvatar({
                name: username
            });

            return {
                username,
                thumbnail: avatar || undefined
            };
        } catch (error) {
            throw new Error(`Failed to resolve ENS for address ${address}: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }

    async getAddress(name: string): Promise<string | null> {
        try {
            const address = await this.client.getEnsAddress({
                name: name
            });

            return address;
        } catch (error) {
            throw new Error(`Failed to resolve address for ENS name ${name}: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }
}

export class FuelResolver implements NetworkResolver {
    type: Network = "FUEL";

    private client: BakoIDClient;
    private provider: Provider;

    constructor(provider: Provider) {
        this.provider = provider;
        this.client = new BakoIDClient();
    }

    async resolve(address: string): Promise<NetworkResolverResult | null> {
        try {
            const chainId = await this.provider.getChainId();

            const name = await this.client.name(address, chainId);

            if (!name) {
                return null;
            }

            const avatar = await this.client.avatar(name, chainId);

            return {
                username: name,
                thumbnail: avatar || undefined
            };
        } catch (error) {
            throw new Error(`Failed to resolve bako.id for Fuel address ${address}: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }

    async getAddress(name: string): Promise<string | null> {
        try {
            const normalizedName = name.startsWith('@') ? name.slice(1) : name;

            const chainId = await this.provider.getChainId();
            const address = await this.client.resolver(normalizedName, chainId);

            return address;
        } catch (error) {
            throw new Error(`Failed to resolve Fuel address for bako.id name ${name}: ${error instanceof Error ? error.message : 'Unknown error'}`);
        }
    }
}

export class AddressValidator {
    private resolversMap: Map<Network, NetworkResolver>;

    constructor(resolvers: Array<NetworkResolver>) {
        this.resolversMap = new Map(resolvers.map(resolver => [resolver.type, resolver]));
    };

    async resolve(input: string): Promise<ResolverResult> {
        const inputLength = input.length;

        // If address is longer than 66 characters, it's invalid
        if (inputLength > 66) {
            return {
                status: "error",
                message: "Invalid input format",
                input,
                type: "EVM"
            };
        }

        // If address length == 66, treat as Fuel address
        if (inputLength === 66) {
            return await this.resolveFuelAddress(input);
        }

        // If address length < 66, check if it looks like an EVM address or name
        if (inputLength < 66) {
            // If it looks like an EVM address (starts with 0x and has appropriate length)
            if (input.startsWith('0x') && inputLength >= 40 && inputLength <= 42) {
                return await this.resolveEVMAddress(input);
            }
            
            // Otherwise treat as a short string (ENS or bako.id name)
            return await this.resolveShortString(input);
        }

        // This should never be reached, but just in case
        return {
            status: "error",
            message: "Invalid input format",
            input,
            type: "EVM"
        };
    }

    private async resolveShortString(input: string): Promise<ResolverResult> {
        const evmResolver = this.resolversMap.get("EVM");
        const fuelResolver = this.resolversMap.get("FUEL");

        if (!evmResolver || !fuelResolver) {
            return {
                status: "error",
                message: "Required resolvers not available",
                input,
                type: "EVM"
            };
        }

        try {
            // Try to resolve as ENS name first
            const evmAddress = await evmResolver.getAddress(input);
            if (evmAddress) {
                const ensResult = await evmResolver.resolve(evmAddress);
                return {
                    status: "success",
                    resolverAddress: evmAddress,
                    username: ensResult?.username || input,
                    thumbnail: ensResult?.thumbnail,
                    input,
                    type: "EVM"
                };
            }
        } catch (error) {
            // Continue to try bako.id if ENS fails
        }

        try {
            // Try to resolve as bako.id name
            const fuelAddress = await fuelResolver.getAddress(input);
            if (fuelAddress) {
                const bakoResult = await fuelResolver.resolve(fuelAddress);
                return {
                    status: "success",
                    resolverAddress: fuelAddress,
                    username: bakoResult?.username || input,
                    thumbnail: bakoResult?.thumbnail,
                    input,
                    type: "FUEL"
                };
            }
        } catch (error) {
            // Continue to return error if both fail
        }

        return {
            status: "error",
            message: "No valid ENS or bako.id resolution found for this name",
            input,
            type: "EVM"
        };
    }

    private async resolveEVMAddress(input: string): Promise<ResolverResult> {
        const evmResolver = this.resolversMap.get("EVM");

        if (!evmResolver) {
            return {
                status: "error",
                message: "EVM resolver not available",
                input,
                type: "EVM"
            };
        }

        // Check if address checksum is a valid EVM address
        const isValidEVMAddress = isAddress(input);

        try {
            // Fetch ENS username (it could be null)
            const ensResult = await evmResolver.resolve(input);

            // If address is not checksum valid and no ENS is found, return warning
            if (!isValidEVMAddress && !ensResult) {
                return {
                    status: "warning",
                    message: "Address checksum is not valid and no ENS name found",
                    input,
                    type: "EVM"
                };
            }

            // Return success with resolver address, username and thumbnail
            return {
                status: "success",
                resolverAddress: input,
                username: ensResult?.username,
                thumbnail: ensResult?.thumbnail,
                input,
                type: "EVM"
            };
        } catch (error: unknown) {
            // If the address is completely invalid, return error
            return {
                status: "error",
                message: error instanceof Error ? error.message : "Unknown error",
                input,
                type: "EVM"
            };
        }
    }


    private async resolveFuelAddress(input: string): Promise<ResolverResult> {
        const fuelResolver = this.resolversMap.get("FUEL");

        if (!fuelResolver) {
            return {
                status: "error",
                message: "Fuel resolver not available",
                input,
                type: "FUEL"
            };
        }

        // Check if address checksum is a valid FUEL
        const isValidFuelAddress = Address.isChecksumValid(input);

        try {
            // Fetch bako.id name (it could be null)
            const bakoResult = await fuelResolver.resolve(input);

            // If address is not valid and no bako.id is found, return warning
            if (!isValidFuelAddress && !bakoResult) {
                return {
                    status: "warning",
                    message: "Address checksum is not valid and no bako.id name found",
                    input,
                    type: "FUEL"
                };
            }

            // Return success with resolver address, username and thumbnail
            return {
                status: "success",
                resolverAddress: input,
                username: bakoResult?.username,
                thumbnail: bakoResult?.thumbnail,
                input,
                type: "FUEL"
            };
        } catch (error: unknown) {
            // If the address is completely invalid, return error
            return {
                status: "error",
                message: error instanceof Error ? error.message : "Unknown error",
                input,
                type: "FUEL"
            };
        }
    }
}