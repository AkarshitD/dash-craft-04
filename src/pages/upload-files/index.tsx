import { useEffect, useState } from "react";
import {
  Card,
  Upload,
  Button,
  Row,
  Col,
  Alert,
  Form,
  Select,
  message,
  Descriptions,
  Typography,
  Space,
  Spin,
  Divider,
  Progress,
  Tag,
  Tooltip,
} from "antd";
import {
  CloudUploadOutlined,
  CheckCircleTwoTone,
  SyncOutlined,
  CloseCircleTwoTone,
} from "@ant-design/icons";
import FileUploadServices from "@/services/common/file-upload/index.service";
import organizationservice from "@/services/superadmin/organization/index";
import { log } from "console";

const { Dragger } = Upload;
const { Title, Text } = Typography;

const ACCEPTED_EXT = [".xlsx", ".xls", ".csv", ".txt"];
const ACCEPTED_MIME = [
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "application/vnd.ms-excel",
  "text/csv",
  "text/plain",
];
const MAX_SIZE_GB = 1024 * 5;

const UploadFiles = () => {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number>(0);
  const [uploadConfig, setUploadConfig] = useState({
    organizationId: undefined,
    fileType: undefined,
  });
  const [orgs, setOrgs] = useState([]);
  const [orgsLoading, setOrgsLoading] = useState(false);
  const [uploadResult, setUploadResult] = useState<any>(null);
  const [processing, setProcessing] = useState(false);

  /** Fetch Organizations */
  const fetchOrganizations = async () => {
    setOrgsLoading(true);
    try {
      const res = await organizationservice.Organization();
      const data = res?.data?.data ?? res?.data ?? [];
      const mapped = (Array.isArray(data) ? data : []).map((o: any) => ({
        value: Number(o.id ?? o.organizationId),
        label: String(o.name ?? o.organizationName ?? "Unknown"),
      }));
      setOrgs(mapped);
    } catch {
      message.error("Failed to load organizations");
    } finally {
      setOrgsLoading(false);
    }
  };

  /** Auto-fill organization from localStorage */
  useEffect(() => {
    fetchOrganizations();

    const storedOrgId = localStorage.getItem("selectedOrganizationId");
    const storedOrg = localStorage.getItem("selectedOrganization");

    if (storedOrgId) {
      setUploadConfig((prev) => ({
        ...prev,
        organizationId: Number(storedOrgId),
      }));
    }

    if (storedOrg) {
      try {
        const parsed = JSON.parse(storedOrg);
        // message.info(`Auto-selected: ${parsed.name}`);
      } catch {
        console.warn("Failed to parse stored organization");
      }
    }
  }, []);

  /** Validate file before upload */
  const validateFile = (file: File) => {
    const sizeGB = file.size / (1024 * 1024);
    if (sizeGB > MAX_SIZE_GB) {
      message.error(`File too large. Max ${MAX_SIZE_GB}GB.`);
      return false;
    }
    const typeOk =
      ACCEPTED_MIME.includes(file.type) ||
      ACCEPTED_EXT.some((ext) => file.name.toLowerCase().endsWith(ext));
    if (!typeOk) {
      message.error(`Unsupported file type. Allowed: ${ACCEPTED_EXT.join(", ")}`);
      return false;
    }
    if (!uploadConfig.organizationId || !uploadConfig.fileType) {
      message.warning("Please select Organization and File Type first.");
      return false;
    }
    return true;
  };

  /** Upload Handler */
  const handleUpload = async (options: any) => {
    const { file, onSuccess, onError } = options;
    try {
      setIsUploading(true);
      setUploadProgress(0);
      setProcessing(true);
      setUploadResult(null);

      const form = new FormData();
      form.append("File", file);
      form.append("OrganizationId", String(uploadConfig.organizationId));
      form.append("FileType", uploadConfig.fileType);

      const res = await FileUploadServices.UploadFiles({
        bodyData: form,
        onUploadProgress: (event) => {
          if (event.total) {
            const percent = Math.round((event.loaded / event.total) * 100);
            setUploadProgress(percent);
          }
        },
      });

      // message.success("File uploaded successfully!");
      const data = res?.data ?? {};
      checkUploadStatus(data.jobId);
      setProcessing(false);
      onSuccess?.(res);
    } catch (err: any) {
      const errMsg =
        err?.response?.data?.message || err?.message || "Upload failed";
      // message.error(`❌ Upload failed: ${errMsg}`);
      setUploadResult({
        status: "Failed",
        message: errMsg,
      });
      setProcessing(false);
      onError?.(err);
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  /** Refresh Upload Status */
  const checkUploadStatus = async (jobId: string) => {
    if (!jobId) return;
    try {
      setProcessing(true);
      const res = await FileUploadServices.GetUploadFile(jobId);
      const data = res?.data;
      console.log("Status data:", res);
      if (data) {
        setUploadResult({
          fileName: data.fileName,
          tableName: data.tableName,
          jobId: data.jobId,
          status: data.status,
          message: data.errorMessage || "Status retrieved successfully.",
          organizationName: data.organizationName,
          fileType: data.fileType,
          createdAt: data.createdAt,
          completedAt: data.completedAt,
        });
       
        // message.success("Status refreshed!");
      } else {
        message.warning("No upload record found.");
      }
    } catch (err: any) {
      message.error(err?.response?.data?.message || "Failed to refresh status.");
    } finally {
      setProcessing(false);
    }
  };
  console.log(uploadResult)

  /** Status Tag */
  const getStatusTag = (status: string) => {
    switch (status) {
      case "Completed":
        return (
          <Tag icon={<CheckCircleTwoTone twoToneColor="#52c41a" />} color="success">
            Completed
          </Tag>
        );
      case "Failed":
        return (
          <Tag icon={<CloseCircleTwoTone twoToneColor="#ff4d4f" />} color="error">
            Failed
          </Tag>
        );
      default:
        return (
          <Tag icon={<SyncOutlined spin />} color="processing">
            Processing
          </Tag>
        );
    }
  };

  const isUploadDisabled =
    !uploadConfig.organizationId || !uploadConfig.fileType || processing || isUploading;

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <Title level={3} className="mb-4">
        File Upload Management
      </Title>

      <Alert
        message="Supported File Formats"
        description={`Allowed: ${ACCEPTED_EXT.join(", ")} (Max size: ${
          MAX_SIZE_GB / 1024
        }GB)`}
        type="info"
        showIcon
        className="mb-5"
      />

      {/* Step 1: Config */}
      <Card
        title="Step 1: Configure Upload Settings"
        bordered={false}
        className="mb-6 shadow-sm"
      >
        <Form
          layout="vertical"
          onValuesChange={(v) => setUploadConfig({ ...uploadConfig, ...v })}
          initialValues={uploadConfig}
          key={uploadConfig.organizationId}
        >
          <Row gutter={16}>
            <Col xs={24} md={12}>
              <Form.Item
                name="organizationId"
                label="Organization"
                rules={[{ required: true, message: "Please select an organization" }]}
              >
                <Select
                  placeholder="Select Organization"
                  options={orgs}
                  loading={orgsLoading}
                  allowClear={!uploadConfig.organizationId}
                  showSearch
                  disabled={!!uploadConfig.organizationId}
                />
              </Form.Item>
            </Col>
            <Col xs={24} md={12}>
              <Form.Item
                name="fileType"
                label="File Type"
                rules={[{ required: true, message: "Please select file type" }]}
              >
                <Select
                  placeholder="Select Type"
                  options={[
                    { value: "835", label: "835 (Remittance)" },
                    { value: "837", label: "837 (Claims)" },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>
        </Form>
      </Card>

      <Divider />

      {/* Step 2: Upload */}
      <Card
        title="Step 2: Upload Your File"
        bordered={false}
        className="mb-6 shadow-sm"
      >
        <Tooltip
          title={
            isUploadDisabled
              ? "Please fill the Organization and File Type fields above first."
              : ""
          }
          placement="top"
        >
          <div style={{ pointerEvents: isUploadDisabled ? "none" : "auto" }}>
            <Dragger
              multiple={false}
              maxCount={1}
              accept={ACCEPTED_EXT.join(",")}
              beforeUpload={(file) => {
                const isValid = validateFile(file);
                if (isValid) (file as any).uid = Date.now().toString();
                return isValid;
              }}
              customRequest={handleUpload}
              disabled={isUploadDisabled}
              style={{
                background: "#fafafa",
                borderRadius: 8,
                opacity: isUploadDisabled ? 0.6 : 1,
              }}
            >
              {isUploading ? (
                <>
                  <p className="ant-upload-drag-icon">
                    <CloudUploadOutlined style={{ fontSize: 40, color: "#1677ff" }} />
                  </p>
                  <Progress
                    percent={uploadProgress}
                    status="active"
                    strokeColor={{ from: "#108ee9", to: "#87d068" }}
                  />
                  <Text type="secondary">Uploading file...</Text>
                </>
              ) : (
                <>
                  <p className="ant-upload-drag-icon">
                    <CloudUploadOutlined style={{ fontSize: 48, color: "#1677ff" }} />
                  </p>
                  <p className="ant-upload-text">Click or drag file here to upload</p>
                  <p className="ant-upload-hint">
                    Please ensure configuration is set before uploading.
                  </p>
                </>
              )}
            </Dragger>
          </div>
        </Tooltip>
      </Card>

      <Divider />

      {/* Step 3: Upload Result */}
      {uploadResult && (
        <Card
          title="Step 3: Upload Result"
          bordered={false}
          className="shadow-sm"
          extra={
            uploadResult.jobId && (
              <Button
                icon={<SyncOutlined spin={processing} />}
                type="primary"
                onClick={() => checkUploadStatus(uploadResult.jobId)}
              >
                Refresh Status
              </Button>
            )
          }
        >
          <Space direction="vertical" style={{ width: "100%" }}>
            {uploadResult.status === "Completed" && (
              <CheckCircleTwoTone twoToneColor="#52c41a" style={{ fontSize: 30 }} />
            )}
            {uploadResult.status === "Failed" && (
              <CloseCircleTwoTone twoToneColor="#ff4d4f" style={{ fontSize: 30 }} />
            )}
            {uploadResult.status === "Processing" && (
              <Spin
                indicator={<SyncOutlined spin style={{ fontSize: 30 }} />}
                tip="Processing file..."
              />
            )}

            <Descriptions bordered column={1} size="small">
              <Descriptions.Item label="File Name">
                {uploadResult.fileName || "-"}
              </Descriptions.Item>
              <Descriptions.Item label="Table Name">
                {uploadResult.tableName || "-"}
              </Descriptions.Item>
              <Descriptions.Item label="Job ID">
                {uploadResult.jobId || "-"}
              </Descriptions.Item>
              <Descriptions.Item label="Status">
                {getStatusTag(uploadResult.status)}
              </Descriptions.Item>
              <Descriptions.Item label="Message">
                {uploadResult.message || "-"}
              </Descriptions.Item>
              <Descriptions.Item label="Organization">
                {uploadResult.organizationName || "-"}
              </Descriptions.Item>
              <Descriptions.Item label="File Type">
                {uploadResult.fileType || "-"}
              </Descriptions.Item>
              <Descriptions.Item label="Created At">
                {uploadResult.createdAt
                  ? new Date(uploadResult.createdAt).toLocaleString()
                  : "-"}
              </Descriptions.Item>
              <Descriptions.Item label="Completed At">
                {uploadResult.completedAt
                  ? new Date(uploadResult.completedAt).toLocaleString()
                  : "-"}
              </Descriptions.Item>
            </Descriptions>
          </Space>
        </Card>
      )}
    </div>
  );
};

export default UploadFiles;
