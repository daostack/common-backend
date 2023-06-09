export enum ERROR_CODES {
    NotFound = 'NotFound',
  
    GenericError = 'GenericError',
    UncaughtError = 'UncaughtError',
    ValidationError = 'ValidationError',
    ArgumentError = 'ArgumentError',
    ArgumentDuplicatedError = 'ArgumentDuplicatedError',
    ArgumentNullError = 'ArgumentNullError',
    AuthenticationError = 'AuthenticationError',
    AlreadyExists = 'AlreadyExists',
    PaymentError = 'PaymentError',
    
    CvvVerificationFail = 'CvvVerificationFail',
  
    // ---- External providers errors
    PayMeError = 'External.PayMeError',
    PayMeErrorSellerRejected = 'External.PayMeError.SellerRejected',
    PayMeInvalidBankDetails = 'External.PayMeError.InvalidBankDetails',
    PayMeCannotUploadDocs = 'External.PayMeError.CannotUploadDocs'
}
