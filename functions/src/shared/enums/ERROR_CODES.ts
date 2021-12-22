export enum ERROR_CODES {
    NotFound = 'NotFound',
  
    GenericError = 'GenericError',
    UncaughtError = 'UncaughtError',
    ValidationError = 'ValidationError',
    ArgumentError = 'ArgumentError',
    ArgumentNullError = 'ArgumentNullError',
    AuthenticationError = 'AuthenticationError',
    AlreadyExists = 'AlreadyExists',
    
    CvvVerificationFail = 'CvvVerificationFail',
  
    // ---- External providers errors
    PayMeError = 'External.PayMeError',
}
