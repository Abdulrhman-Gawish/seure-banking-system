/**
 * Generates a random 12-digit account number.
 * In a real system, this would follow a specific routing format (BIN/IIN).
 */
export function generateAccountNumber() {
  const prefix = "8800"; // Example bank prefix
  const randomPart = Math.floor(Math.random() * 100000000).toString().padStart(8, '0');
  return prefix + randomPart;
}
