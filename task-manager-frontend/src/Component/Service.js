import axios from "axios";
import { API_BASE_URL } from "./Const";

export const fetchEmployeesAPI = () => axios.get(`${API_BASE_URL}/employees`);
export const addEmployeeAPI = (fd) => axios.post(`${API_BASE_URL}/employees`, fd);
export const deleteEmployeeAPI = (fd) => axios.post(`${API_BASE_URL}/employees/delete`, fd);
export const updateEmployeeAPI = (fd) => axios.post(`${API_BASE_URL}/employees/update`, fd);
export const searchEmployeeAPI = (fd) => axios.post(`${API_BASE_URL}/employees/search`, fd);
