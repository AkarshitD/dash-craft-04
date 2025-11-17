import { defineAPIConfig } from '@/utils/common';

const FILEUPLOAD = defineAPIConfig({

      UPLOAD_FILE: () => ({
            url: `/api/FileUpload/upload`,
            method: 'POST',
      }),
    
      GET_HISTORY: () => ({
            url: `/api/FileUpload/get-file-upload-history`,
            method: "GET"
      }),

      GET_UPLOAD_FILE: (jobId: string) => ({
            url: `/api/FileUpload/get-file-upload-history-by-jobId?JobId=${jobId}`,
            method: "GET"
      }),

});

export default FILEUPLOAD;