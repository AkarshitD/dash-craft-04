import React, { useEffect, useState } from "react";
import {
  Card,
  Table,
  Row,
  Col,
  Statistic,
  Spin,
  Empty,
  message,
} from "antd";
import {
  DollarOutlined,
  FallOutlined,
  AlertOutlined,
  ExclamationCircleOutlined,
} from "@ant-design/icons";
import TableServices from "@/services/common/all-tables/index.service";
import { useNavigate } from "react-router-dom";

/** ------------------ TYPES ------------------ **/
interface ApiRevenueLeak {
  hcpcsCode: string;
  averageReimbursement: number;
  industrybenchmark: number;
  revenueLost: number;
}

interface TableRecord extends ApiRevenueLeak {
  key: number;
}

/** ------------------ COMPONENT ------------------ **/
const RevenueLeakageSummary: React.FC = () => {
  const [data, setData] = useState<TableRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedOrg, setSelectedOrg] = useState<any>(null);
  const navigate = useNavigate();

  /** ------------------ LOAD SELECTED ORG ------------------ **/
  useEffect(() => {
    const orgData = localStorage.getItem("selectedOrganization");
    if (orgData) {
      setSelectedOrg(JSON.parse(orgData));
    } else {
      message.warning("No organization selected. Redirecting...");
      navigate("/organization-selection");
    }
  }, [navigate]);

  /** ------------------ FETCH DATA ------------------ **/
  const fetchRevenueLeakageSummary = async (orgId: number) => {
    setLoading(true);
    try {
      const res = await TableServices.GetRevenueLeakageSummary(orgId);
      console.log("Revenue Leakage API Response:", res);

      const apiData =
        res?.data?.data && Array.isArray(res.data.data)
          ? res.data.data
          : Array.isArray(res?.data)
          ? res.data
          : [];

      if (!apiData.length) {
        message.info("No revenue leakage data found.");
      }

      const formatted: TableRecord[] = apiData.map((item, index) => ({
        key: index,
        hcpcsCode: item.hcpcsCode ?? "-",
        averageReimbursement: item.averageReimbursement ?? 0,
        industrybenchmark: item.industrybenchmark ?? 0,
        revenueLost: item.revenueLost ?? 0,
      }));

      setData(formatted);
    } catch (error: any) {
      console.error("Error fetching revenue leakage summary:", error);
      message.error("Failed to fetch revenue leakage summary");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedOrg?.id || selectedOrg?.organizationId || selectedOrg?.orgId) {
      const orgId =
        selectedOrg.id || selectedOrg.organizationId || selectedOrg.orgId;
      fetchRevenueLeakageSummary(orgId);
    }
  }, [selectedOrg]);

  /** ------------------ TABLE COLUMNS ------------------ **/
  const columns = [
    {
      title: "HCPCS Code",
      dataIndex: "hcpcsCode",
      key: "hcpcsCode",
      filters: [...new Set(data.map((item) => item.hcpcsCode))].map((code) => ({
        text: code,
        value: code,
      })),
      onFilter: (value: any, record: TableRecord) =>
        record.hcpcsCode.toLowerCase().includes(value.toLowerCase()),
    },
    {
      title: "Average Reimbursement ($)",
      dataIndex: "averageReimbursement",
      key: "averageReimbursement",
      render: (val: number) => `$${val.toFixed(2)}`,
      sorter: (a: any, b: any) => a.averageReimbursement - b.averageReimbursement,
    },
    {
      title: "Industry Benchmark ($)",
      dataIndex: "industrybenchmark",
      key: "industrybenchmark",
      render: (val: number) => `$${val.toFixed(2)}`,
      sorter: (a: any, b: any) => a.industrybenchmark - b.industrybenchmark,
    },
    {
      title: "Revenue Lost ($)",
      dataIndex: "revenueLost",
      key: "revenueLost",
      render: (val: number) => (
        <span style={{ color: "#d32f2f", fontWeight: 500 }}>
          -${val.toFixed(2)}
        </span>
      ),
      sorter: (a: any, b: any) => a.revenueLost - b.revenueLost,
      filters: [
        { text: "Less than $500", value: "low" },
        { text: "$500 - $1000", value: "medium" },
        { text: "Above $1000", value: "high" },
      ],
      onFilter: (value: any, record: TableRecord) => {
        if (value === "low") return record.revenueLost < 500;
        if (value === "medium")
          return record.revenueLost >= 500 && record.revenueLost <= 1000;
        if (value === "high") return record.revenueLost > 1000;
        return true;
      },
    },
  ];

  /** ------------------ SUMMARY STATS ------------------ **/
  const totalRecords = data.length;
  const totalRevenueLost = data.reduce(
    (sum, item) => sum + (item.revenueLost || 0),
    0
  );
  const avgBenchmark =
    totalRecords > 0
      ? data.reduce((sum, i) => sum + (i.industrybenchmark || 0), 0) /
        totalRecords
      : 0;
  const avgReimbursement =
    totalRecords > 0
      ? data.reduce((sum, i) => sum + (i.averageReimbursement || 0), 0) /
        totalRecords
      : 0;

  /** ------------------ RENDER ------------------ **/
  return (
    <div style={{ padding: "24px" }}>
      {/* Summary Cards */}
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total HCPCS Codes"
              value={totalRecords}
              prefix={<AlertOutlined />}
              valueStyle={{ color: "#1E90FF" }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total Revenue Lost"
              value={totalRevenueLost}
              prefix={<DollarOutlined />}
              valueStyle={{ color: "#D32F2F" }}
              formatter={(val) => `-$${Number(val).toLocaleString()}`}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Avg Benchmark ($)"
              value={avgBenchmark}
              precision={2}
              prefix={<FallOutlined />}
              valueStyle={{ color: "#00CED1" }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Avg Reimbursement ($)"
              value={avgReimbursement}
              precision={2}
              prefix={<ExclamationCircleOutlined />}
              valueStyle={{ color: "#FF6347" }}
            />
          </Card>
        </Col>
      </Row>

      {/* Table */}
      <Card
        title={
          <>
            Revenue Leakage Summary —{" "}
            <span style={{ color: "#1890ff" }}>{selectedOrg?.name}</span>
          </>
        }
        style={{ marginTop: 20 }}
      >
        <Spin spinning={loading} tip="Loading revenue leakage data...">
          {data.length > 0 ? (
            <Table
              columns={columns}
              dataSource={data}
              rowKey={(record) => record.hcpcsCode}
              bordered
              pagination={{
                pageSize: 10,
                showSizeChanger: true,
                showQuickJumper: true,
                showTotal: (total, range) =>
                  `${range[0]}-${range[1]} of ${total} records`,
              }}
              scroll={{ x: 800 }}
            />
          ) : (
            !loading && <Empty description="No revenue leakage data found." />
          )}
        </Spin>
      </Card>
    </div>
  );
};

export default RevenueLeakageSummary;
