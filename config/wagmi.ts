import { http, fallback, createConfig, injected } from "wagmi";
import { arcTestnetChain } from "./chains";

export const wagmiConfig = createConfig({
  chains: [arcTestnetChain],
  multiInjectedProviderDiscovery: true,
  connectors: [
    injected({
      shimDisconnect: true,
    }),
  ],
  transports: {
    [arcTestnetChain.id]: fallback([
      http("https://rpc.testnet.arc.io", { retryCount: 2 }),
      http("https://5042002.rpc.thirdweb.com", { retryCount: 2 }),
      http("https://rpc.solidrpc.io/public/evm/5042002", { retryCount: 2 }),
    ]),
  },
  ssr: true,
});

declare module "wagmi" {
  interface Register {
    config: typeof wagmiConfig;
  }
}
