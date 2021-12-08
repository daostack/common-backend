export enum ERROR_CODES {
    NotFound = 'NotFound',
  
    GenericError = 'GenericError',
    UncaughtError = 'UncaughtError',
    ValidationError = 'ValidationError',
    ArgumentError = 'ArgumentError',
    ArgumentNullError = 'ArgumentNullError',
    AuthenticationError = 'AuthenticationError',
  
    CvvVerificationFail = 'CvvVerificationFail',
  
    // ---- External providers errors
    CirclePayError = 'External.CirclePayError',
    PayMeError = 'External.PayMeError',
}
