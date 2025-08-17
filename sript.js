let users = JSON.parse(localStorage.getItem("users") || "{}");
let coupons = JSON.parse(localStorage.getItem("coupons") || "{}");
let tasks = JSON.parse(localStorage.getItem("tasks") || "[]");
let submissions = JSON.parse(localStorage.getItem("submissions") || "[]");
let currentUser = null;

// ===== USER FUNCTIONS =====
function signup() {
  let u = document.getElementById("signup-username").value;
  let p = document.getElementById("signup-password").value;
  if (!u || !p) return alert("Fill all fields");
  if (users[u]) return alert("User already exists");
  users[u] = { pass:p, active:false, task:0, ref:0 };
  localStorage.setItem("users", JSON.stringify(users));
  alert("Signup successful. Please login.");
}

function login() {
  let u = document.getElementById("login-username").value;
  let p = document.getElementById("login-password").value;
  if (!users[u] || users[u].pass !== p) return alert("Invalid login");
  currentUser = u;
  document.getElementById("auth-section").style.display="none";
  document.getElementById("dashboard").style.display="block";
  renderDashboard();
}

function renderDashboard() {
  let u = users[currentUser];
  document.getElementById("user-name").innerText=currentUser;
  document.getElementById("user-status").innerText=u.active?"Active":"Inactive";
  document.getElementById("task-balance").innerText=u.task;
  document.getElementById("ref-balance").innerText=u.ref;

  let list = document.getElementById("task-list");
  list.innerHTML="";
  tasks.forEach((t,i)=>{
    list.innerHTML += `
      <div class="card">
        <p>${t}</p>
        <input type="file" id="proof-${i}" accept="image/*">
        <button onclick="submitProof(${i})">Submit Proof</button>
      </div>`;
  });
}

function activate() {
  let code = document.getElementById("coupon-input").value;
  if (coupons[code]) {
    users[currentUser].active = true;
    delete coupons[code];
    localStorage.setItem("users", JSON.stringify(users));
    localStorage.setItem("coupons", JSON.stringify(coupons));
    alert("Account activated!");
    renderDashboard();
  } else {
    alert("Invalid or used coupon");
  }
}

function submitProof(taskIndex) {
  if (!users[currentUser].active) return alert("Activate account first!");
  let file = document.getElementById("proof-"+taskIndex).files[0];
  if (!file) return alert("Upload an image");
  let reader = new FileReader();
  reader.onload = function(e) {
    submissions.push({ user:currentUser, task:tasks[taskIndex], proof:e.target.result });
    localStorage.setItem("submissions", JSON.stringify(submissions));
    alert("Proof submitted!");
  }
  reader.readAsDataURL(file);
}

function withdraw(type) {
  let u = users[currentUser];
  if (type==="task" && u.task>=12000) {
    alert("Task withdrawal request sent!");
    u.task=0;
  } else if (type==="ref" && u.ref>=500) {
    alert("Referral withdrawal request sent!");
    u.ref=0;
  } else {
    alert("Not enough balance.");
  }
  localStorage.setItem("users", JSON.stringify(users));
  renderDashboard();
}

// ===== ADMIN FUNCTIONS =====
function adminLogin() {
  let pass=document.getElementById("admin-pass").value;
  if (pass!=="admin123") return alert("Wrong password");
  document.getElementById("admin-login").style.display="none";
  document.getElementById("admin-area").style.display="block";
  renderSubmissions();
}

function createTask() {
  let t=document.getElementById("task-title").value;
  if (!t) return;
  tasks.push(t);
  localStorage.setItem("tasks", JSON.stringify(tasks));
  alert("Task added!");
}

function createCoupon() {
  let c=document.getElementById("coupon-code").value;
  if (!c) return;
  coupons[c]=true;
  localStorage.setItem("coupons", JSON.stringify(coupons));
  alert("Coupon created: "+c);
}

function renderSubmissions() {
  let div=document.getElementById("submissions");
  div.innerHTML="";
  if (submissions.length===0) { div.innerHTML="<p>No submissions yet.</p>"; return; }
  submissions.forEach((s,i)=>{
    div.innerHTML += `
      <div class="card">
        <p><b>User:</b> ${s.user} <br><b>Task:</b> ${s.task}</p>
        <img src="${s.proof}" class="proof" onclick="window.open('${s.proof}')">
        <button onclick="approve(${i})">Approve</button>
        <button onclick="reject(${i})">Reject</button>
      </div>`;
  });
}

function approve(i) {
  let s=submissions[i];
  users[s.user].task += 800;
  submissions.splice(i,1);
  localStorage.setItem("users", JSON.stringify(users));
  localStorage.setItem("submissions", JSON.stringify(submissions));
  alert("Approved: ₦800 added to "+s.user);
  renderSubmissions();
}

function reject(i) {
  submissions.splice(i,1);
  localStorage.setItem("submissions", JSON.stringify(submissions));
  alert("Submission rejected");
  renderSubmissions();
}
