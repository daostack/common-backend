import * as yup from 'yup';


export const bankAccountDetailsUpdateValidationSchema = yup.object({
    /**
    * Id Number of the bank account holder.
    */
    idNummber: yup.number(),

    /**
     * Bank name.
    */

    bankName: yup.string(),

    /**
     * Branch number.
    */
    branchNumber: yup.number(),

    /**
     * Account number.
    */
    accountNumber: yup.number(),

    /**
     * Account holder full name.
    */
    accountHolderFullName: yup.string(),
});
