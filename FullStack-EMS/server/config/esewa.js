import crypto from "crypto";

const isProd = process.env.ESEWA_ENV === "production";

export const ESEWA_CONFIG = {
  productCode: process.env.ESEWA_PRODUCT_CODE || "EPAYTEST",
  secretKey: process.env.ESEWA_SECRET_KEY || "8gBm/:&EnhH.1/q",

  formUrl: isProd
    ? "https://epay.esewa.com.np/api/epay/main/v2/form"
    : "https://rc-epay.esewa.com.np/api/epay/main/v2/form",

  statusUrl: isProd
    ? "https://epay.esewa.com.np/api/epay/transaction/status"
    : "https://rc.esewa.com.np/api/epay/transaction/status",
};

// Generate HMAC SHA256 signature (Base64)
export const generateEsewaSignature = ({
  totalAmount,
  transactionUuid,
  productCode = ESEWA_CONFIG.productCode,
}) => {
  const message = `total_amount=${totalAmount},transaction_uuid=${transactionUuid},product_code=${productCode}`;

  return crypto
    .createHmac("sha256", ESEWA_CONFIG.secretKey)
    .update(message)
    .digest("base64");
};

// Verify response received from eSewa
export const verifyEsewaResponse = (encodedData) => {
  try {
    const decoded = JSON.parse(
      Buffer.from(encodedData, "base64").toString("utf8")
    );

    const expectedSignature = generateEsewaSignature({
      totalAmount: decoded.total_amount,
      transactionUuid: decoded.transaction_uuid,
      productCode: decoded.product_code,
    });

    const isValid = expectedSignature === decoded.signature;

    return {
      isValid,
      decoded,
    };
  } catch (err) {
    return {
      isValid: false,
      decoded: null,
      error: err.message,
    };
  }
};