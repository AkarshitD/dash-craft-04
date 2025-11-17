import React, { useEffect, useState } from "react";
import {
  Table,
  Card,
  Row,
  Col,
  Statistic,
  Input,
  Button,
  Drawer,
  Descriptions,
  Spin,
  message,
  Empty,
} from "antd";
import {
  FileTextOutlined,
  SearchOutlined,
  DownloadOutlined,
  EyeOutlined,
  CalendarOutlined,
} from "@ant-design/icons";
import TableServices from "@/services/common/all-tables/index.service";
import { useNavigate } from "react-router-dom";
import * as XLSX from "xlsx";

const { Search } = Input;

interface RecordResponse {
  recordDetail: {
    id: number;
    recordId: string;
    numberOfClaims: number;
    totalAmountClaimed: number;
    totalAmountPaid: number;
    unpaidPercentage: number;
  };
  payerDetail: {
    id: number;
    name: string;
    city: string;
    state: string;
    postalCode: string;
  };
  payeeDetail: {
    id: number;
    name: string;
    city: string;
    state: string;
    postalCode: string;
  };
}

const Records: React.FC = () => {
  const [records, setRecords] = useState<RecordResponse[]>([]);
  const [filteredRecords, setFilteredRecords] = useState<RecordResponse[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedOrg, setSelectedOrg] = useState<any>(null);
  const [openDrawer, setOpenDrawer] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<RecordResponse | null>(
    null
  );
  const navigate = useNavigate();

  // ✅ Load organization from localStorage
  useEffect(() => {
    const orgData = localStorage.getItem("selectedOrganization");
    if (orgData) {
      setSelectedOrg(JSON.parse(orgData));
    } else {
      message.warning("No organization selected. Redirecting...");
      navigate("/organization-selection");
    }
  }, [navigate]);

  // ✅ Fetch Records from API
  const fetchRecords = async (orgId: number) => {
    setLoading(true);
    try {
      const res = await TableServices.GetRecord(orgId);
      console.log("Records API Response:", res);

      const apiData = res?.data?.data || res?.data || [];
      const validData = Array.isArray(apiData) ? apiData : [];

      setRecords(validData);
      setFilteredRecords(validData);
      // message.success(res?.data?.message || "Records loaded successfully");
    } catch (error) {
      console.error("Error fetching records:", error);
      message.error("Failed to fetch records");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Fetch when org is loaded
  useEffect(() => {
    if (selectedOrg?.id) {
      fetchRecords(selectedOrg.id);
    }
  }, [selectedOrg]);

  // ✅ Universal Search Filter
  const handleSearch = (value: string) => {
    if (!value) {
      setFilteredRecords(records);
      return;
    }
    const lower = value.toLowerCase();
    const filtered = records.filter(
      (r) =>
        r.recordDetail.id.toString().includes(lower) ||
        r.recordDetail.recordId.toLowerCase().includes(lower) ||
        r.payerDetail.name.toLowerCase().includes(lower) ||
        r.payerDetail.city.toLowerCase().includes(lower) ||
        r.payeeDetail.name.toLowerCase().includes(lower) ||
        r.payeeDetail.city.toLowerCase().includes(lower)
    );
    setFilteredRecords(filtered);
  };

  // ✅ View record in Drawer
  const handleView = (record: RecordResponse) => {
    setSelectedRecord(record);
    setOpenDrawer(true);
  };

  // ✅ Export Single Record
  const handleExportRecord = (record: RecordResponse | null) => {
    if (!record) {
      message.warning("No record selected to export");
      return;
    }

    const exportData = [
      {
        "Record ID": record.recordDetail.recordId,
        "Number of Claims": record.recordDetail.numberOfClaims,
        "Total Amount Claimed ($)": record.recordDetail.totalAmountClaimed,
        "Total Amount Paid ($)": record.recordDetail.totalAmountPaid,
        "Unpaid %": record.recordDetail.unpaidPercentage,
        "Payer ID": record.payerDetail.id,
        "Payer Name": record.payerDetail.name,
        "Payer City": record.payerDetail.city,
        "Payer State": record.payerDetail.state,
        "Payer Postal Code": record.payerDetail.postalCode,
        "Payee ID": record.payeeDetail.id,
        "Payee Name": record.payeeDetail.name,
        "Payee City": record.payeeDetail.city,
        "Payee State": record.payeeDetail.state,
        "Payee Postal Code": record.payeeDetail.postalCode,
      },
    ];

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Record Details");
    XLSX.writeFile(workbook, `Record_${record.recordDetail.recordId}.xlsx`);
    message.success("Record exported successfully!");
  };

  // ✅ Export All Records
  const handleExportAll = () => {
    if (filteredRecords.length === 0) {
      message.warning("No records available to export");
      return;
    }

    const exportData = filteredRecords.map((r) => ({
      "Record ID": r.recordDetail.id,
      "Number of Claims": r.recordDetail.numberOfClaims,
      "Total Amount Claimed ($)": r.recordDetail.totalAmountClaimed,
      "Total Amount Paid ($)": r.recordDetail.totalAmountPaid,
      "Unpaid %": r.recordDetail.unpaidPercentage,
      "Payer Name": r.payerDetail.name,
      "Payee Name": r.payeeDetail.name,
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "All Records");
    XLSX.writeFile(workbook, "All_Records.xlsx");
    message.success("All records exported successfully!");
  };

  // ✅ Table Columns
  const columns = [
    {
      title: "Record ID",
      dataIndex: ["recordDetail", "id"],
      key: "recordId",
      sorter: (a: any, b: any) =>
        a.recordDetail.recordId.localeCompare(b.recordDetail.recordId),
    },
    {
      title: "Payer Name",
      dataIndex: ["payerDetail", "name"],
      key: "payerName",
    },
    {
      title: "Payee Name",
      dataIndex: ["payeeDetail", "name"],
      key: "payeeName",
    },
    {
      title: "Claims",
      dataIndex: ["recordDetail", "numberOfClaims"],
      key: "numberOfClaims",
      align: "center" as const,
    },
    {
      title: "Total Claimed ($)",
      dataIndex: ["recordDetail", "totalAmountClaimed"],
      key: "totalAmountClaimed",
      render: (val: number) => val?.toLocaleString(),
    },
    {
      title: "Total Paid ($)",
      dataIndex: ["recordDetail", "totalAmountPaid"],
      key: "totalAmountPaid",
      render: (val: number) => val?.toLocaleString(),
    },
    {
      title: "Unpaid %",
      dataIndex: ["recordDetail", "unpaidPercentage"],
      key: "unpaidPercentage",
      render: (val: number) => `${val}%`,
      align: "center" as const,
    },
    {
      title: "Actions",
      key: "actions",
      align: "center" as const,
      render: (_: any, record: RecordResponse) => (
        <Button
          type="text"
          icon={<EyeOutlined style={{ color: "#1890ff" }} />}
          onClick={() => handleView(record)}
        />
      ),
    },
  ];

  return (
    <div style={{ padding: "24px" }}>
      {/* Search Filter Only */}
      <Card style={{ marginBottom: 20 }}>
        <Row gutter={[16, 16]} align="middle">
          <Col xs={24} sm={12} lg={8}>
            <Search
              placeholder="Search by ID, Payer or Payee..."
              prefix={<SearchOutlined />}
              allowClear
              onChange={(e) => handleSearch(e.target.value)}
            />
          </Col>
          <Col xs={24} sm={12} lg={16} style={{ textAlign: "right" }}>
            <Button
              icon={<DownloadOutlined />}
              type="primary"
              onClick={handleExportAll}
            >
              Export All
            </Button>
          </Col>
        </Row>
      </Card>

      {/* Records Table */}
      <Card
        title={
          <>
            Records —{" "}
            <span style={{ color: "#1890ff" }}>{selectedOrg?.name}</span>
          </>
        }
      >
        <Spin spinning={loading} tip="Loading records...">
          {filteredRecords.length > 0 ? (
            <Table
              columns={columns}
              dataSource={filteredRecords}
              rowKey={(record) => record.recordDetail.id}
              bordered
              pagination={{
                pageSize: 7,
                showQuickJumper: true,
                showSizeChanger: true,
                showTotal: (total, range) =>
                  `${range[0]}-${range[1]} of ${total} records`,
              }}
              scroll={{ x: 1000 }}
            />
          ) : (
            !loading && <Empty description="No record data found." />
          )}
        </Spin>
      </Card>

      {/* Drawer for Record Details */}
      <Drawer
        title={
          <div className="flex justify-between items-center">
            <span>
              Record Details —{" "}
              <strong>{selectedRecord?.recordDetail.recordId || ""}</strong>
            </span>
            <Button
              icon={<DownloadOutlined />}
              onClick={() => handleExportRecord(selectedRecord)}
              type="primary"
            >
              Export
            </Button>
          </div>
        }
        placement="right"
        onClose={() => setOpenDrawer(false)}
        open={openDrawer}
        width={500}
      >
        {selectedRecord ? (
          <Spin spinning={loading}>
            {/* Summary Section */}
            <Card bordered className="mb-4">
              <Row gutter={16}>
                <Col span={12}>
                  <Statistic
                    title="Total Claims"
                    value={selectedRecord.recordDetail.numberOfClaims}
                    prefix={<FileTextOutlined />}
                    valueStyle={{ color: "#1E90FF" }}
                  />
                </Col>
                <Col span={12}>
                  <Statistic
                    title="Unpaid %"
                    value={selectedRecord.recordDetail.unpaidPercentage}
                    suffix="%"
                    prefix={<CalendarOutlined />}
                    valueStyle={{ color: "#FF6347" }}
                  />
                </Col>
                <Col span={12}>
                  <Statistic
                    title="Total Claimed"
                    value={selectedRecord.recordDetail.totalAmountClaimed}
                    precision={2}
                    prefix="$"
                    valueStyle={{ color: "#32CD32" }}
                  />
                </Col>
                <Col span={12}>
                  <Statistic
                    title="Total Paid"
                    value={selectedRecord.recordDetail.totalAmountPaid}
                    precision={2}
                    prefix="$"
                    valueStyle={{ color: "#00CED1" }}
                  />
                </Col>
              </Row>
            </Card>

            {/* Payer Details */}
            <Card
              title="Payer Details"
              bordered
              className="mb-4"
              headStyle={{ backgroundColor: "#f5f5f5", fontWeight: 600 }}
            >
              <Descriptions column={1}>
                <Descriptions.Item label="ID">
                  {selectedRecord.payerDetail.id}
                </Descriptions.Item>
                <Descriptions.Item label="Name">
                  {selectedRecord.payerDetail.name}
                </Descriptions.Item>
                <Descriptions.Item label="City">
                  {selectedRecord.payerDetail.city}
                </Descriptions.Item>
                <Descriptions.Item label="State">
                  {selectedRecord.payerDetail.state}
                </Descriptions.Item>
                <Descriptions.Item label="Postal Code">
                  {selectedRecord.payerDetail.postalCode}
                </Descriptions.Item>
              </Descriptions>
            </Card>

            {/* Payee Details */}
            <Card
              title="Payee Details"
              bordered
              className="mb-4"
              headStyle={{ backgroundColor: "#f5f5f5", fontWeight: 600 }}
            >
              <Descriptions column={1}>
                <Descriptions.Item label="ID">
                  {selectedRecord.payeeDetail.id}
                </Descriptions.Item>
                <Descriptions.Item label="Name">
                  {selectedRecord.payeeDetail.name}
                </Descriptions.Item>
                <Descriptions.Item label="City">
                  {selectedRecord.payeeDetail.city}
                </Descriptions.Item>
                <Descriptions.Item label="State">
                  {selectedRecord.payeeDetail.state}
                </Descriptions.Item>
                <Descriptions.Item label="Postal Code">
                  {selectedRecord.payeeDetail.postalCode}
                </Descriptions.Item>
              </Descriptions>
            </Card>
          </Spin>
        ) : (
          <Empty description="No record selected" />
        )}
      </Drawer>
    </div>
  );
};

export default Records;
