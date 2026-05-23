import { useState, useCallback, useEffect } from 'react';

// EIP-6963 Provider Discovery
interface EIP6963ProviderDetail {
  info: {
    uuid: string;
    name: string;
    icon: string;
    rdns: string;
  };
  provider: any;
}

export function useMetaMask() {
  const [account, setAccount] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [providers, setProviders] = useState<EIP6963ProviderDetail[]>([]);
  const [isMetaMask, setIsMetaMask] = useState(false);

  // Discover EIP-6963 providers
  useEffect(() => {
    const onAnnouncement = (event: any) => {
      setProviders(prev => {
        if (prev.some(p => p.info.uuid === event.detail.info.uuid)) return prev;
        const newProviders = [...prev, event.detail];
        // Check if any discovered provider is MetaMask
        if (event.detail.info.name.toLowerCase().includes('metamask') || event.detail.info.rdns === 'io.metamask') {
          setIsMetaMask(true);
        }
        return newProviders;
      });
    };
    window.addEventListener("eip6963:announceProvider", onAnnouncement);
    window.dispatchEvent(new Event("eip6963:requestProvider"));
    return () => window.removeEventListener("eip6963:announceProvider", onAnnouncement);
  }, []);

  // Fallback check for window.ethereum if EIP-6963 finds nothing
  useEffect(() => {
    if (providers.length === 0 && window.ethereum) {
      // Small timeout to allow EIP-6963 to win if possible
      const timer = setTimeout(() => {
        if (providers.length === 0 && window.ethereum) {
          const isMM = window.ethereum.isMetaMask || (window.ethereum.providers?.some((p: any) => p.isMetaMask));
          setIsMetaMask(!!isMM);
          
          // If MetaMask is installed, it often identifies itself here
          const info = {
            uuid: 'window-ethereum',
            name: isMM ? 'MetaMask' : 'Web3 Wallet',
            icon: '',
            rdns: 'window.ethereum'
          };
          setProviders([{ info, provider: window.ethereum }]);
        }
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [providers.length]);

  // Auto-clear errors after 8 seconds
  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(null), 8000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  const connectWallet = useCallback(async () => {
    setError(null);
    setIsConnecting(true);

    // Use EIP-6963 provider if available, preference for MetaMask
    const metaMaskProvider = providers.find(p => 
      p.info.name.toLowerCase().includes('metamask') || 
      p.info.rdns === 'io.metamask'
    );

    // More aggressive provider search
    let provider = metaMaskProvider?.provider;
    
    if (!provider && window.ethereum) {
      if (window.ethereum.providers) {
        // Handle multiple providers (e.g. MetaMask + Coinbase)
        provider = window.ethereum.providers.find((p: any) => p.isMetaMask) || window.ethereum.providers[0];
      } else {
        provider = window.ethereum;
      }
    }

    if (provider) {
      try {
        // Ensure provider has request method
        if (typeof provider.request !== 'function') {
          throw new Error('Web3 provider does not support RPC requests.');
        }

        // Try getting accounts first (check for existing session)
        const accounts = await provider.request({ method: 'eth_accounts' });
        if (accounts && accounts.length > 0) {
          setAccount(accounts[0]);
          setIsConnecting(false);
          return;
        }

        // Request connection
        const newAccounts = await provider.request({ method: 'eth_requestAccounts' });
        if (newAccounts && newAccounts.length > 0) {
          setAccount(newAccounts[0]);
        } else {
          throw new Error('No accounts returned from wallet.');
        }
      } catch (err: any) {
        console.error('MetaMask Sync Error Details:', err);
        
        const errMessage = typeof err === 'string' ? err : (err.message || '');
        const errCode = err.code;

        if (errCode === 4001) {
          setError('Neural Link Rejected: User cancelled the connection request.');
        } else if (errCode === -32002) {
          setError('Neural Sync Pending: Please check your MetaMask extension for a pending request.');
        } else if (
          window.self !== window.top || 
          errMessage.toLowerCase().includes('insecure') || 
          errMessage.toLowerCase().includes('sandbox') || 
          errMessage.toLowerCase().includes('failed to connect') ||
          errMessage.toLowerCase().includes('not authorized')
        ) {
          setError('Iframe Connectivity Restricted: MetaMask blocks connections in the sandbox. Please open this app in a new tab using the button in the top right to connect your wallet.');
        } else {
          setError(`MetaMask Error: ${errMessage || 'Unknown protocol error'}. Check if the extension is unlocked.`);
        }
      } finally {
        setIsConnecting(false);
      }
    } else {
      if (window.self !== window.top) {
        setError('Iframe Connectivity Restricted: No Web3 wallet detected in the sandbox. Please open in a new tab to enable wallet features.');
      } else {
        setError('Neural Hub Offline: No Web3 wallet detected. Please install MetaMask to enable Web3 features.');
      }
      setIsConnecting(false);
      // Only open download if not in an iframe or if explicitly requested
      if (window.self === window.top) {
        window.open('https://metamask.io/download/', '_blank');
      }
    }
  }, [providers]);

  const disconnectWallet = useCallback(() => {
    setAccount(null);
    setError(null);
  }, []);

  return { account, error, isConnecting, connectWallet, disconnectWallet, providers, isMetaMask };
}

declare global {
  interface Window {
    ethereum?: any;
  }
}
