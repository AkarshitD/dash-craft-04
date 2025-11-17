import React, { useEffect, useState } from "react";
import {
  Card,
  Table,
  Row,
  Col,
  Statistic,
  Tag,
  message,
  Spin,
  Empty,
} from "antd";
import {
  DollarOutlined,
  ClockCircleOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
  FileTextOutlined,
} from "@ant-design/icons";
import TableServices from "@/services/common/all-tables/index.service";
import { useNavigate } from "react-router-dom";

/** ------------------ TYPES ------------------ **/
interface ApiReimbursement {
  hcpcsCode: string;
  industryBenchmark: number;
  medicareFeeSchedule: number;
  collectable: number;
  status: number; // 0=Good, 1=Bad, 2=Average
}

interface TableRecord {
  key: number;
  hcpcsCode: string;
  industryBenchmark: number;
  medicareFeeSchedule: number;
  collectable: number;
  status: number;
  statusLabel: string;
}

/** ------------------ COMPONENT ------------------ **/
const ReimbursementSummary: React.FC = () => {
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
  const fetchReimbursementSummary = async (orgId: number) => {
    setLoading(true);
    try {
      const res = await TableServices.GetReimbursementSummary(orgId);
      console.log("API Response:", res);

      // 🧩 Support different response shapes
      const apiData: ApiReimbursement[] =
        res?.data?.data && Array.isArray(res.data.data)
          ? res.data.data
          : Array.isArray(res?.data)
          ? res.data
          : [];

      if (!apiData.length) {
        message.info("No reimbursement data returned from API.");
      }

      // Format table records
      const formatted: TableRecord[] = apiData.map((item, index) => {
        let statusLabel = "-";
        switch (item.status) {
          case 0:
            statusLabel = "Good";
            break;
          case 1:
            statusLabel = "Bad";
            break;
          case 2:
            statusLabel = "Average";
            break;
          default:
            statusLabel = "-";
        }

        return {
          key: index,
          hcpcsCode: item.hcpcsCode ?? "-",
          industryBenchmark: item.industryBenchmark ?? 0,
          medicareFeeSchedule: item.medicareFeeSchedule ?? 0,
          collectable: item.collectable ?? 0,
          status: item.status ?? -1,
          statusLabel,
        };
      });

      console.log("Formatted Data:", formatted);
      setData(formatted);
    } catch (error: any) {
      console.error("Error fetching reimbursement summary:", error);
      message.error("Failed to fetch reimbursement summary");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedOrg?.id || selectedOrg?.organizationId || selectedOrg?.orgId) {
      const orgId =
        selectedOrg.id || selectedOrg.organizationId || selectedOrg.orgId;
      fetchReimbursementSummary(orgId);
    }
  }, [selectedOrg]);

  /** ------------------ TABLE COLUMNS ------------------ **/
  const columns = [
    {
      title: "HCPCS Code",
      dataIndex: "hcpcsCode",
      key: "hcpcsCode",
    },
    {
      title: "Industry Benchmark ($)",
      dataIndex: "industryBenchmark",
      key: "industryBenchmark",
      render: (val: number) => `$${val.toFixed(2)}`,
      sorter: (a: any, b: any) => a.industryBenchmark - b.industryBenchmark,
    },
    {
      title: "Medicare Fee Schedule ($)",
      dataIndex: "medicareFeeSchedule",
      key: "medicareFeeSchedule",
      render: (val: number) => `$${val.toFixed(2)}`,
      sorter: (a: any, b: any) => a.medicareFeeSchedule - b.medicareFeeSchedule,
    },
    {
      title: "Collectable ($)",
      dataIndex: "collectable",
      key: "collectable",
      render: (val: number) => `$${val.toFixed(2)}`,
      sorter: (a: any, b: any) => a.collectable - b.collectable,
    },
    {
      title: "Status",
      dataIndex: "statusLabel",
      key: "statusLabel",
      render: (status: string) => {
        const colorMap: Record<string, string> = {
          Good: "success",
          Average: "warning",
          Bad: "error",
          "-": "default",
        };
        return <Tag color={colorMap[status]}>{status}</Tag>;
      },
      filters: [
        { text: "Good", value: "Good" },
        { text: "Average", value: "Average" },
        { text: "Bad", value: "Bad" },
      ],
      onFilter: (value: any, record: TableRecord) =>
        record.statusLabel === value,
    },
  ];

  /** ------------------ SUMMARY STATS ------------------ **/
  const totalClaims = data.length;
  const totalReimbursed = data
    .filter((i) => i.status === 0)
    .reduce((acc, cur) => acc + (cur.collectable || 0), 0);
  const reimbursementRate =
    totalClaims > 0
      ? ((data.filter((i) => i.status === 0).length / totalClaims) * 100).toFixed(1)
      : "0";

  /** ------------------ RENDER ------------------ **/
  return (
    <div style={{ padding: "24px" }}>
      {/* Summary Cards */}
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total Claims"
              value={totalClaims}
              prefix={<FileTextOutlined />}
              valueStyle={{ color: "#1E90FF" }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Total Reimbursed"
              value={totalReimbursed}
              prefix={<CheckCircleOutlined />}
              valueStyle={{ color: "#32CD32" }}
              formatter={(val) => `$${Number(val).toLocaleString()}`}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Avg Processing Time"
              value={16.8}
              suffix="days"
              prefix={<ClockCircleOutlined />}
              valueStyle={{ color: "#00CED1" }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Reimbursement Rate"
              value={reimbursementRate}
              suffix="%"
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
            Reimbursement Summary —{" "}
            <span style={{ color: "#1890ff" }}>{selectedOrg?.name}</span>
          </>
        }
        style={{ marginTop: 20 }}
      >
        <Spin spinning={loading} tip="Loading reimbursement summary...">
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
            !loading && <Empty description="No reimbursement data found." />
          )}
        </Spin>
      </Card>
    </div>
  );
};

export default ReimbursementSummary;
