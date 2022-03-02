import { uploadSellerFiles } from './uploadSellerFiles';
import { createSeller } from './createSeller';
import { withdrawBalance } from './withdrawBalance';
import { transferFunds } from './transferFunds'
import { getSellers } from './getSellers'

export const paymePayOutProvider = {
    uploadSellerFiles,
    createSeller,
    withdrawBalance,
    getSellers,
    transferFunds
};
