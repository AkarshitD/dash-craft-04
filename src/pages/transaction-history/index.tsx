import { useEffect, useState, useMemo } from "react";
import {
  Card,
  Table,
  Row,
  Col,
  Statistic,
  Tag,
  Button,
  message,
  Empty,
  Select,
  Input,
  Space,
} from "antd";
import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  ExclamationCircleOutlined,
  ReloadOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import FileUploadServices from "@/services/common/file-upload/index.service";

const { Option } = Select;

type FileHistoryItem = {
  jobId: string;
  fileName: string;
  fileType: string;
  organizationName: string;
  uploaderName: string;
  status: string;
  createdAt: string;
  completedAt?: string;
  errorMessage?: string;
};

const TransactionHistory = () => {
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<FileHistoryItem[]>([]);
  const [filteredData, setFilteredData] = useState<FileHistoryItem[]>([]);
  const [authorized, setAuthorized] = useState(true);

  // Filters
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [orgFilter, setOrgFilter] = useState<string | null>(null);
  const [fileTypeFilter, setFileTypeFilter] = useState<string | null>(null);
  const [uploaderFilter, setUploaderFilter] = useState<string | null>(null);
  const [searchText, setSearchText] = useState("");

  /** Fetch file upload history */
  const fetchHistory = async () => {
    setLoading(true);
    try {
      const res = await FileUploadServices.FileHistory();
      const responseData = res?.data?.data || res?.data || [];
      const data = Array.isArray(responseData) ? responseData : [];

      setHistory(data);
      setFilteredData(data);
      
    } catch (error) {
      console.error(error);
      message.error("Failed to load file upload history");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  /** Apply filters */
  useEffect(() => {
    let data = [...history];

    if (statusFilter) {
      data = data.filter((item) => item.status === statusFilter);
    }

    if (orgFilter) {
      data = data.filter((item) => item.organizationName === orgFilter);
    }

    if (fileTypeFilter) {
      data = data.filter((item) => item.fileType === fileTypeFilter);
    }

    if (uploaderFilter) {
      data = data.filter((item) => item.uploaderName === uploaderFilter);
    }

    if (searchText.trim()) {
      const text = searchText.toLowerCase();
      data = data.filter((item) =>
        item.fileName.toLowerCase().includes(text)
      );
    }

    setFilteredData(data);
  }, [statusFilter, orgFilter, fileTypeFilter, uploaderFilter, searchText, history]);

  if (!authorized) {
    return (
      <div style={{ textAlign: "center", marginTop: "10%" }}>
        <Empty description="You are not authorized to view this page. Please log in." />
      </div>
    );
  }

  /** Extract unique values for dropdowns */
  const uniqueStatuses = useMemo(
    () => Array.from(new Set(history.map((i) => i.status))).filter(Boolean),
    [history]
  );
  const uniqueOrganizations = useMemo(
    () => Array.from(new Set(history.map((i) => i.organizationName))).filter(Boolean),
    [history]
  );
  const uniqueFileTypes = useMemo(
    () => Array.from(new Set(history.map((i) => i.fileType))).filter(Boolean),
    [history]
  );
  const uniqueUploaders = useMemo(
    () => Array.from(new Set(history.map((i) => i.uploaderName))).filter(Boolean),
    [history]
  );

  /** Table columns */
  const columns = [
    {
      title: "File Name",
      dataIndex: "fileName",
      key: "fileName",
      sorter: (a: FileHistoryItem, b: FileHistoryItem) =>
        a.fileName.localeCompare(b.fileName),
    },
    {
      title: "File Type",
      dataIndex: "fileType",
      key: "fileType",
      width: 100,
    },
    {
      title: "Organization",
      dataIndex: "organizationName",
      key: "organizationName",
      width: 180,
      sorter: (a: FileHistoryItem, b: FileHistoryItem) =>
        (a.organizationName || "").localeCompare(b.organizationName || ""),
    },
    {
      title: "Uploader",
      dataIndex: "uploaderName",
      key: "uploaderName",
      width: 150,
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      width: 130,
      render: (status: string) => {
        const map: Record<
          string,
          { color: string; icon: JSX.Element | null }
        > = {
          Completed: { color: "success", icon: <CheckCircleOutlined /> },
          Failed: { color: "error", icon: <ExclamationCircleOutlined /> },
          Processing: { color: "warning", icon: <ClockCircleOutlined /> },
        };
        const conf = map[status] || { color: "default", icon: null };
        return (
          <Tag color={conf.color} icon={conf.icon}>
            {status}
          </Tag>
        );
      },
    },
    {
      title: "Created At",
      dataIndex: "createdAt",
      key: "createdAt",
      width: 200,
      render: (date: string) =>
        date ? new Date(date).toLocaleString() : "-",
    },
    {
      title: "Completed At",
      dataIndex: "completedAt",
      key: "completedAt",
      width: 200,
      render: (date?: string) =>
        date ? new Date(date).toLocaleString() : "-",
    },
    
  ];

  /** Stats summary */
  const total = filteredData.length;
  const completed = filteredData.filter((i) => i.status === "Completed").length;
  const failed = filteredData.filter((i) => i.status === "Failed").length;

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic title="Total Files" value={total} />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="Completed"
              value={completed}
              valueStyle={{ color: "#52c41a" }}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="Failed"
              value={failed}
              valueStyle={{ color: "#ff4d4f" }}
            />
          </Card>
        </Col>
      </Row>

      {/* Filters */}
      <Card style={{ marginBottom: 12 }}>
        <Space wrap align="center">
          <Select
            allowClear
            placeholder="Filter by Status"
            style={{ width: 160 }}
            value={statusFilter || undefined}
            onChange={(v) => setStatusFilter(v || null)}
          >
            {uniqueStatuses.map((status) => (
              <Option key={status} value={status}>
                {status}
              </Option>
            ))}
          </Select>

          <Select
            allowClear
            placeholder="Filter by Organization"
            style={{ width: 200 }}
            value={orgFilter || undefined}
            onChange={(v) => setOrgFilter(v || null)}
          >
            {uniqueOrganizations.map((org) => (
              <Option key={org} value={org}>
                {org}
              </Option>
            ))}
          </Select>

          <Select
            allowClear
            placeholder="Filter by File Type"
            style={{ width: 160 }}
            value={fileTypeFilter || undefined}
            onChange={(v) => setFileTypeFilter(v || null)}
          >
            {uniqueFileTypes.map((type) => (
              <Option key={type} value={type}>
                {type}
              </Option>
            ))}
          </Select>

          <Select
            allowClear
            placeholder="Filter by Uploader"
            style={{ width: 180 }}
            value={uploaderFilter || undefined}
            onChange={(v) => setUploaderFilter(v || null)}
          >
            {uniqueUploaders.map((name) => (
              <Option key={name} value={name}>
                {name}
              </Option>
            ))}
          </Select>

          <Input
            prefix={<SearchOutlined />}
            placeholder="Search by file name"
            style={{ width: 220 }}
            allowClear
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />

          <Button
            icon={<ReloadOutlined />}
            onClick={() => {
              setStatusFilter(null);
              setOrgFilter(null);
              setFileTypeFilter(null);
              setUploaderFilter(null);
              setSearchText("");
              fetchHistory();
            }}
            loading={loading}
          >
            Reset
          </Button>
        </Space>
      </Card>

      {/* File History Table */}
      <Card>
        <Table
          rowKey="jobId"
          columns={columns}
          dataSource={filteredData}
          loading={loading}
          pagination={{
            pageSize: 7,
            showSizeChanger: true,
            showQuickJumper: true,
            showTotal: (total, range) =>
              `${range[0]}-${range[1]} of ${total} records`,
          }}
          scroll={{ x: 1200 }}
        />
      </Card>
    </div>
  );
};

export default TransactionHistory;
