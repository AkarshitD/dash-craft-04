import { Row, Col, Card, Statistic, Progress, Table } from 'antd';
import { 
  ArrowUpOutlined, 
  ArrowDownOutlined, 
  DollarOutlined, 
  UserOutlined, 
  FileTextOutlined, 
  TeamOutlined 
} from '@ant-design/icons';
import { Line, Column, Pie } from '@ant-design/charts';

const Dashboard = () => {

  // --- Empty or zeroed data placeholders ---
  const revenueData: any[] = []; // for chart
  const payerData: any[] = [];   // for pie chart
  const providerData: any[] = []; // for column chart
  const recentTransactions: any[] = []; // for table

  // --- Table Columns (keep static for structure) ---
  const transactionColumns = [
    { title: 'Transaction ID', dataIndex: 'id', key: 'id' },
    { title: 'Patient', dataIndex: 'patient', key: 'patient' },
    {
      title: 'Amount',
      dataIndex: 'amount',
      key: 'amount',
      render: (amount: number) => (amount ? `$${amount.toLocaleString()}` : '-'),
    },
    { title: 'Date', dataIndex: 'date', key: 'date' },
    { title: 'Payer', dataIndex: 'payer', key: 'payer' },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: string) => (
        <span className={status === 'Completed' ? 'text-success' : 'text-warning'}>
          {status || '-'}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card className="text-center bg-gradient-to-br from-primary/5 to-primary/10 border border-primary/20">
            <Statistic
              title="Total Revenue"
              value={0}
              precision={0}
              valueStyle={{ color: '#1E90FF' }}
              prefix={<DollarOutlined />}
              suffix={
                <span className="text-success text-sm ml-2">
                  <ArrowUpOutlined /> 0%
                </span>
              }
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="text-center bg-gradient-to-br from-success/5 to-success/10 border border-success/20">
            <Statistic
              title="Active Patients"
              value={0}
              valueStyle={{ color: '#00CED1' }}
              prefix={<UserOutlined />}
              suffix={
                <span className="text-success text-sm ml-2">
                  <ArrowUpOutlined /> 0%
                </span>
              }
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="text-center bg-gradient-to-br from-accent/5 to-accent/10 border border-accent/20">
            <Statistic
              title="Claims Processed"
              value={0}
              valueStyle={{ color: '#32CD32' }}
              prefix={<FileTextOutlined />}
              suffix={
                <span className="text-destructive text-sm ml-2">
                  <ArrowDownOutlined /> 0%
                </span>
              }
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card className="text-center bg-gradient-to-br from-warning/5 to-warning/10 border border-warning/20">
            <Statistic
              title="Active Providers"
              value={0}
              valueStyle={{ color: '#FF6347' }}
              prefix={<TeamOutlined />}
              suffix={
                <span className="text-success text-sm ml-2">
                  <ArrowUpOutlined /> 0%
                </span>
              }
            />
          </Card>
        </Col>
      </Row>

      {/* Charts Row */}
      {/* Uncomment when real data is available */}
      {/* <Row gutter={[16, 16]}>
        <Col xs={24} lg={16}>
          <Card title="Revenue Trend" className="h-96">
            <Line
              data={revenueData}
              xField="month"
              yField="revenue"
              color="#1E90FF"
              smooth
              point={{ size: 5, shape: 'diamond' }}
            />
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card title="Payer Distribution" className="h-96">
            <Pie
              data={payerData}
              angleField="amount"
              colorField="payer"
              radius={0.8}
              label={{
                type: 'outer',
                content: '{name} {percentage}',
              }}
            />
          </Card>
        </Col>
      </Row> */}

      {/* Performance Metrics */}
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={12}>
          <Card title="Provider Performance" className="h-auto">
            {providerData.length > 0 ? (
              <Column
                data={providerData}
                xField="provider"
                yField="patients"
                color="#32CD32"
                columnWidthRatio={0.6}
              />
            ) : (
              <div className="text-center text-gray-400 py-10">
                No provider data available
              </div>
            )}
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="Key Performance Indicators" className="h-auto">
            <div className="space-y-6">
              <div>
                <div className="flex justify-between mb-2">
                  <span>Claims Approval Rate</span>
                  <span className="font-semibold text-success">0%</span>
                </div>
                <Progress percent={0} strokeColor="#32CD32" />
              </div>
              <div>
                <div className="flex justify-between mb-2">
                  <span>Revenue Collection</span>
                  <span className="font-semibold text-primary">0%</span>
                </div>
                <Progress percent={0} strokeColor="#1E90FF" />
              </div>
              <div>
                <div className="flex justify-between mb-2">
                  <span>Patient Satisfaction</span>
                  <span className="font-semibold text-accent">0%</span>
                </div>
                <Progress percent={0} strokeColor="#00CED1" />
              </div>
              <div>
                <div className="flex justify-between mb-2">
                  <span>Processing Efficiency</span>
                  <span className="font-semibold text-warning">0%</span>
                </div>
                <Progress percent={0} strokeColor="#F59E0B" />
              </div>
            </div>
          </Card>
        </Col>
      </Row>

      {/* Recent Transactions */}
      <Row>
        <Col span={24}>
          <Card title="Recent Transactions">
            <Table
              columns={transactionColumns}
              dataSource={recentTransactions}
              pagination={{ pageSize: 5 }}
              scroll={{ x: 800 }}
              locale={{
                emptyText: "No transactions found",
              }}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;
