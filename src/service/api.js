import axios from 'axios';


const apiClient = axios.create({
    baseURL: 'https://map.utc.ac.th/api',
    headers: {
        'ngrok-skip-browser-warning': 'true',
        'Content-Type': 'application/json',
        'Access-Control-Allow-Origin': '*' 
    },
    withCredentials: false 
});


export const fetchData = async (res) => {
    try {
        const response = await apiClient.get('/data', res);
        return response.data;
    } catch (error) {
        console.error('Error fetching data:', error);
        throw error;
    }
}


export const create_Department = async (data) => {
    await apiClient.post('/college/department', data);
    return data;
}

export const update_Department = async (id, data) => {
    await apiClient.put(`/college/department`, data);
    return data;
}

export const delete_Department = async (id) => {
    const data = await apiClient.delete(`/college/department/${id}`);
    return data;
}

export const getAll_Department = async () => {
    const data = await apiClient.get('/college/department').then(res => res.data);
    console.log(data.headers['content-type']);
    return data;
}

// export const getAll_building = async () => {
//     try {
//         const res = await apiClient.get('/building');
//         return Array.isArray(res.data.data) ? res.data.data : [];
//     } catch (e) {
//         console.error('getAll_building error:', e);
//         return [];
//     }
// };

export const getAll_building = async () => {
  const res = await apiClient.get('/building');
  return res.data.data;
};

export const getBuildingById = async (id) => {
    const res = await apiClient.get(`/building/${id}`);
    return res.data.data;
}

export const fetchDepartment = async () => {
    const res = await apiClient.get(`/college/department/`);
    return res.data.data;
}