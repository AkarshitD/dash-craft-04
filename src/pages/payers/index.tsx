import React, { useEffect, useState } from "react";
import { Table, Card, message, Spin, Input } from "antd";
import { SearchOutlined } from "@ant-design/icons";
import TableServices from "@/services/common/all-tables/index.service";
import { useNavigate } from "react-router-dom";

const Payers: React.FC = () => {
  const [payers, setPayers] = useState<any[]>([]);
  const [filteredPayers, setFilteredPayers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedOrg, setSelectedOrg] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();

  // Get selected organization
  useEffect(() => {
    const orgData = localStorage.getItem("selectedOrganization");
    if (orgData) {
      setSelectedOrg(JSON.parse(orgData));
    } else {
      message.warning("No organization selected. Redirecting...");
      navigate("/organization-selection");
    }
  }, [navigate]);

  // Fetch data
  const fetchPayers = async (orgId: number) => {
    setLoading(true);
    try {
      const res = await TableServices.GetPayer(orgId);
      console.log(" Full API Response:", res);
      const apiData =
        res?.data?.data ||
        res?.data ||
        res ||
        [];

      const validData = Array.isArray(apiData) ? apiData : [];

      setPayers(validData);
      setFilteredPayers(validData);
      // message.success(res?.data?.message || "Payers loaded successfully");
      console.log(" Table data loaded:", validData);
    } catch (error) {
      console.error("❌ Error fetching payer data:", error);
      message.error("Failed to fetch payer data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedOrg?.id) fetchPayers(selectedOrg.id);
  }, [selectedOrg]);

 
  const handleSearch = (value: string) => {
    setSearchTerm(value);
    if (!value) {
      setFilteredPayers(payers);
      return;
    }
    const lower = value.toLowerCase();
    const filtered = payers.filter(
      (p: any) =>
        p.name?.toLowerCase().includes(lower) ||
        p.city?.toLowerCase().includes(lower) ||
        p.state?.toLowerCase().includes(lower) ||
        p.postalCode?.toLowerCase().includes(lower)
    );
    setFilteredPayers(filtered);
  };


  const columns = [
    { title: "ID", dataIndex: "id", key: "id", width: 80 },
    { title: "Payer Name", dataIndex: "name", key: "name" },
    { title: "City", dataIndex: "city", key: "city" },
    { title: "State", dataIndex: "state", key: "state" },
    { title: "Postal Code", dataIndex: "postalCode", key: "postalCode" },
  ];

  return (
    <div className="p-4">
      <Card
        title={
          <div className="flex justify-between items-center">
            <span>
              Payer List —{" "}
              <span style={{ color: "#1890ff" }}>{selectedOrg?.name}</span>
            </span>
            <Input
              placeholder="Search payer, city, or state"
              prefix={<SearchOutlined />}
              value={searchTerm}
              onChange={(e) => handleSearch(e.target.value)}
              style={{ width: 260 }}
              allowClear
            />
          </div>
        }
      >
        <Spin spinning={loading} tip="Loading payer data...">
          <Table
            columns={columns}
            dataSource={filteredPayers}
            rowKey="id"
            bordered
            pagination={{
              pageSize: 7,
              showQuickJumper: true,
              showSizeChanger: true,
              showTotal: (total, range) =>
                `${range[0]}-${range[1]} of ${total} payers`,
            }}
            scroll={{ x: 1000 }}
          />
        </Spin>
      </Card>
    </div>
  );
};

export default Payers;
