import api from './index'

const unwrap = (res) => {
  const d = res.data
  if (Array.isArray(d)) return { data: d }
  if (d && Array.isArray(d.data)) return { data: d.data }
  return { data: d }
}

export const authApi = {
  loginAdmin: (data) => api.post('/auth/login/admin', data),
}

export const usersApi = {
  getAll: () => api.get('/users').then(unwrap),
  getOne: (id) => api.get(`/users/${id}`),
  create: (data) => api.post('/users', data),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`),
}

export const teachersApi = {
  getAll: () => api.get('/teachers/all').then(unwrap),
  getOne: (id) => api.get(`/teachers/${id}`),
  create: (data) => api.post('/teachers', data),
  update: (id, data) => api.put(`/teachers/${id}`, data),
  delete: (id) => api.delete(`/teachers/${id}`),
}

export const studentsApi = {
  getAll: () => api.get('/students/all').then(unwrap),
  getOne: (id) => api.get(`/students/${id}`),
  create: (data) => api.post('/students', data),
  update: (id, data) => api.put(`/students/${id}`, data),
  delete: (id) => api.delete(`/students/${id}`),
}

export const coursesApi = {
  getAll: () => api.get('/course/all').then(unwrap),
  getOne: (id) => api.get(`/course/${id}`),
  create: (data) => api.post('/course', data),
  update: (id, data) => api.put(`/course/${id}`, data),
  delete: (id) => api.delete(`/course/${id}`),
}

export const roomsApi = {
  getAll: () => api.get('/rooms/all').then(unwrap),
  getOne: (id) => api.get(`/rooms/${id}`),
  create: (data) => api.post('/rooms', data),
  update: (id, data) => api.put(`/rooms/${id}`, data),
  delete: (id) => api.delete(`/rooms/${id}`),
}

export const groupsApi = {
  getAll: () => api.get('/groups/all').then(unwrap),
  getOne: (id) => api.get(`/groups/${id}`),
  create: (data) => api.post('/groups', data),
  update: (id, data) => api.put(`/groups/${id}`, data),
  delete: (id) => api.delete(`/groups/${id}`),
  getStudents: (groupId) => api.get(`/groups/students/${groupId}`).then(unwrap),
  getLessons: (groupId) => api.get(`/groups/lesson/${groupId}`).then(unwrap),
}

export const studentGroupApi = {
  create: (data) => api.post('/student-group', data),
  delete: (id) => api.delete(`/student-group/${id}`),
}

export const lessonsApi = {
  getByGroup: (groupId) => api.get(`/lessons/${groupId}`).then(unwrap),
  create: (data) => api.post('/lessons', data),
  update: (id, data) => api.put(`/lessons/${id}`, data),
  delete: (id) => api.delete(`/lessons/${id}`),
}

export const attendanceApi = {
  getByLesson: (lessonId) => api.get(`/attendance/${lessonId}`).then(unwrap),
  create: (data) => api.post('/attendance', data),
}

export const homeworkApi = {
  getByGroup: (groupId) => api.get(`/homework/group/${groupId}`).then(unwrap),
  getOne: (id) => api.get(`/homework/${id}`),
  create: (data) => api.post('/homework', data),
  update: (id, data) => api.put(`/homework/${id}`, data),
  delete: (id) => api.delete(`/homework/${id}`),
}

export const homeworkResultApi = {
  getAll: () => api.get('/homework-result/all').then(unwrap),
  create: (data) => api.post('/homework-result', data),
  update: (id, data) => api.put(`/homework-result/${id}`, data),
  delete: (id) => api.delete(`/homework-result/${id}`),
}
