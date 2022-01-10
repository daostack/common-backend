import { uploadSellerFiles } from './uploadSellerFiles';
import { createSeller } from './createSeller';
import { withdrawBalance } from './withdrawBalance';
import { transferFunds } from './transferFunds'

export const paymePayOutProvider = {
    uploadSellerFiles,
    createSeller,
    withdrawBalance,
    transferFunds
};
