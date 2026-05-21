let students = JSON.parse(localStorage.getItem('sms_students') || '[]');
let editId = null;

document.getElementById('att-date').textContent = new Date().toLocaleDateString('en-IN', { day:'numeric', month:'long', year:'numeric' });

function showTab(tab, el) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.getElementById('tab-' + tab).classList.add('active');
  el.classList.add('active');
  if (tab === 'dashboard') renderDashboard();
  if (tab === 'students') renderStudents();
  if (tab === 'attendance') renderAttendance();
}

function getGrade(marks) {
  if (marks >= 75) return { label:'Pass', cls:'pass' };
  if (marks >= 50) return { label:'Avg',  cls:'avg'  };
  return { label:'Fail', cls:'fail' };
}

function submitStudent() {
  const name    = document.getElementById('f-name').value.trim();
  const roll    = document.getElementById('f-roll').value.trim();
  const cls     = document.getElementById('f-class').value;
  const marks   = parseFloat(document.getElementById('f-marks').value);
  const contact = document.getElementById('f-contact').value.trim();
  if (!name || !roll || isNaN(marks)) { alert('Please fill name, roll no, and marks.'); return; }
  if (editId) {
    students = students.map(s => s.id === editId ? { ...s, name, roll, cls, marks, contact } : s);
    editId = null;
    document.getElementById('form-title').textContent = '➕ Add New Student';
  } else {
    students.push({ id: Date.now(), name, roll, cls, marks, contact, attendance: { present:0, total:0 } });
  }
  save(); clearForm(); alert('Student saved!');
}

function clearForm() { ['f-name','f-roll','f-marks','f-contact'].forEach(id => document.getElementById(id).value = ''); }

function deleteStudent(id) {
  if (!confirm('Delete this student?')) return;
  students = students.filter(s => s.id !== id);
  save(); renderStudents(); renderDashboard();
}

function editStudent(id) {
  const s = students.find(st => st.id === id); if (!s) return;
  editId = id;
  document.getElementById('f-name').value    = s.name;
  document.getElementById('f-roll').value    = s.roll;
  document.getElementById('f-class').value   = s.cls;
  document.getElementById('f-marks').value   = s.marks;
  document.getElementById('f-contact').value = s.contact || '';
  document.getElementById('form-title').textContent = '✏️ Edit Student';
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  document.getElementById('tab-add').classList.add('active');
  document.querySelectorAll('.tab')[1].classList.add('active');
}

function markAttendance(id, type) {
  students = students.map(s => {
    if (s.id !== id) return s;
    const att = s.attendance || { present:0, total:0 };
    att.total += 1;
    if (type === 'present') att.present += 1;
    return { ...s, attendance: att };
  });
  save(); renderAttendance();
}

function save() { localStorage.setItem('sms_students', JSON.stringify(students)); }

function renderDashboard() {
  document.getElementById('total-students').textContent = students.length;
  document.getElementById('pass-count').textContent = students.filter(s => s.marks >= 50).length;
  const avgM = students.length ? (students.reduce((a,s) => a+s.marks, 0) / students.length).toFixed(1) : 0;
  document.getElementById('avg-marks').textContent = avgM + '%';
  const atts = students.filter(s => s.attendance && s.attendance.total > 0);
  const avgA = atts.length ? (atts.reduce((a,s) => a+(s.attendance.present/s.attendance.total*100), 0) / atts.length).toFixed(0) : 0;
  document.getElementById('avg-att').textContent = avgA + '%';
  const top = [...students].sort((a,b) => b.marks - a.marks).slice(0,3);
  const el  = document.getElementById('top-students');
  if (!top.length) { el.innerHTML = '<div class="empty">No students yet.</div>'; return; }
  el.innerHTML = top.map((s,i) => `
    <div class="student-card">
      <div class="avatar">${['🥇','🥈','🥉'][i]}</div>
      <div class="s-info"><div class="s-name">${s.name}</div><div class="s-sub">${s.cls} · Roll ${s.roll}</div></div>
      <div class="s-right"><span class="badge ${getGrade(s.marks).cls}">${s.marks}%</span></div>
    </div>`).join('');
}

function renderStudents() {
  const q = document.getElementById('search').value.toLowerCase();
  const filtered = students.filter(s => s.name.toLowerCase().includes(q) || s.roll.includes(q));
  const el = document.getElementById('student-list');
  if (!filtered.length) { el.innerHTML = '<div class="empty">No students found.</div>'; return; }
  el.innerHTML = filtered.map(s => {
    const g = getGrade(s.marks);
    const initials = s.name.split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2);
    return `
    <div class="student-card">
      <div class="avatar">${initials}</div>
      <div class="s-info">
        <div class="s-name">${s.name}</div>
        <div class="s-sub">${s.cls} · Roll ${s.roll}${s.contact?' · '+s.contact:''}</div>
      </div>
      <div class="s-right">
        <span class="badge ${g.cls}">${g.label}</span>
        <div class="grade-num">${s.marks}%</div>
        <div class="action-btns">
          <button class="act-btn edit" onclick="editStudent(${s.id})">Edit</button>
          <button class="act-btn del"  onclick="deleteStudent(${s.id})">Del</button>
        </div>
      </div>
    </div>`;
  }).join('');
}

function renderAttendance() {
  const el = document.getElementById('att-list');
  if (!students.length) { el.innerHTML = '<div class="empty">No students added yet.</div>'; return; }
  el.innerHTML = students.map(s => {
    const att   = s.attendance || { present:0, total:0 };
    const pct   = att.total > 0 ? Math.round(att.present / att.total * 100) : 0;
    const color = pct >= 75 ? '#059669' : pct >= 50 ? '#d97706' : '#dc2626';
    return `
    <div class="att-card">
      <div class="att-row">
        <span class="att-name">${s.name} <span style="font-size:0.75rem;color:var(--muted)">(Roll ${s.roll})</span></span>
        <span class="att-pct" style="color:${color}">${pct}%</span>
      </div>
      <div class="att-bar-wrap"><div class="att-bar-fill" style="width:${pct}%;background:${color}"></div></div>
      <div style="font-size:0.72rem;color:var(--muted);margin-top:5px">${att.present}/${att.total} days present</div>
      <div class="att-btns">
        <button class="att-btn present" onclick="markAttendance(${s.id},'present')">✅ Present</button>
        <button class="att-btn absent"  onclick="markAttendance(${s.id},'absent')">❌ Absent</button>
      </div>
    </div>`;
  }).join('');
}

renderDashboard();
