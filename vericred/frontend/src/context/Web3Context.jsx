import React, { createContext, useContext, useState, useEffect } from "react";
import { ethers } from "ethers";
import contractArtifact from "../contracts/UniversityCredentialSBT.json";

const Web3Context = createContext();

const BASE_SEPOLIA_CHAIN_ID = 84532;
const BASE_SEPOLIA_CHAIN_ID_HEX = "0x14a34";
const BASE_SEPOLIA_RPC = import.meta.env.VITE_BASE_SEPOLIA_RPC || "https://sepolia.base.org";

export const Web3Provider = ({ children }) => {
  const [account, setAccount] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [signer, setSigner] = useState(null);
  const [contract, setContract] = useState(null);
  const [readOnlyContract, setReadOnlyContract] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState(null);

  const contractAddress =
    import.meta.env.VITE_CONTRACT_ADDRESS ||
    contractArtifact.address ||
    "0x5FbDB2315678afecb367f032d93F642f64180aa3";

  // Initialize read-only contract for public verification (works without wallet)
  useEffect(() => {
    try {
      const publicRpc = new ethers.JsonRpcProvider(BASE_SEPOLIA_RPC);
      const readOnly = new ethers.Contract(contractAddress, contractArtifact.abi, publicRpc);
      setReadOnlyContract(readOnly);
    } catch (err) {
      console.warn("Could not initialize read-only RPC provider:", err);
    }
  }, [contractAddress]);

  // Handle MetaMask events
  useEffect(() => {
    if (window.ethereum) {
      window.ethereum.on("accountsChanged", handleAccountsChanged);
      window.ethereum.on("chainChanged", handleChainChanged);

      // Check if already connected
      window.ethereum
        .request({ method: "eth_accounts" })
        .then(handleAccountsChanged)
        .catch(console.error);

      window.ethereum
        .request({ method: "eth_chainId" })
        .then((id) => setChainId(parseInt(id, 16)))
        .catch(console.error);

      return () => {
        window.ethereum.removeListener("accountsChanged", handleAccountsChanged);
        window.ethereum.removeListener("chainChanged", handleChainChanged);
      };
    }
  }, []);

  const handleAccountsChanged = async (accounts) => {
    if (accounts.length > 0) {
      const selectedAccount = accounts[0];
      setAccount(selectedAccount);
      const provider = new ethers.BrowserProvider(window.ethereum);
      const currentSigner = await provider.getSigner();
      setSigner(currentSigner);

      const sbtContract = new ethers.Contract(contractAddress, contractArtifact.abi, currentSigner);
      setContract(sbtContract);
    } else {
      setAccount(null);
      setSigner(null);
      setContract(null);
    }
  };

  const handleChainChanged = (newChainIdHex) => {
    setChainId(parseInt(newChainIdHex, 16));
    window.location.reload();
  };

  const connectWallet = async () => {
    if (!window.ethereum) {
      alert("MetaMask is required to interact with this feature. Please install MetaMask!");
      return;
    }

    setIsConnecting(true);
    setError(null);
    try {
      const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
      await handleAccountsChanged(accounts);

      const netId = await window.ethereum.request({ method: "eth_chainId" });
      setChainId(parseInt(netId, 16));
    } catch (err) {
      console.error("Wallet connection failed:", err);
      setError(err.message);
    } finally {
      setIsConnecting(false);
    }
  };

  const switchNetworkToBaseSepolia = async () => {
    if (!window.ethereum) return;

    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: BASE_SEPOLIA_CHAIN_ID_HEX }],
      });
    } catch (switchError) {
      // If network is not added to user's wallet, add it
      if (switchError.code === 4902) {
        try {
          await window.ethereum.request({
            method: "wallet_addEthereumChain",
            params: [
              {
                chainId: BASE_SEPOLIA_CHAIN_ID_HEX,
                chainName: "Base Sepolia Testnet",
                nativeCurrency: { name: "ETH", symbol: "ETH", decimals: 18 },
                rpcUrls: ["https://sepolia.base.org"],
                blockExplorerUrls: ["https://sepolia.basescan.org"],
              },
            ],
          });
        } catch (addError) {
          console.error("Failed to add Base Sepolia network:", addError);
        }
      }
    }
  };

  const isBaseSepolia = chainId === BASE_SEPOLIA_CHAIN_ID || chainId === 31337;

  return (
    <Web3Context.Provider
      value={{
        account,
        chainId,
        signer,
        contract,
        readOnlyContract,
        contractAddress,
        isConnecting,
        isBaseSepolia,
        error,
        connectWallet,
        switchNetworkToBaseSepolia,
      }}
    >
      {children}
    </Web3Context.Provider>
  );
};

export const useWeb3 = () => useContext(Web3Context);
