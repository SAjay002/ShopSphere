import api from "../configs/api.jsx"

const registerApi = async (credentials) => {
    try {
        console.log(credentials);
        const { data } = await api.post('/Auth/register', credentials);
        return data;
    }
    catch (error) {
        throw error;
    }
}

const loginApi = async (credentials) => {
    try {
        const { data } = await api.post('/Auth/login', credentials);
        return data;
    }
    catch (error) {
        throw error;
    }
}

const logoutApi = async (credentials) => {
    try {
        console.log(credentials)
        const { data } = await api.post('/Auth/logout', { email: credentials });
        return data;
    }
    catch (error) {
        throw error;
    }
}

const whoamiApi = async () => {
    try {
        const { data } = await api.get('/Auth/whoami');
        return data;
    }
    catch (error) {
        throw error;
    }
}

const refreshTokenApi = async () => {
    try {
        const { data } = await api.post('Auth/refresh-token​');
        return data;
    }
    catch (error) {
        console.log(error);
    }
}

const sellerIdApi = async (id) => {
    try {
        const { data } = await api.get(`Auth/sellerDetails?id=${id}`);
        return data;
    }
    catch (error) {
        throw error;
    }
}

const updateAddresApi = async (credentials) => {
    try {
        const { data } = await api.put('Auth/updateAddress', credentials);
        return data;
    }
    catch (error) {
        throw error;
    }
}

const sendForgotPasswordOtpApi = async (credentials) => {
    try {
        const { data } = await api.post('/Auth/forgot-password/otp', { email: credentials });
        return data;
    }
    catch (error) {
        throw error;
    }
}

const resetPasswordWithOtpApi = async (credentials) => {
    try {
        const { data } = await api.post('/Auth/forgot-password/reset-with-otp', credentials);
        return data;
    }
    catch (error) {
        throw error;
    }
}

const sendOtpApi = async (email) => 
{
    try 
    {
        const { data } = await api.post(`/Auth/sendotp?email=${email}`);
        return data;
    }
    catch (error) 
    {
        throw error;
    }
};

const verifyOtpApi = async (credentials) => {
    try {
        const { data } = await api.post('/Auth/verifyotp', credentials);
        return data;
    }
    catch (error) {
        throw error;
    }
}

export {
    registerApi, loginApi, logoutApi, whoamiApi, refreshTokenApi, sellerIdApi, updateAddresApi
    , sendForgotPasswordOtpApi, resetPasswordWithOtpApi, sendOtpApi, verifyOtpApi
}
