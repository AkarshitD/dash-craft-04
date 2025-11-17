import { FILEUPLOAD } from '@/api-endpoints';
import APIrequest from '@/services/axios';
import { AxiosProgressEvent } from 'axios';

type UploadArgs = {
  bodyData: FormData;
  onUploadProgress?: (event: AxiosProgressEvent) => void;
};

const FileUploadServices = {
  UploadFiles: async ({ bodyData, onUploadProgress }: UploadArgs) => {
    try {
      const base = FILEUPLOAD.UPLOAD_FILE();

      const res = await APIrequest({
        url: base.url,
        method: base.method || 'POST',
        bodyData,
        onUploadProgress, // ✅ Progress now works
      });

      return res;
    } catch (error) {
      console.error('[FileUploadServices.UploadFiles] Error:', error);
      throw error;
    }
  },

      FileHistory: async () => {
        try {
            const payload = {
                ...FILEUPLOAD.GET_HISTORY(),
            };
            const res = await APIrequest(payload);
            return res;
        } catch (error) {
            throw error;
        }
    },
       GetUploadFile: async (jobId: string) => {
        try {
            const payload = {
                ...FILEUPLOAD.GET_UPLOAD_FILE(jobId),
            };
            const res = await APIrequest(payload);
            return res;
        } catch (error) {
            throw error;
        }
    },

   
};
 



export default FileUploadServices;
