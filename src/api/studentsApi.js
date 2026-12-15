import axiosClient from './axiosClient';

export async function getStudents({ page = 0, size = 10, sort = 'id,asc' } = {}) {
  const response = await axiosClient.get('/api/v1/students', {
    params: { page, size, sort },
  });
  return response.data; // PageStudentResponse
}

export async function getStudentById(id) {
  const response = await axiosClient.get(`/api/v1/students/${id}`);
  return response.data; // StudentResponse
}

export async function createStudent(payload) {
  const response = await axiosClient.post('/api/v1/students', payload);
  return response.data; // StudentResponse
}

export async function updateStudent(id, payload) {
  const response = await axiosClient.put(`/api/v1/students/${id}`, payload);
  return response.data; // StudentResponse
}

export async function deleteStudent(id) {
  await axiosClient.delete(`/api/v1/students/${id}`);
}

export async function searchStudentsByName(name) {
  const response = await axiosClient.get('/api/v1/students/search', {
    params: { name },
  });
  return response.data; // StudentResponse[]
}

export async function findStudentByEmail(email) {
  const response = await axiosClient.get('/api/v1/students/by-email', {
    params: { email },
  });
  return response.data; // StudentResponse
}

export async function filterStudentsOlderThan(age) {
  const response = await axiosClient.get('/api/v1/students/filter/older-than', {
    params: { age },
  });
  return response.data; // StudentResponse[]
}
