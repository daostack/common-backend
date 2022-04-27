import * as yup from 'yup';


export const bankAccountDetailsUpdateValidationSchema = yup.object({
    /**
    * Id Number of the bank account holder.
    */
    idNumber: yup.number(),

    /**
    * Bank name.
    */
    bankName: yup.string(),

    /**
    * Bank code.
    */
    bankCode: yup.number(),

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

    /**
    * Id Number of the bank account holder.
    */
    socialId: yup.number(),

    socialIdIssueDate: yup.string(),

});
