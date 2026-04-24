const formPanel = document.getElementById('formPanel');
const openFormButton = document.getElementById('openFormButton');
const closeFormButton = document.getElementById('closeFormButton');
const clearFormButton = document.getElementById('clearFormButton');
const employeeForm = document.getElementById('employeeForm');
const employeeTableBody = document.getElementById('employeeTableBody');
const totalCount = document.getElementById('totalCount');
const activeCount = document.getElementById('activeCount');
const inactiveCount = document.getElementById('inactiveCount');
const searchInput = document.getElementById('searchInput');
const departmentFilter = document.getElementById('departmentFilter');
const statusFilter = document.getElementById('statusFilter');
const formTitle = document.getElementById('formTitle');

let employees = [];
let editingId = null;

async function fetchEmployees() {
  const response = await fetch('/api/employees');
  employees = await response.json();
  renderEmployees();
}

function renderEmployees() {
  const query = searchInput.value.trim().toLowerCase();
  const department = departmentFilter.value;
  const status = statusFilter.value;

  const filtered = employees.filter(emp => {
    const searchText = `${emp.full_name} ${emp.position} ${emp.department}`.toLowerCase();
    const matchesSearch = searchText.includes(query);
    const matchesDepartment = department ? emp.department === department : true;
    const matchesStatus = status ? emp.status === status : true;
    return matchesSearch && matchesDepartment && matchesStatus;
  });

  employeeTableBody.innerHTML = filtered.map(emp => `
    <tr>
      <td>${emp.full_name}</td>
      <td>${emp.position}</td>
      <td>${emp.department}</td>
      <td>${emp.email}</td>
      <td>${emp.phone || '-'}</td>
      <td>${emp.location || '-'}</td>
      <td>${emp.hired_at}</td>
      <td><span class="status-chip ${emp.status === 'Active' ? 'status-active' : 'status-inactive'}">${emp.status === 'Active' ? 'Đang làm việc' : 'Nghỉ việc'}</span></td>
      <td>
        <div class="action-buttons">
          <button class="edit-btn" onclick="editEmployee(${emp.id})">Sửa</button>
          <button class="delete-btn" onclick="deleteEmployee(${emp.id})">Xóa</button>
        </div>
      </td>
    </tr>
  `).join('');

  totalCount.textContent = employees.length;
  activeCount.textContent = employees.filter(emp => emp.status === 'Active').length;
  inactiveCount.textContent = employees.filter(emp => emp.status !== 'Active').length;
}

function openForm() {
  formPanel.classList.add('active');
}

function closeForm() {
  formPanel.classList.remove('active');
  resetForm();
}

function resetForm() {
  editingId = null;
  formTitle.textContent = 'Thêm nhân viên mới';
  employeeForm.reset();
  document.getElementById('status').value = 'Active';
  document.getElementById('employeeId').value = '';
}

async function submitForm(event) {
  event.preventDefault();
  const payload = {
    full_name: document.getElementById('fullName').value.trim(),
    position: document.getElementById('position').value.trim(),
    department: document.getElementById('department').value.trim(),
    email: document.getElementById('email').value.trim(),
    phone: document.getElementById('phone').value.trim(),
    location: document.getElementById('location').value.trim(),
    hired_at: document.getElementById('hiredAt').value,
    status: document.getElementById('status').value,
  };

  const url = editingId ? `/api/employees/${editingId}` : '/api/employees';
  const method = editingId ? 'PUT' : 'POST';

  try {
    const response = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const error = await response.json();
      alert(error.error || 'Đã có lỗi xảy ra');
      return;
    }

    await fetchEmployees();
    closeForm();
  } catch (error) {
    alert('Lỗi kết nối với máy chủ. Vui lòng thử lại.');
  }
}

window.editEmployee = async function (id) {
  const employee = employees.find(emp => emp.id === id);
  if (!employee) return;

  editingId = id;
  formTitle.textContent = 'Cập nhật nhân viên';
  openForm();
  document.getElementById('employeeId').value = id;
  document.getElementById('fullName').value = employee.full_name;
  document.getElementById('position').value = employee.position;
  document.getElementById('department').value = employee.department;
  document.getElementById('email').value = employee.email;
  document.getElementById('phone').value = employee.phone;
  document.getElementById('location').value = employee.location;
  document.getElementById('hiredAt').value = employee.hired_at;
  document.getElementById('status').value = employee.status;
};

window.deleteEmployee = async function (id) {
  if (!confirm('Bạn có chắc muốn xóa nhân viên này?')) return;

  try {
    await fetch(`/api/employees/${id}`, { method: 'DELETE' });
    await fetchEmployees();
  } catch (error) {
    alert('Xóa thất bại. Vui lòng thử lại.');
  }
};

openFormButton.addEventListener('click', () => {
  resetForm();
  openForm();
});
closeFormButton.addEventListener('click', closeForm);
clearFormButton.addEventListener('click', resetForm);
employeeForm.addEventListener('submit', submitForm);
searchInput.addEventListener('input', renderEmployees);
departmentFilter.addEventListener('change', renderEmployees);
statusFilter.addEventListener('change', renderEmployees);

fetchEmployees();
