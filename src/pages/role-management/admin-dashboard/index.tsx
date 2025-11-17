import React, { useEffect, useState } from "react";
import {
  Card,
  Form,
  Input,
  Button,
  Table,
  Modal,
  Select,
  Typography,
  Row,
  Col,
  Statistic,
  Tabs,
  message,
  Switch,
  Avatar,
} from "antd";
import { UserAddOutlined, UserOutlined, TeamOutlined, PlusOutlined } from "@ant-design/icons";
import AuthServices from "@/services/common/auth/index.service";
import organization from "@/services/superadmin/organization";
import PROFILE from "@/services/common/profile/index.service";
import { useRole } from "@/contexts/RoleContext";

const { Title, Text } = Typography;
const { Option } = Select;
const { TabPane } = Tabs;

const AdminDashboard: React.FC = () => {
  const { currentUser, setCurrentUser } = useRole();

  const [form] = Form.useForm();
  const [assignForm] = Form.useForm();

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isAssignModalVisible, setIsAssignModalVisible] = useState(false);

  const [loading, setLoading] = useState(false);
  const [mappingLoading, setMappingLoading] = useState(false);

  const [users, setUsers] = useState<any[]>([]);
  const [organizations, setOrganizations] = useState<any[]>([]);
  const [userMappings, setUserMappings] = useState<any[]>([]);

  const [activeTab, setActiveTab] = useState<string>("admins");

  // ✅ Fetch users and normalize API data
  const fetchUsers = async () => {
    try {
      const res = await PROFILE.GetUsersbyCreator();
      if (res?.status === 200 && Array.isArray(res.data)) {
        setUsers(
          res.data.map((user) => ({
            ...user,
            // ✅ normalize backend key -> frontend key
            isUploadAllowed:
              user.canUpload ?? user.isUploadAllowed ?? user.hasUploadAccess ?? false,
          }))
        );
      } else {
        message.error(res?.data?.message || "Failed to load users!");
      }
    } catch (error: any) {
      message.error(error?.response?.data?.message || "Error fetching users");
    }
  };

  // Fetch organizations
  const fetchOrganizations = async () => {
    try {
      const res = await organization.Organization();
      if (res?.status === 200 && Array.isArray(res.data)) {
        setOrganizations(res.data);
      } else {
        message.error(res?.data?.message || "Failed to load organizations!");
      }
    } catch (error: any) {
      message.error(error?.response?.data?.message || "Error fetching organizations");
    }
  };

  // Fetch user mappings
  const fetchUserMappings = async () => {
    setMappingLoading(true);
    try {
      const res = await organization.UserMappingList();
      if (res?.status === 200 && Array.isArray(res.data)) {
        setUserMappings(
          res.data.map((m) => ({
            ...m,
            isUploadAllowed: m.canUpload ?? m.isUploadAllowed ?? false,
          }))
        );
      } else {
        message.error(res?.message || "Failed to load user mappings!");
      }
    } catch (error: any) {
      message.error(error?.response?.data?.message || "Error fetching user mappings!");
    } finally {
      setMappingLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
    fetchOrganizations();
  }, []);

  const handleTabChange = (key: string) => {
    setActiveTab(key);
    if (key === "userMapping") fetchUserMappings();
  };

  // Create new user
  const handleCreateAdmin = async (values: any) => {
    setLoading(true);
    try {
      const res = await AuthServices.Register({
        bodyData: {
          firstName: values.firstName,
          lastName: values.lastName,
          email: values.email,
          PhoneNumber: values.PhoneNumber,
          password: values.password,
          organizationIds: values.organizations || [],
        },
      });

      if (res?.status === 200) {
        message.success(res?.message || "User created successfully!");
        fetchUsers();
        setIsModalVisible(false);
        form.resetFields();
      } else {
        message.error(res?.message || "Failed to create user!");
      }
    } catch (error: any) {
      message.error(error?.response?.data?.message || "Something went wrong!");
    } finally {
      setLoading(false);
    }
  };

  // Assign organization
  const handleAssignOrg = async (values: any) => {
    try {
      const res = await organization.AssignOrganization({
        bodyData: {
          userId: values.userId,
          organizationId: values.organizationId,
          canUpload: values.isUploadAllowed, // ✅ send correct backend key
        },
      });

      if (res?.status === 200 || res?.status === 201) {
        message.success("Organization assigned successfully!");
        setIsAssignModalVisible(false);
        assignForm.resetFields();
        fetchUserMappings();

        // ✅ Update RoleContext and users list
        if (currentUser && values.userId === currentUser.id) {
          setCurrentUser({ ...currentUser, isUploadAllowed: values.isUploadAllowed });
        }

        setUsers((prev) =>
          prev.map((user) =>
            user.id === values.userId
              ? { ...user, isUploadAllowed: values.isUploadAllowed }
              : user
          )
        );
      } else {
        message.error(res?.message || "Failed to assign organization!");
      }
    } catch (error: any) {
      message.error(error?.response?.data?.message || "Error assigning organization!");
    }
  };

  // ✅ Toggle user upload permission (direct)
  const handleUserUploadToggle = async (checked: boolean, record: any) => {
    try {
      const res = await organization.UploadAccess({
        bodyData: {
          userId: record.id,
          canUpload: checked, // ✅ backend expects this
        },
      });

      if (res?.status === 200) {
        message.success("Upload permission updated successfully!");

        // Update UI instantly
        setUsers((prev) =>
          prev.map((user) =>
            user.id === record.id ? { ...user, isUploadAllowed: checked } : user
          )
        );

        // Update RoleContext
        if (currentUser && record.id === currentUser.id) {
          setCurrentUser({ ...currentUser, isUploadAllowed: checked });
        }
      } else {
        message.error(res?.data?.message || "Failed to update permission!");
      }
    } catch (error: any) {
      message.error(error?.response?.data?.message || "Error updating permission!");
    }
  };

  // ✅ Toggle mapping permission
  const handleMappingPermissionToggle = async (checked: boolean, record: any) => {
    try {
      const res = await organization.UpdateOrganization({
        bodyData: {
          mappingId: record.mappingId,
          canUpload: checked, // ✅ backend expects this key
        },
      });

      if (res?.status === 200) {
        message.success("Mapping permission updated successfully!");
        setUserMappings((prev) =>
          prev.map((item) =>
            item.mappingId === record.mappingId
              ? { ...item, isUploadAllowed: checked }
              : item
          )
        );
      } else {
        message.error(res?.data?.message || "Failed to update mapping permission!");
      }
    } catch (error: any) {
      message.error(error?.response?.data?.message || "Error updating mapping permission!");
    }
  };

  const formatDateTime = (dateString: string | null) => {
    if (!dateString) return "—";
    const date = new Date(dateString);
    return `${date.toISOString().split("T")[0]} ${date.toISOString().split("T")[1].slice(0, 5)}`;
  };

  const userMappingColumns = [
    { title: "User Name", dataIndex: ["users", "userName"], key: "userName" },
    { title: "Organization Name", dataIndex: "orgName", key: "orgName" },
    {
      title: "Upload Allowed",
      dataIndex: "isUploadAllowed",
      key: "isUploadAllowed",
      render: (value: boolean, record: any) => (
        <Switch
          checked={value}
          onChange={(checked) => handleMappingPermissionToggle(checked, record)}
          checkedChildren="Allowed"
          unCheckedChildren="Not Allowed"
        />
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary/10 to-accent/10 p-6 rounded-lg">
        <Title level={2}>Admin Dashboard</Title>
        <Text type="secondary">Manage users and their access</Text>
      </div>

      {/* Stats */}
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="Total Users"
              value={users.length}
              valueStyle={{ color: "#1E90FF" }}
              prefix={<UserOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card>
            <Statistic
              title="Organizations"
              value={organizations.length}
              valueStyle={{ color: "purple" }}
              prefix={<TeamOutlined />}
            />
          </Card>
        </Col>
      </Row>

      {/* Tabs */}
      <Card className="shadow-lg">
        <Tabs defaultActiveKey="admins" size="large" onChange={handleTabChange}>
          {/* Users Management */}
          <TabPane tab="Users Management" key="admins">
            <div className="mb-4 flex justify-end">
              <Button type="primary" icon={<UserAddOutlined />} onClick={() => setIsModalVisible(true)}>
                Create New User
              </Button>
            </div>
            <Table
              dataSource={users}
              pagination={{ pageSize: 7 }}
              rowKey="id"
              columns={[
                {
                  title: "",
                  key: "avatarUrl",
                  render: (record) => (
                    <Avatar
                      size={40}
                      src={record.avatarUrl || undefined}
                      icon={<UserOutlined />}
                      onError={() => false} 
                    />
                  ),
                },
                { title: "Name", key: "name", render: (record) => `${record.firstName} ${record.lastName}` },
                { title: "Email", dataIndex: "emailAddress", key: "emailAddress" },
                { title: "Role", dataIndex: "role", key: "role" },
                { title: "Phone Number", dataIndex: "phoneNumber", key: "phoneNumber" },
                { title: "Created Date", dataIndex: "createdAt", key: "createdAt", render: (date: string) => formatDateTime(date) },
                { title: "Last Login", dataIndex: "lastLogin", key: "lastLogin", render: (date: string | null) => formatDateTime(date) },
                {
                  title: "Upload Allowed",
                  dataIndex: "isUploadAllowed",
                  key: "isUploadAllowed",
                  render: (value: boolean, record: any) => (
                    <Switch
                      checked={value}
                      onChange={(checked) => handleUserUploadToggle(checked, record)}
                      checkedChildren="Allowed"
                      unCheckedChildren="Not Allowed"
                    />
                  ),
                },
              ]}
            />
          </TabPane>
          {/* Organizations */}
          <TabPane tab="Organizations" key="organizations">
            <Table
              dataSource={organizations}
              columns={[
                { title: "Organization Name", dataIndex: "name", key: "name" },
                { title: "Description", dataIndex: "description", key: "description" },
                { title: "Created Date", dataIndex: "createdAt", key: "createdAt", render: (date: string) => new Date(date).toISOString().split("T")[0] },
              ]}
              pagination={{ pageSize: 7 }}
              rowKey="id"
            />
          </TabPane>
          {/* User Mapping */}
          <TabPane tab="User Mapping Management" key="userMapping">
            <div className="mb-4 flex justify-end">
              <Button type="primary" icon={<PlusOutlined />} onClick={() => setIsAssignModalVisible(true)}>
                Assign Organization
              </Button>
            </div>
            <Table
              dataSource={userMappings}
              columns={userMappingColumns}
              loading={mappingLoading}
              pagination={{ pageSize: 7 }}
              rowKey="mappingId"
            />
          </TabPane>
        </Tabs>
      </Card>

      {/* Create User Modal */}
      <Modal
        title="Create New User"
        open={isModalVisible}
        onCancel={() => { setIsModalVisible(false); form.resetFields(); }}
        footer={null}
      >
        <Form form={form} layout="vertical" onFinish={handleCreateAdmin}>
          <Form.Item name="firstName" label="First Name" rules={[{ required: true, message: "Please enter first name!" }]}>
            <Input placeholder="Enter first name" />
          </Form.Item>
          <Form.Item name="lastName" label="Last Name" rules={[{ required: true, message: "Please enter last name!" }]}>
            <Input placeholder="Enter last name" />
          </Form.Item>
          <Form.Item name="email" label="Email" rules={[{ required: true, message: "Please enter valid email!" }]}>
            <Input placeholder="Enter email" />
          </Form.Item>
          <Form.Item
            name="PhoneNumber"
            label="Phone Number"
            rules={[
              { required: true, message: "Please enter phone number!" },
              {
                pattern: /^(\+?\d{10,15})$/,
                message: "Please enter a valid phone number (e.g. +911234567890 or 1234567890)!",
              },
            ]}
          >
            <Input placeholder="Enter phone number" />
          </Form.Item>

          <Form.Item name="password" label="Password" rules={[{ required: true, message: "Please enter password!" }]}>
            <Input.Password placeholder="Enter password" />
          </Form.Item>
          <Form.Item name="organizations" label="Assign Organizations">
            <Select mode="multiple" placeholder="Select organizations">
              {organizations.map((org) => (
                <Option key={org.id} value={org.id}>{org.name}</Option>
              ))}
            </Select>
          </Form.Item>
          <div className="flex justify-end gap-3">
            <Button onClick={() => setIsModalVisible(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit" loading={loading}>Create</Button>
          </div>
        </Form>
      </Modal>

      {/* Assign Organization Modal */}
      <Modal
        title="Assign Organization to User"
        open={isAssignModalVisible}
        onCancel={() => { setIsAssignModalVisible(false); assignForm.resetFields(); }}
        footer={null}
      >
        <Form form={assignForm} layout="vertical" onFinish={handleAssignOrg}>
          <Form.Item name="organizationId" label="Select Organization" rules={[{ required: true, message: "Please select an organization!" }]}>
            <Select placeholder="Select one organization" size="large">
              {organizations.map((org) => (
                <Option key={org.id} value={org.id}>{org.name}</Option>
              ))}
            </Select>
          </Form.Item>

          <Form.Item name="userId" label="Select User" rules={[{ required: true, message: "Please select a user!" }]}>
            <Select placeholder="Select user" size="large">
              {users.map((user) => (
                <Option key={user.id} value={user.id}>{user.firstName} {user.lastName}</Option>
              ))}
            </Select>
          </Form.Item>

          {/* ✅ consistent naming */}
          <Form.Item name="isUploadAllowed" label="Upload Permission" valuePropName="checked">
            <Switch checkedChildren="Allowed" unCheckedChildren="Not Allowed" />
          </Form.Item>

          <div className="flex justify-end space-x-3 pt-4">
            <Button onClick={() => setIsAssignModalVisible(false)}>Cancel</Button>
            <Button type="primary" htmlType="submit" icon={<PlusOutlined />}>Assign</Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default AdminDashboard;
