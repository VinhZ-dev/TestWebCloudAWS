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
const exportButton = document.getElementById('exportButton');
const formTitle = document.getElementById('formTitle');

let employees = [];
let editingId = null;
let departmentChart = null;
let statusChart = null;
let salaryChart = null;

async function fetchEmployees() {
  const response = await fetch('/api/employees');
  employees = await response.json();
  renderEmployees();
}

function renderCharts() {
  // Department chart
  const deptData = {};
  employees.forEach(emp => {
    deptData[emp.department] = (deptData[emp.department] || 0) + 1;
  });
  const deptLabels = Object.keys(deptData);
  const deptValues = Object.values(deptData);

  if (departmentChart) departmentChart.destroy();
  departmentChart = new Chart(document.getElementById('departmentChart'), {
    type: 'pie',
    data: {
      labels: deptLabels,
      datasets: [{
        data: deptValues,
        backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF'],
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { position: 'bottom' }
      }
    }
  });

  // Status chart
  const active = employees.filter(emp => emp.status === 'Active').length;
  const inactive = employees.filter(emp => emp.status !== 'Active').length;

  if (statusChart) statusChart.destroy();
  statusChart = new Chart(document.getElementById('statusChart'), {
    type: 'doughnut',
    data: {
      labels: ['Đang làm việc', 'Nghỉ việc'],
      datasets: [{
        data: [active, inactive],
        backgroundColor: ['#4BC0C0', '#FF6384'],
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { position: 'bottom' }
      }
    }
  });

  // Salary chart
  const salaryData = {};
  employees.forEach(emp => {
    if (!salaryData[emp.department]) salaryData[emp.department] = [];
    if (emp.salary > 0) salaryData[emp.department].push(emp.salary);
  });
  const salaryLabels = Object.keys(salaryData);
  const salaryValues = salaryLabels.map(dept => {
    const salaries = salaryData[dept];
    return salaries.length > 0 ? salaries.reduce((a, b) => a + b, 0) / salaries.length : 0;
  });

  if (salaryChart) salaryChart.destroy();
  salaryChart = new Chart(document.getElementById('salaryChart'), {
    type: 'bar',
    data: {
      labels: salaryLabels,
      datasets: [{
        label: 'Lương trung bình (VNĐ)',
        data: salaryValues,
        backgroundColor: '#36A2EB',
      }]
    },
    options: {
      responsive: true,
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: function(value) {
              return new Intl.NumberFormat('vi-VN').format(value);
            }
          }
        }
      }
    }
  });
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
      <td>${emp.salary ? new Intl.NumberFormat('vi-VN').format(emp.salary) + ' VNĐ' : '-'}</td>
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

  renderCharts();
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
    salary: parseFloat(document.getElementById('salary').value) || 0,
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
  document.getElementById('salary').value = employee.salary;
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

function exportToCSV() {
  const headers = ['Họ tên', 'Chức vụ', 'Phòng ban', 'Email', 'Điện thoại', 'Vị trí', 'Lương', 'Ngày vào', 'Trạng thái'];
  const rows = employees.map(emp => [
    emp.full_name,
    emp.position,
    emp.department,
    emp.email,
    emp.phone || '',
    emp.location || '',
    emp.salary || 0,
    emp.hired_at,
    emp.status === 'Active' ? 'Đang làm việc' : 'Nghỉ việc'
  ]);

  const csvContent = [headers, ...rows].map(row => row.map(field => `"${field}"`).join(',')).join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = 'nhan_vien.csv';
  link.click();
}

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
exportButton.addEventListener('click', exportToCSV);

fetchEmployees();
