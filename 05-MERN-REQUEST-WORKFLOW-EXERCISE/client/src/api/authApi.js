import axiosClient from './axiosClient'
export const registerUser = async(formData) =>{
    const response = await axiosClient.post('/auth/register', formData)
    return response.data
}
export const loginUser = async(credentials) =>{
    const response = await axiosClient.post('/auth/login', credentials)
    return response.data
}
export const getMe = async(config)=>{
    const response = await axiosClient.get('/auth/me', config)
    return response.data
}
export const logoutUser = async() =>{
    const response = await axiosClient.post('/auth/logout')
    return response.data
}
