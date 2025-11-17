import { Card, Select, Button, Typography, Space, message, Spin } from 'antd';
import { BankOutlined, ArrowRightOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import organization from "@/services/superadmin/organization/index";

const { Title, Text } = Typography;
const { Option } = Select;

const OrganizationSelection = () => {
  const navigate = useNavigate();
  const [selectedOrgId, setSelectedOrgId] = useState<string>();
  const [organizations, setOrganizations] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  // ✅ Fetch organizations
  const fetchOrganizations = async () => {
    try {
      setLoading(true);
      const res = await organization.Organization();

      if (res?.status === 200 && Array.isArray(res.data)) {
        setOrganizations(res.data);
      } else {
        message.error(res?.data?.message || 'Failed to load organizations!');
      }
    } catch (error: any) {
      console.error('Error fetching organizations:', error);
      message.error(error?.response?.data?.message || 'Error fetching organizations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrganizations();
  }, []);

  // ✅ Save selected org and navigate
  const handleContinue = () => {
    if (selectedOrgId) {
      const selectedOrg = organizations.find(org => org.id === selectedOrgId);
      localStorage.setItem('selectedOrganizationId', selectedOrgId);
      localStorage.setItem('selectedOrganization', JSON.stringify(selectedOrg));

      // message.success(`${selectedOrg?.name} selected`);
      navigate('/'); // 👈 Redirect to upload page
    } else {
      message.warning('Please select an organization first');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-light to-accent-light flex items-center justify-center p-4">
      <Card className="w-full max-w-lg shadow-lg">
        <div className="text-center mb-8">
          <div className="mb-4">
            <BankOutlined className="text-4xl text-primary" />
          </div>
          <Title level={2} className="text-primary mb-2">
            Select Organization
          </Title>
          <Text type="secondary">
            Choose your organization to access your healthcare analytics dashboard
          </Text>
        </div>

        <Space direction="vertical" size="large" className="w-full">
          <div>
            <Text strong className="block mb-2">Organization</Text>

            {loading ? (
              <div className="flex justify-center py-8">
                <Spin size="large" />
              </div>
            ) : (
              <Select
                size="large"
                placeholder="Search and select your organization"
                className="w-full"
                showSearch
                value={selectedOrgId}
                onChange={setSelectedOrgId}
                optionLabelProp="label"
                filterOption={(input, option) =>
                  (option?.label as string)?.toLowerCase()?.includes(input.toLowerCase())
                }
              >
                {organizations.map((org) => (
                  <Option key={org.id} value={org.id} label={org.name}>
                    <div className="flex flex-col">
                      <div className="font-medium truncate">{org.name}</div>
                    </div>
                  </Option>
                ))}
              </Select>
            )}
          </div>

          <Button
            type="primary"
            size="large"
            className="w-full bg-primary hover:bg-primary-dark"
            disabled={!selectedOrgId}
            onClick={handleContinue}
            icon={<ArrowRightOutlined />}
          >
            Continue to Dashboard
          </Button>
        </Space>

        {/* <div className="text-center mt-8 pt-6 border-t border-gray-200">
          <Text type="secondary" className="text-sm">
            Don't see your organization?
            <br />
            <Button type="link" size="small" className="p-0 text-primary">
              Contact support to add it
            </Button>
          </Text>
        </div> */}
      </Card>
    </div>
  );
};

export default OrganizationSelection;
