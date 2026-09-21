// Get a useful error message from an Axios error
export const getApiErrorMessage = (
    error,
    fallback = "Something went wrong"
) => {
    const response = error.response?.data;

    // Return backend validation errors when available
    if (response?.errors?.length > 0) {
        return response.errors[0].msg;
    }

    // Return the normal backend message
    if (response?.message) {
        return response.message;
    }

    // Return fallback when no useful message exists
    return fallback;
};