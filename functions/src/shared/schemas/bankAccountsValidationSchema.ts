import * as yup from 'yup';


export const bankAccountDetailsValidationSchema = yup.object({
    /**
    * Id Number of the bank account holder.
    */
    idNumber: yup.number().required(),

    /**
     * Bank name.
    */

    bankName: yup.string().required(),

    /**
     * Branch number.
    */
    branchNumber: yup.number().required(),

    /**
     * Account number.
    */
    accountNumber: yup.number().required(),

    /**
     * Account holder full name.
    */
    accountHolderFullName: yup.string().required(),
});
