import React, { useEffect, useState } from "react";
import {
  Card,
  Table,
  Row,
  Col,
  Statistic,
  Spin,
  message,
  Empty,
  Input,
} from "antd";
import {
  UserOutlined,
  DollarOutlined,
  FileTextOutlined,
} from "@ant-design/icons";
import TableServices from "@/services/common/all-tables/index.service";
import { useNavigate } from "react-router-dom";

const { Search } = Input;

interface ProviderSummaryResponse {
  id: number;
  hcpcsCode: string;
  providerIdentifier: string;
  totalServices: number;
  avgSubmittedCharge: number;
  avgMedicareAllowed: number;
  avgMedicarePayment: number;
  firstName: string;
  lastName: string;
}

const ProviderSummary: React.FC = () => {
  const [providers, setProviders] = useState<ProviderSummaryResponse[]>([]);
  const [filteredProviders, setFilteredProviders] = useState<
    ProviderSummaryResponse[]
  >([]);
  const [selectedOrg, setSelectedOrg] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  /** Load selected organization from localStorage */
  useEffect(() => {
    const orgData = localStorage.getItem("selectedOrganization");
    if (orgData) {
      setSelectedOrg(JSON.parse(orgData));
    } else {
      message.warning("No organization selected. Redirecting...");
      navigate("/organization-selection");
    }
  }, [navigate]);

  /** Fetch Provider Summary */
  const fetchProviderSummary = async (orgId: number) => {
    setLoading(true);
    try {
      const res = await TableServices.GetProviderSummary(orgId);
      const apiData = res?.data?.data || res?.data || [];
      const validData = Array.isArray(apiData) ? apiData : [];
      setProviders(validData);
      setFilteredProviders(validData);
      // message.success(res?.data?.message || "Provider summary loaded successfully");
    } catch (error) {
      console.error("Error fetching provider summary:", error);
      message.error("Failed to fetch provider summary");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedOrg?.id) {
      fetchProviderSummary(selectedOrg.id);
    }
  }, [selectedOrg]);

  /** Table Columns */
  const columns = [
    {
      title: "Provider ID",
      dataIndex: "providerIdentifier",
      key: "providerIdentifier",
      sorter: (a: any, b: any) =>
        a.providerIdentifier.localeCompare(b.providerIdentifier),
    },
    {
      title: "Provider Name",
      key: "name",
      render: (record: ProviderSummaryResponse) =>
        `${record.firstName ?? ""} ${record.lastName ?? ""}`,
    },
    {
      title: "HCPCS Code",
      dataIndex: "hcpcsCode",
      key: "hcpcsCode",
      sorter: (a: any, b: any) => a.hcpcsCode.localeCompare(b.hcpcsCode),
    },
    {
      title: "Total Services",
      dataIndex: "totalServices",
      key: "totalServices",
      align: "center" as const,
      sorter: (a: any, b: any) => a.totalServices - b.totalServices,
    },
    {
      title: "Avg Submitted Charge ($)",
      dataIndex: "avgSubmittedCharge",
      key: "avgSubmittedCharge",
      render: (val: number) => `$${val?.toLocaleString()}`,
      sorter: (a: any, b: any) => a.avgSubmittedCharge - b.avgSubmittedCharge,
    },
    {
      title: "Avg Medicare Allowed ($)",
      dataIndex: "avgMedicareAllowed",
      key: "avgMedicareAllowed",
      render: (val: number) => `$${val?.toLocaleString()}`,
      sorter: (a: any, b: any) => a.avgMedicareAllowed - b.avgMedicareAllowed,
    },
    {
      title: "Avg Medicare Payment ($)",
      dataIndex: "avgMedicarePayment",
      key: "avgMedicarePayment",
      render: (val: number) => `$${val?.toLocaleString()}`,
      sorter: (a: any, b: any) => a.avgMedicarePayment - b.avgMedicarePayment,
    },
  ];

  /** Stats for summary cards */
  const totalProviders = providers.length;
  const totalServices = providers.reduce((sum, p) => sum + (p.totalServices || 0), 0);
  const totalSubmitted = providers.reduce(
    (sum, p) => sum + (p.avgSubmittedCharge || 0),
    0
  );
  const totalMedicarePaid = providers.reduce(
    (sum, p) => sum + (p.avgMedicarePayment || 0),
    0
  );

  /** Universal Search Handler */
  const handleSearch = (value: string) => {
    const searchValue = value.toLowerCase();
    if (!searchValue) {
      setFilteredProviders(providers);
      return;
    }

    const filtered = providers.filter((provider) =>
      Object.values(provider)
        .join(" ")
        .toLowerCase()
        .includes(searchValue)
    );
    setFilteredProviders(filtered);
  };

  return (
    <div style={{ padding: "24px" }}>
      {/* Summary Cards */}
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card className="text-center border border-primary/20">
            <Statistic
              title="Total Providers"
              value={totalProviders}
              prefix={<UserOutlined />}
              valueStyle={{ color: "#1E90FF" }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="text-center border border-success/20">
            <Statistic
              title="Total Services"
              value={totalServices}
              prefix={<FileTextOutlined />}
              valueStyle={{ color: "#32CD32" }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="text-center border border-accent/20">
            <Statistic
              title="Avg Submitted ($)"
              value={totalSubmitted / (totalProviders || 1)}
              precision={2}
              prefix={<DollarOutlined />}
              valueStyle={{ color: "#00CED1" }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="text-center border border-warning/20">
            <Statistic
              title="Avg Medicare Paid ($)"
              value={totalMedicarePaid / (totalProviders || 1)}
              precision={2}
              prefix={<DollarOutlined />}
              valueStyle={{ color: "#FF6347" }}
            />
          </Card>
        </Col>
      </Row>

      {/* Global Search Filter */}
      <Card style={{ marginTop: 20 }}>
        <Row gutter={16}>
          <Col xs={24} sm={12} md={8}>
            <Search
              placeholder="Search across all provider data..."
              allowClear
              onChange={(e) => handleSearch(e.target.value)}
              enterButton
            />
          </Col>
        </Row>
      </Card>

      {/* Provider Table */}
      <Card
        title={
          <>
            Provider Summary —{" "}
            <span style={{ color: "#1890ff" }}>{selectedOrg?.name}</span>
          </>
        }
        style={{ marginTop: 20 }}
      >
        <Spin spinning={loading} tip="Loading provider summary...">
          {filteredProviders.length > 0 ? (
            <Table
              columns={columns}
              dataSource={filteredProviders}
              rowKey={(record) => record.id}
              bordered
              pagination={{
                pageSize: 7,
                showSizeChanger: true,
                showQuickJumper: true,
                showTotal: (total, range) =>
                  `${range[0]}-${range[1]} of ${total} providers`,
              }}
              scroll={{ x: 1000 }}
            />
          ) : (
            !loading && <Empty description="No provider summary data found." />
          )}
        </Spin>
      </Card>
    </div>
  );
};

export default ProviderSummary;
