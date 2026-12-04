/**
 * store/escrow-modal-store.ts
 * Global Zustand store for the Escrow Modal.
 * Allows the "Fund Escrow" button in the sidebar to open the modal
 * from anywhere in the Deal Room without prop drilling.
 */
import { create } from "zustand";

export interface EscrowConfig {
  connectionId: string;
  creatorAccountId: string; // Razorpay linked account ID e.g. acc_XXXX
  totalAmountInr: number;   // e.g. 25000.00
  campaignDescription: string;
}

interface EscrowModalState {
  isOpen: boolean;
  config: EscrowConfig | null;
  open: (config: EscrowConfig) => void;
  close: () => void;
}

export const useEscrowModal = create<EscrowModalState>((set) => ({
  isOpen: false,
  config: null,
  open: (config) => set({ isOpen: true, config }),
  close: () => set({ isOpen: false, config: null }),
}));
