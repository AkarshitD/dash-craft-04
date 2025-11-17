import { Layout, Menu, Dropdown, Avatar, Button } from 'antd';
import {
  DashboardOutlined,
  UserOutlined,
  DollarOutlined,
  FileTextOutlined,
  TeamOutlined,
  FolderOutlined,
  UploadOutlined,
  HistoryOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
} from '@ant-design/icons';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useRole } from '@/contexts/RoleContext';
import { logout } from '@/redux/slice';
import { AppDisptach } from '@/redux/store';
import { AuthServices } from '@/services';
import { getLocalStorage } from '@/utils/common';


const { Header, Sider, Content } = Layout;

const DashboardLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch<AppDisptach>();
  const [collapsed, setCollapsed] = useState(false);

  // ✅ Get currentUser and permissions from RoleContext
  const { currentUser, hasUploadPermission, canSeeAdminPanel, canSeeSuperAdminPanel } = useRole();
  const [menuItems, setMenuItems] = useState<any[]>([]);

  // Redirect if not logged in
  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
    }
  }, [currentUser, navigate]);

  // Build menu items based on permissions
  useEffect(() => {
    if (!currentUser) return;

    const items: any[] = [
      { key: '/', icon: <DashboardOutlined />, label: 'Dashboard' },
      { key: '/provider-summary', icon: <UserOutlined />, label: 'Provider Summary' },
      { key: '/reimbursement-summary', icon: <DollarOutlined />, label: 'Reimbursement Summary' },
      { key: '/revenue-leakage-summary', icon: <FileTextOutlined />, label: 'Revenue-Leakage Summary' },
      { key: '/payers', icon: <TeamOutlined />, label: 'Payers' },
      { key: '/records', icon: <FolderOutlined />, label: 'Records' },
      { key: '/transaction-history', icon: <HistoryOutlined />, label: 'Transaction History' },
    ];

    // Only add Upload Files if user has upload permission
    if (hasUploadPermission()) {
      items.splice(6, 0, {
        key: '/upload-files',
        icon: <UploadOutlined />,
        label: 'Upload Files',
      });
    }

    if (canSeeSuperAdminPanel()) {
      items.push({ key: '/super-admin', icon: <UserOutlined />, label: 'SuperAdmin' });
    }

    if (canSeeAdminPanel()) {
      items.push({ key: '/admin-management', icon: <TeamOutlined />, label: 'Admin' });
    }

    setMenuItems(items);
  }, [currentUser, hasUploadPermission, canSeeAdminPanel, canSeeSuperAdminPanel]);

  if (!currentUser) return null;

  const fullName = `${currentUser.firstName ?? ''} ${currentUser.lastName ?? ''}`.trim();

  const handleLogout = async () => {
    const refreshToken = getLocalStorage('refreshToken');
    const res = await AuthServices.Logout({ bodyData: { refreshToken } });
    if (res?.status === 200) {
      dispatch(logout());
      localStorage.removeItem('currentUser');
      navigate('/login');
    }
  };

  const profileMenu = {
    items: [
      { key: 'profile', icon: <UserOutlined />, label: 'View Profile', onClick: () => navigate('/profile') },
      { type: 'divider' as const },
      { key: 'logout', icon: <LogoutOutlined />, label: 'Logout', onClick: handleLogout },
    ],
  };

  const handleMenuClick = (e: any) => {
    navigate(e.key);
  };

  return (
    <Layout className="min-h-screen">
      {/* Sidebar */}
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        className="bg-card shadow-lg fixed left-0 top-0 h-screen"
        width={250}
      >
        <div className="p-4 border-b border-border">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-r from-primary to-accent rounded-lg flex items-center justify-center">
              <DashboardOutlined className="text-white text-lg" />
            </div>
            {!collapsed && (
              <div>
                <h2 className="text-lg font-bold text-foreground">HealthAnalytics</h2>
                <p className="text-xs text-muted-foreground">Professional Dashboard</p>
              </div>
            )}
          </div>
        </div>

        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          onClick={handleMenuClick}
          className="border-none bg-transparent mt-4"
        />
      </Sider>

      {/* Main Layout */}
      <Layout style={{ marginLeft: collapsed ? 80 : 250, transition: 'margin-left 0.2s ease' }}>
        {/* Header */}
        <Header
          className="bg-card shadow-sm px-6 flex items-center justify-between fixed top-0 right-0"
          style={{
            height: 64,
            left: collapsed ? 80 : 250,
            transition: 'left 0.2s ease',
            zIndex: 100,
            width: `calc(100% - ${collapsed ? 80 : 250}px)`,
          }}
        >
          <div className="flex items-center space-x-4">
            <Button
              type="text"
              icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={() => setCollapsed(!collapsed)}
              className="text-lg"
            />
            <div>
              <h1 className="text-xl font-semibold text-foreground mb-0">
                {menuItems.find((item) => item.key === location.pathname)?.label || 'Dashboard'}
              </h1>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <Dropdown menu={profileMenu} placement="bottomRight">
              <div className="cursor-pointer flex items-center space-x-3 px-3 py-1 rounded-lg hover:bg-secondary">
                <Avatar
                  size="small"
                  src={currentUser?.avatarUrl || '/default-avatar.png'}
                  icon={<UserOutlined />}
                />

                <div className="text-sm">
                  <div className="font-medium text-foreground">{fullName || 'User'}</div>
                  <div className="text-muted-foreground">{currentUser.role}</div>
                </div>
              </div>
            </Dropdown>

          </div>
        </Header>

        {/* Content */}
        <Content className="p-6 bg-background overflow-y-auto" style={{ marginTop: 64 }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
};

export default DashboardLayout;
