"use client";

import { useRoastStore } from '../store/use-roast-store';
import { useState, useEffect } from "react";
import { useAccount } from "wagmi";
import { Wallet, ConnectWallet, WalletDropdown, WalletDropdownDisconnect } from "@coinbase/onchainkit/wallet";
import { Address, Avatar, Name, Identity } from "@coinbase/onchainkit/identity";
import { fetchRoastStream } from "../lib/roast-client";
import { BootSequence } from "./BootSequence";

const LOADING_STATES = [
  "INITIALIZING_ROAST...",
  "CHECKING_WALLET_LIQUIDITY...",
  "ANALYZING_BLOCKCHAIN_LIES...",
  "FIRING_UP_ROTISSERIE...",
  "MARINATING_DEGEN_DATA...",
  "ROASTING_ON_HIGH_HEAT..."
];

export default function RoastPage() {
  const { 
    addRoastToHistory, 
    lastRoastTime, 
    setLastRoastTime 
  } = useRoastStore();

  const [isMounted, setIsMounted] = useState(false);
  const [hasBooted, setHasBooted] = useState(false);
  const [address, setAddress] = useState("");
  const [displayedRoast, setDisplayedRoast] = useState("");
  const [isRoasting, setIsRoasting] = useState(false);
  const [loadingTextIndex, setLoadingTextIndex] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [isTypewriting, setIsTypewriting] = useState(false);

  const { address: connectedAddress, isConnecting } = useAccount();

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Cycle loading text messages while roasting
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRoasting) {
      interval = setInterval(() => {
        setLoadingTextIndex((prev) => (prev + 1) % LOADING_STATES.length);
      }, 800);
    }
    return () => clearInterval(interval);
  }, [isRoasting]);

  // Handle Cooldown Logic
  useEffect(() => {
    const checkLock = () => {
      const now = Date.now();
      const diff = now - lastRoastTime;
      const cooldownPeriod = 15000; 

      if (diff < cooldownPeriod) {
        setIsLocked(true);
        const timer = setTimeout(() => setIsLocked(false), cooldownPeriod - diff);
        return () => clearTimeout(timer);
      } else {
        setIsLocked(false);
      }
    };
    if (isMounted) checkLock();
  }, [lastRoastTime, isMounted]);

  useEffect(() => {
    if (connectedAddress && !address) {
      setAddress(connectedAddress);
    }
  }, [connectedAddress]);

  const handleStartRoast = async () => {
    if (!address || isRoasting || isLocked || isTypewriting) return;
    
    setIsRoasting(true);
    setLoadingTextIndex(0);
    setDisplayedRoast("");
    
    // Artificial delay so the user sees the mechanical loading sequence
    const minWait = new Promise((resolve) => setTimeout(resolve, 3000));
    let fullText = "";

    try {
      const roastPromise = new Promise((resolve, reject) => {
        fetchRoastStream(
          address, 
          "", 
          (chunk: string) => { fullText += chunk; },
          () => resolve(true),
          (err: any) => reject(err)
        );
      });

      await Promise.all([minWait, roastPromise]);
      
      setIsRoasting(false);
      setIsTypewriting(true);
      
      // Typewriter sequence
      let currentPos = 0;
      const typeSpeed = 25; // Terminal-style pacing
      
      const typeNextChar = () => {
        if (currentPos < fullText.length) {
          setDisplayedRoast(fullText.substring(0, currentPos + 1));
          currentPos++;
          setTimeout(typeNextChar, typeSpeed);
        } else {
          setIsTypewriting(false);
          setLastRoastTime(Date.now());
          addRoastToHistory({ address, text: fullText, timestamp: Date.now() });
        }
      };
      
      typeNextChar();

    } catch (err) {
      console.error("Stream Error:", err);
      setDisplayedRoast("[SYSTEM_ERROR: CONNECTION_REJECTED]");
      setIsRoasting(false);
      setLastRoastTime(Date.now());
    }
  };

  if (!isMounted) return null;

  if (!hasBooted) {
    return <BootSequence onComplete={() => setHasBooted(true)} />;
  }

  const isButtonDisabled = isRoasting || isConnecting || isLocked || isTypewriting || !address;

  return (
    <main
      style={{
        backgroundColor: '#000',
        color: '#22c55e',
        minHeight: '100dvh',
        fontFamily: 'monospace',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}
    >
      {/* Wallet - Top Right */}
      <div style={{ position: 'absolute', top: '20px', right: '20px' }}>
        <Wallet>
          <ConnectWallet className="bg-black border border-[#22c55e] text-[#22c55e]" />
          <WalletDropdown>
            <Identity hasCopyAddressOnClick><Avatar /><Name /><Address /></Identity>
            <WalletDropdownDisconnect />
          </WalletDropdown>
        </Wallet>
      </div>

      {/* Terminal Monolith */}
      <div style={{ width: '100%', maxWidth: '600px', margin: '0px auto', padding: '0 20px' }}>
        <h1 style={{ textAlign: 'center', letterSpacing: '0.3em', marginBottom: '30px' }}>
          {">>"} WALLET_ROAST
        </h1>
        
        <input
          disabled={isRoasting || isLocked || isTypewriting}
          style={{ 
            width: '100%', 
            background: '#000', 
            border: '2px solid #22c55e', 
            padding: '15px', 
            color: '#22c55e', 
            marginBottom: '20px', 
            boxSizing: 'border-box', 
            textAlign: 'center' 
          }}
          placeholder="PASTE_0x_ADDRESS"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
        />
        
        <button 
          disabled={isButtonDisabled}
          onClick={handleStartRoast} 
          style={{ 
            width: '100%', 
            background: isButtonDisabled ? '#0a220a' : '#22c55e', 
            color: isButtonDisabled ? '#22c55e' : '#000', 
            padding: '15px', 
            border: isButtonDisabled ? '1px solid #22c55e' : 'none',
            fontWeight: 'bold',
            letterSpacing: '0.1em',
            cursor: isButtonDisabled ? 'not-allowed' : 'pointer'
          }}
        >
          {isRoasting 
            ? LOADING_STATES[loadingTextIndex] 
            : isLocked 
              ? "SYSTEM_COOLDOWN" 
              : isTypewriting 
                ? "OUTPUTTING_DATA..." 
                : "EXECUTE_ROAST"
          }
        </button>

        {/* Output Box with Paced Typing & Cursor */}
        {displayedRoast && (
          <div style={{ 
            marginTop: '20px', 
            padding: '20px', 
            border: '1px solid #22c55e', 
            whiteSpace: 'pre-wrap', 
            fontSize: '13px', 
            minHeight: '100px',
            lineHeight: '1.6',
            position: 'relative'
          }}>
            {displayedRoast}
            <span style={{
              display: 'inline-block',
              width: '8px',
              height: '15px',
              backgroundColor: '#22c55e',
              marginLeft: '5px',
              verticalAlign: 'middle',
              animation: 'pulse 1s infinite'
            }} />
          </div>
        )}
      </div>

      {/* CSS Animation for the Cursor */}
      <style jsx global>{`
        @keyframes pulse {
          0% { opacity: 1; }
          50% { opacity: 0; }
          100% { opacity: 1; }
        }
      `}</style>
    </main>
  );
}