const constants = {
    // Base URLs
    BASE_URL: process.env.BASE_URL || "http://localhost:7100/",

    PROFILE_IMAGE: "profile_images/",
    PRODUCTS_IMAGE: "products_image/",
    S3_BASE_URL:  process.env.SE_URL,

    // Response Codes
    HTTP_STATUS: {
        SUCCESS: 200,
        CREATED: 201,
        BAD_REQUEST: 400,
        UNAUTHORIZED: 401,
        FORBIDDEN: 403,
        NO_DATA_FOUND: 404,
        CONFLICT: 409,
        UNPROCESSABLE_ENTITY: 422,
        INTERNAL_SERVER_ERROR: 500,
        BAD_GATEWAY: 502,
        SERVICE_UNAVAILABLE: 503,
        GATEWAY_TIMEOUT: 504,
        TOO_MANY_REQUEST:429
    },

    // Error Types
    ERROR_TYPES: {
        VALIDATION_ERROR: 'VALIDATION_ERROR',
        AUTHENTICATION_ERROR: 'AUTHENTICATION_ERROR',
        AUTHORIZATION_ERROR: 'AUTHORIZATION_ERROR',
        NOT_FOUND_ERROR: 'NOT_FOUND_ERROR',
        DUPLICATE_ERROR: 'DUPLICATE_ERROR',
        SERVER_ERROR: 'SERVER_ERROR'
    },

    // User Types
    USER_TYPE: {
        USER: 'user',
        },

    // Login Types
    LOGIN_TYPE: {
        STANDARD: 's',
        FACEBOOK: 'f',
        GOOGLE: 'g',
   },

    // Artist Status
    STATUS: {
        PENDING: 'pending',
        APPROVED: 'approved',
        REJECTED: 'rejected'
    }
};

module.exports = constants;