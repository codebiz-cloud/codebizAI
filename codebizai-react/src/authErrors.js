// Turns Firebase auth error codes into short, human messages.
const MESSAGES = {
  "auth/invalid-credential": "Email or password is wrong. Please try again.",
  "auth/wrong-password": "Email or password is wrong. Please try again.",
  "auth/user-not-found": "No account with this email. Create one instead.",
  "auth/email-already-in-use": "This email already has an account. Please log in.",
  "auth/invalid-email": "Please enter a valid email address.",
  "auth/weak-password": "Password must be at least 6 characters.",
  "auth/too-many-requests": "Too many tries. Please wait a minute and try again.",
  "auth/network-request-failed": "No internet connection. Please check and try again.",
};

export function friendlyAuthError(error) {
  return MESSAGES[error?.code] || "Something went wrong. Please try again.";
}
