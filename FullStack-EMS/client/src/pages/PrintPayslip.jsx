import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import Loading from "../components/Loading";
import { format } from "date-fns";
import api from "../api/axios";
import { PrinterIcon, ArrowLeftIcon } from "lucide-react";

const PrintPayslip = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [payslip, setPayslip] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPayslip = async () => {
      try {
        const res = await api.get(`/payslips/${id}`);
        setPayslip(res.data?.data || res.data);
      } catch (err) {
        console.log("Error loading payslip:", err);
        setPayslip(null);
      } finally {
        setLoading(false);
      }
    };

    fetchPayslip();
  }, [id]);

  if (loading) return <Loading />;

  if (!payslip) {
    return (
      <div className="text-center py-12 text-slate-400 animate-fade-in">
        <p>Payslip not found or session expired</p>

        <button
          onClick={() => navigate("/payslips")}
          className="mt-4 text-indigo-600 hover:underline transition-all duration-200 hover:scale-105"
        >
          Go back to Payslips
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-8 bg-white animate-fade-in space-y-6">

      {/* BACK BUTTON */}
      <button
        onClick={() => navigate("/payslips")}
        className="
          group
          inline-flex items-center gap-2
          text-slate-500 hover:text-indigo-600
          text-sm
          transition-all duration-300
          hover:-translate-x-1
          animate-[fadeInLeft_0.5s_ease-out]
        "
      >
        <ArrowLeftIcon className="w-4 h-4 transition-transform duration-300 group-hover:-translate-x-1" />
        Back to Payslips
      </button>

      {/* HEADER */}
      <div className="text-center border-b border-slate-200 pb-6 mb-6 animate-[fadeInDown_0.6s_ease-out]">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
          PAYSLIP
        </h1>

        <p className="text-slate-500 text-sm mt-1">
          {format(new Date(payslip.year, payslip.month - 1), "MMMM yyyy")}
        </p>
      </div>

      {/* EMPLOYEE DETAILS */}
      <div className="grid grid-cols-2 gap-6 mb-6 animate-[fadeInUp_0.7s_ease-out]">
        <div className="transition-all duration-300 hover:translate-x-1">
          <p className="text-xs text-slate-400 uppercase mb-1">Employee Name</p>
          <p className="font-semibold text-slate-900">
            {payslip.employee?.firstName} {payslip.employee?.lastName}
          </p>
        </div>

        <div className="transition-all duration-300 hover:translate-x-1">
          <p className="text-xs text-slate-400 uppercase mb-1">Position</p>
          <p className="font-semibold text-slate-900">
            {payslip.employee?.position}
          </p>
        </div>

        <div className="transition-all duration-300 hover:translate-x-1">
          <p className="text-xs text-slate-400 uppercase mb-1">Email</p>
          <p className="font-semibold text-slate-900">
            {payslip.employee?.email}
          </p>
        </div>

        <div className="transition-all duration-300 hover:translate-x-1">
          <p className="text-xs text-slate-400 uppercase mb-1">Period</p>
          <p className="font-semibold text-slate-900">
            {format(new Date(payslip.year, payslip.month - 1), "MMMM yyyy")}
          </p>
        </div>
      </div>

      {/* SALARY TABLE */}
      <div className="rounded-xl border border-slate-200 overflow-hidden mb-6 transition-all duration-300 hover:shadow-lg hover:shadow-indigo-100 animate-[fadeInUp_0.8s_ease-out]">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-slate-50">
              <th className="text-left py-3 px-4 text-xs text-slate-500">
                Description
              </th>
              <th className="text-right py-3 px-4 text-xs text-slate-500">
                Amount
              </th>
            </tr>
          </thead>

          <tbody>
            {[
              ["Basic Salary", payslip.basicSalary],
              ["Allowances", `+${payslip.allowances}`],
              ["Deductions", `-${payslip.deductions}`],
            ].map(([label, value], i) => (
              <tr
                key={i}
                className="border-t transition-all duration-200 hover:bg-slate-50"
              >
                <td className="py-3 px-4">{label}</td>
                <td className="text-right py-3 px-4 font-medium">
                  NPR {Number(value).toLocaleString()}
                </td>
              </tr>
            ))}

            <tr className="border-t-2 bg-slate-50">
              <td className="py-4 px-4 font-bold">Net Salary</td>
              <td className="text-right py-4 px-4 font-bold text-lg">
                NPR {payslip.netSalary?.toLocaleString()}
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* PRINT BUTTON */}
      <div className="text-center animate-[fadeInUp_0.9s_ease-out]">
        <button
          onClick={() => window.print()}
          className="
            btn-primary
            inline-flex items-center gap-2
            transition-all duration-300
            hover:scale-105
            active:scale-95
            print:hidden
          "
        >
          <PrinterIcon className="w-5 h-5" />
          Print Payslip
        </button>
      </div>
    </div>
  );
};

export default PrintPayslip;