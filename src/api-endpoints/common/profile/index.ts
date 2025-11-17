import { defineAPIConfig } from "@/utils/common";

const PROFILE = defineAPIConfig({
    GET_PROFILE: () => ({
        url: `api/User/get-self-profile`,
        method: "GET"
    }),
    
    UPDATE_PROFILE: ({
        url: `/api/User/update-self-profile`,
        method: "PUT"
    }),

    UPLOAD_PROFILE_PIC: () => ({
        url: `auth/api/profile/photo`,
        method: "POST"
    }),
    
    REMOVE_PROFILE_PIC: () => ({
        url: `auth/api/profile/photo`,
        method: "DELETE"
    }),

    GET_ALL_USERS: () => ({
        url: 'api/User/all-users',
        method: "GET"
    }),

    GET_USER_BY_CREATOR: () => ({
        url: 'api/User/by-creator',
        method: "GET"
    }),
    


})

export default PROFILE