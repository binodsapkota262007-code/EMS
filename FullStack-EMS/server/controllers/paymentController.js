import Payslip from "../models/Payslip.js";
import { ESEWA_CONFIG, generateEsewaSignature, verifyEsewaResponse } from "../config/esewa.js";

const CLIENT_URL = process.env.CLIENT_URL || "http://localhost:5173";
const SERVER_URL = process.env.SERVER_URL || "http://localhost:4000";

// Start an eSewa payment for a payslip
// POST /api/payments/esewa/initiate/:payslipId
export const initiateEsewaPayment = async (req, res) => {
  try {
    const payslip = await Payslip.findById(req.params.payslipId);
    if (!payslip) return res.status(404).json({ error: "Payslip not found" });
    if (payslip.paymentStatus === "PAID") {
      return res.status(400).json({ error: "This payslip is already paid" });
    }

    // transaction_uuid must be unique per attempt
    const transactionUuid = `payslip-${payslip._id}-${Date.now()}`;
    const totalAmount = Number(payslip.netSalary).toFixed(2);

    const signature = generateEsewaSignature({
      totalAmount,
      transactionUuid,
      productCode: ESEWA_CONFIG.productCode,
    });

    payslip.transactionUuid = transactionUuid;
    await payslip.save();

    // The frontend auto-submits a form built from these fields to eSewa's checkout page.
    return res.json({
      formUrl: ESEWA_CONFIG.formUrl,
      fields: {
        amount: totalAmount,
        tax_amount: 0,
        total_amount: totalAmount,
        transaction_uuid: transactionUuid,
        product_code: ESEWA_CONFIG.productCode,
        product_service_charge: 0,
        product_delivery_charge: 0,
        success_url: `${SERVER_URL}/api/payments/esewa/success`,
        failure_url: `${SERVER_URL}/api/payments/esewa/failure`,
        signed_field_names: "total_amount,transaction_uuid,product_code",
        signature,
      },
    });
  } catch (error) {
    console.error("Initiate eSewa payment error:", error);
    return res.status(500).json({ error: "Failed to initiate payment" });
  }
};

// eSewa redirects the browser here (GET) after a successful payment,
// with a base64-encoded JSON payload in the `data` query param.
// GET /api/payments/esewa/success
export const handleEsewaSuccess = async (req, res) => {
  try {
    const { data } = req.query;
    if (!data) return res.redirect(`${CLIENT_URL}/payslips?payment=failed`);

    const { isValid, decoded } = verifyEsewaResponse(data);

    if (!isValid || decoded.status !== "COMPLETE") {
      return res.redirect(`${CLIENT_URL}/payslips?payment=failed`);
    }

    const payslip = await Payslip.findOne({ transactionUuid: decoded.transaction_uuid });
    if (!payslip) return res.redirect(`${CLIENT_URL}/payslips?payment=failed`);

    // Defence in depth: never trust the redirect alone, confirm with eSewa's status API too.
    const statusRes = await fetch(
      `${ESEWA_CONFIG.statusUrl}/?product_code=${ESEWA_CONFIG.productCode}&total_amount=${decoded.total_amount}&transaction_uuid=${decoded.transaction_uuid}`,
    );
    const statusData = await statusRes.json();

    if (statusData.status !== "COMPLETE") {
      return res.redirect(`${CLIENT_URL}/payslips?payment=failed`);
    }

    payslip.paymentStatus = "PAID";
    payslip.paymentMethod = "ESEWA";
    payslip.paidAt = new Date();
    await payslip.save();

    return res.redirect(`${CLIENT_URL}/payslips?payment=success`);
  } catch (error) {
    console.error("eSewa success handler error:", error);
    return res.redirect(`${CLIENT_URL}/payslips?payment=failed`);
  }
};

// eSewa redirects here on a cancelled/failed payment.
// GET /api/payments/esewa/failure
export const handleEsewaFailure = (req, res) => {
  return res.redirect(`${CLIENT_URL}/payslips?payment=failed`);
};
