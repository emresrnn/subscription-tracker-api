import { createRequire } from "module";
import dns from "dns/promises";

const require = createRequire(import.meta.url);
const disposableDomains = require("disposable-email-domains");

const isDisposableEmail = async (email) => {
  if (!email || !email.includes("@")) {
    const error = new Error("Please provide a valid email address.");
    error.statusCode = 400;
    throw error;
  }

  const domain = email.split("@")[1].toLowerCase();
  if (disposableDomains.includes(domain)) {
    const error = new Error("Disposable emails are not allowed.");
    error.statusCode = 400;
    throw error;
  }

  try {
    const mxRecords = await dns.resolveMx(domain);
    if(!mxRecords || mxRecords.length ===0) {
      const error = new Error("Email domain has no vaild mail server.");
      error.statusCode = 400;
      throw error;
    }
  } catch {
    const error = new Error("Invalid email domain or mail server does not exist.");
    error.statusCode = 400;
    throw error;
  }
}
 
export default isDisposableEmail; 