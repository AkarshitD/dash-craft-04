import { defineAPIConfig } from "@/utils/common";

const ALLTABLES = defineAPIConfig({

      GET_PAYERS: (organisationId: number) => ({
            url: `api/Table/Payers?OrganisationID=${organisationId}`,
            method: "GET",
      }),

      GET_RECORDS: (organisationId: number) => ({
            url: `api/Table/Records?OrganisationID=${organisationId}`,
            method: "GET",
      }),

      GET_PROVIDER_SUMMARY: (organisationId: number) => ({
            url: `api/Table/ProviderSummary?OrganisationID=${organisationId}`,
            method: "GET",
      }),
      GET_REIMBURSEMENT_SUMMARY: (organisationId: number) => ({
            url: `/api/Table/ReimbursementSummary?OrganisationID=${organisationId}`,
            method: "GET",
      }),
      GET_REVENUE_SUMMARY: (organisationId: number) => ({
            url: `/api/Table/RevenueLeakage?OrganisationID=${organisationId}`,
            method: "GET",
      }),

});
export default ALLTABLES;
