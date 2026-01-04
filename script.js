toLocaleString()} د.ع</b></div>
        <div class="m-row"><span>الوزن الحالي:</span><b>${m.weight || '0'} كغم</b></div>
        <div class="m-row"><span>تاريخ الانتهاء:</span><b>${new Date(m.expiry).toLocaleDateString('ar-EG')}</b></div>
    `;
    document.getElementById('infoModal').style.display = 'flex';
}

function renew(id) {
    const m = members.find(x => x.id === id);
    const p = prompt("مبلغ التجديد لهذا الشهر:", "25000");
    if(p) {
        m.price = parseFloat(p);
        const base = m.expiry > new Date().getTime() ? m.expiry : new Date().getTime();
        m.expiry = base + (30 * 24 * 60 * 60 * 1000);
        save(); render();
    }
}

function addDraw() {
    const p = document.getElementById('drawPerson').value;
    const a = document.getElementById('drawAmount').value;
    if(!a) return alert("دخل المبلغ!");
    const now = new Date();
    finance.draws.unshift({ p, a: a, t: now.toLocaleTimeString('ar-EG', {hour:'2-digit', minute:'2-digit'}) });
    save(); render();
    document.getElementById('drawAmount').value = "";
}

function resetMonth() {
    if(confirm("تصفير السجلات؟ سيتم تصفير الوارد والسحوبات لهذا الشهر.")) {
        finance.draws = [];
        members.forEach(m => m.price = 0);
        save(); render();
    }
}

function closeModal() { document.getElementById('infoModal').style.display = 'none'; }
function del(id) { if(confirm("حذف؟")) { members = members.filter(x => x.id !== id); save(); render(); } }
function search() { render(document.getElementById('searchInput').value); }
function save() { 
    localStorage.setItem('cave_data', JSON.stringify(members)); 
    localStorage.setItem('cave_fin', JSON.stringify(finance)); 
}
render();​toLocaleString()} د.ع</b></div>
        <div class="m-row"><span>الوزن الحالي:</span><b>${m.weight || '0'} كغم</b></div>
        <div class="m-row"><span>تاريخ الانتهاء:</span><b>${new Date(m.expiry).toLocaleDateString('ar-EG')}</b></div>
    `;
    document.getElementById('infoModal').style.display = 'flex';
}

function renew(id) {
    const m = members.find(x => x.id === id);
    const p = prompt("مبلغ التجديد لهذا الشهر:", "25000");
    if(p) {
        m.price = parseFloat(p);
        const base = m.expiry > new Date().getTime() ? m.expiry : new Date().getTime();
        m.expiry = base + (30 * 24 * 60 * 60 * 1000);
        save(); render();
    }
}

function addDraw() {
    const p = document.getElementById('drawPerson').value;
    const a = document.getElementById('drawAmount').value;
    if(!a) return alert("دخل المبلغ!");
    const now = new Date();
    finance.draws.unshift({ p, a: a, t: now.toLocaleTimeString('ar-EG', {hour:'2-digit', minute:'2-digit'}) });
    save(); render();
    document.getElementById('drawAmount').value = "";
}

function resetMonth() {
    if(confirm("تصفير السجلات؟ سيتم تصفير الوارد والسحوبات لهذا الشهر.")) {
        finance.draws = [];
        members.forEach(m => m.price = 0);
        save(); render();
    }
}

function closeModal() { document.getElementById('infoModal').style.display = 'none'; }
function del(id) { if(confirm("حذف؟")) { members = members.filter(x => x.id !== id); save(); render(); } }
function search() { render(document.getElementById('searchInput').value); }
function save() { 
    localStorage.setItem('cave_data', JSON.stringify(members)); 
    localStorage.setItem('cave_fin', JSON.stringify(finance)); 
}
render();​const firebaseConfig = {
  apiKey: "AIzaSyBQhkhhbtOzFcCwrwy_Zs1q9lVWBll4Jg0",
  authDomain: "tesst-eb217.firebaseapp.com",
  projectId: "tesst-eb217",
  storageBucket: "tesst-eb217.firebasestorage.app",
  messagingSenderId: "687907952608",
  appId: "1:687907952608:web:7f313d737f5a367cb5bd85"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
db.settings({ persistence: true }); // تفعيل العمل بدون إنترنت

let allMembers = [];

// جلب البيانات مع الترتيب الأبجدي تلقائياً
function loadData() {
    db.collection("members").orderBy("name", "asc").onSnapshot((snapshot) => {
        allMembers = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        renderUI(allMembers);
    });

    db.collection("withdrawLogs").orderBy("timestamp", "desc").limit(10).onSnapshot((snapshot) => {
        const logs = snapshot.docs.map(doc => doc.data());
        renderLogs(logs);
    });
}

// دالة البحث اللحظي
function searchMember() {
    const term = document.getElementById('searchInput').value.toLowerCase();
    const filtered = allMembers.filter(m => m.name.toLowerCase().includes(term));
    renderUI(filtered);
}

function renderUI(data) {
    const container = document.getElementById('memberCards');
    container.innerHTML = '';
    let activeCount = 0;

    data.forEach((m, index) => {
        const diff = Math.ceil((new Date(m.endDate) - new Date()) / (1000 * 60 * 60 * 24));
        let statusClass = m.isFrozen ? 'expired' : (diff <= 0 ? 'expired' : (diff <= 5 ? 'warning' : 'active'));
        if (!m.isFrozen && diff > 0) activeCount++;

        container.innerHTML += `
            <div class="member-card shadow-sm animate-fade">
                <div class="card-info">
                    <h4>${m.name}</h4>
                    <span class="status-badge ${statusClass}">${m.isFrozen ? 'مجمد' : (diff <= 0 ? 'منتهي' : 'نشط')}</span>
                    <p>📅 ${new Date(m.endDate).toLocaleDateString('ar-EG')}</p>
                </div>
                <div class="card-actions">
                    <button onclick="renew(${index})" class="icon-btn">🔄</button>
                    <button onclick="openEdit(${index})" class="icon-btn">✏️</button>
                    <button onclick="deleteMember('${m.id}')" class="icon-btn text-danger">🗑️</button>
                </div>
            </div>
        `;
    });
    document.getElementById('totalCount').innerText = allMembers.length;
    document.getElementById('activeCount').innerText = activeCount;
}

// باقي العمليات (إضافة، سحب، حذف) بنفس المنطق السحابي السابق...
async function addMember() {
    const name = document.getElementById('name').value;
    const price = document.getElementById('price').value;
    if (!name || !price) return alert("اكمل البيانات");
    const end = new Date(); end.setMonth(end.getMonth() + 1);
    await db.collection("members").add({
        name, phone: document.getElementById('phone').value || "بلا",
        price: parseFloat(price), endDate: end.toISOString(),
        isFrozen: false, createdAt: firebase.firestore.FieldValue.serverTimestamp()
    });
    document.getElementById('name').value = ''; document.getElementById('price').value = '';
}

async function handleWithdraw(person) {
    const amount = document.getElementById(person === 'منتظر' ? 'withdrawMontather' : 'withdrawAlaa').value;
    if(!amount) return;
    await db.collection("withdrawLogs").add({
        person, amount, date: new Date().toLocaleString('ar-EG'),
        timestamp: firebase.firestore.FieldValue.serverTimestamp()
    });
    alert("تم تسجيل العملية في السجل");
}

async function deleteMember(id) {
    if(confirm("حذف المشترك نهائياً؟")) await db.collection("members").doc(id).delete();
}

// تعديل التاريخ والاسم
function openEdit(index) {
    currentEditIndex = index;
    const m = allMembers[index];
    document.getElementById('editNameInput').value = m.name;
    document.getElementById('editDateInput').value = m.endDate.split('T')[0];
    document.getElementById('editModal').style.display = 'block';
}

async function saveEdit() {
    const id = allMembers[currentEditIndex].id;
    await db.collection("members").doc(id).update({
        name: document.getElementById('editNameInput').value,
        endDate: new Date(document.getElementById('editDateInput').value).toISOString()
    });
    closeModal();
}

// دوال مساعدة
function renderLogs(logs) {
    document.getElementById('withdrawLogs').innerHTML = logs.map(l => `
        <div class="log-item"><b>${l.person}</b> سحب ${l.amount} <small>${l.date}</small></div>
    `).join('');
}
function closeModal() { document.getElementById('editModal').style.display = 'none'; }
function openFinanceModal() { document.getElementById('financeModal').style.display = 'block'; }
function closeFinanceModal() { document.getElementById('financeModal').style.display = 'none'; }
async function renew(index) {
    const d = new Date(); d.setMonth(d.getMonth() + 1);
    await db.collection("members").doc(allMembers[index].id).update({endDate: d.toISOString(), isFrozen: false});
}

loadData();
