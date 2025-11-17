import { ALLTABLES } from "@/api-endpoints/common";
import APIrequest from "@/services/axios";
import { clearStorage } from "@/utils/common";
import { message } from "antd";

const TableServices = {
      GetPayer: async (organisationId: number) => {
            try {
                  const payload = {
                        ...ALLTABLES.GET_PAYERS(organisationId),
                  };
                  const res = await APIrequest(payload);
                  return res;
            } catch (error: any) {
                  // 🧠 Handle session expiry
                  if (error?.response?.status === 401) {
                        message.error("Session expired. Please log in again.");
                        clearStorage();
                        window.location.href = "/login";
                  } else {
                        console.error("Error fetching payers:", error);
                        message.error("Failed to fetch payers");
                  }
                  throw error;
            }
      },

      GetRecord: async (organisationId: number) => {
            try {
                  const payload = {
                        ...ALLTABLES.GET_RECORDS(organisationId),
                  };
                  const res = await APIrequest(payload);
                  return res;
            } catch (error: any) {

                  if (error?.response?.status === 401) {
                        message.error("Session expired. Please log in again.");
                        clearStorage();
                        window.location.href = "/login";
                  } else {
                        console.error("Error fetching payers:", error);
                        message.error("Failed to fetch payers");
                  }
                  throw error;
            }
      },

      GetProviderSummary: async (organisationId: number) => {
            try {
                  const payload = {
                        ...ALLTABLES.GET_PROVIDER_SUMMARY(organisationId),
                  };
                  const res = await APIrequest(payload);
                  return res;
            } catch (error: any) {

                  if (error?.response?.status === 401) {
                        message.error("Session expired. Please log in again.");
                        clearStorage();
                        window.location.href = "/login";
                  } else {
                        console.error("Error fetching payers:", error);
                        message.error("Failed to fetch payers");
                  }
                  throw error;
            }
      },
      GetReimbursementSummary: async (organisationId: number) => {
            try {
                  const payload = {
                        ...ALLTABLES.GET_REIMBURSEMENT_SUMMARY(organisationId),
                  };
                  const res = await APIrequest(payload);
                  return res;
            } catch (error: any) {

                  if (error?.response?.status === 401) {
                        message.error("Session expired. Please log in again.");
                        clearStorage();
                        window.location.href = "/login";
                  } else {
                        console.error("Error fetching payers:", error);
                        message.error("Failed to fetch payers");
                  }
                  throw error;
            }
      },
      GetRevenueLeakageSummary: async (organisationId: number) => {
            try {
                  const payload = {
                        ...ALLTABLES.GET_REVENUE_SUMMARY(organisationId),
                  };
                  const res = await APIrequest(payload);
                  return res;
            } catch (error: any) {

                  if (error?.response?.status === 401) {
                        message.error("Session expired. Please log in again.");
                        clearStorage();
                        window.location.href = "/login";
                  } else {
                        console.error("Error fetching payers:", error);
                        message.error("Failed to fetch payers");
                  }
                  throw error;
            }
      },
};

export default TableServices;
