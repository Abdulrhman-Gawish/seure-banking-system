export const MSG = Object.freeze({
  REGISTER_SUCCESS: "Account registered successfully",
  LOGIN_SUCCESS: "Logged in successfully",
  LOGOUT_SUCCESS: "Logged out successfully",
  TOKEN_REFRESHED: "Access token refreshed",
  PASSWORD_CHANGED: "Password changed successfully",

  PROFILE_FETCHED: "Profile fetched successfully",

  INVALID_CREDENTIALS: "Invalid email or password",
  EMAIL_TAKEN: "An account with this email already exists",
  USER_NOT_FOUND: "User not found",
  ACCOUNT_NOT_FOUND: "Account not found",
  UNAUTHORIZED: "Authentication required",
  FORBIDDEN: "You do not have permission to perform this action",
  INVALID_TOKEN: "Invalid or expired token",
  REFRESH_TOKEN_MISSING: "Refresh token is required",
  OLD_PASSWORD_WRONG: "Current password is incorrect",
  VALIDATION_ERROR: "Validation failed",
  INTERNAL_ERROR: "An unexpected error occurred",
  
  // Transaction Messages
  TRANSFER_SUCCESS: "Transfer completed successfully",
  DEPOSIT_SUCCESS: "Deposit completed successfully",
  WITHDRAW_SUCCESS: "Withdrawal completed successfully",
  INSUFFICIENT_BALANCE: "Insufficient balance",
  ACCOUNT_LOCKED: "Account is locked",
  TRANSFER_FAILED: "Transfer failed",
  DEPOSIT_FAILED: "Deposit failed",
  WITHDRAW_FAILED: "Withdrawal failed",
});