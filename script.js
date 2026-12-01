const $=s=>document.querySelector(s);
const seed=[{nickname:"หัวหน้าแก๊ง",role:"FOUNDER",game:"TRABAP LEADER",discord:""},{nickname:"สมาชิกตัวอย่าง",role:"SUPPORT",game:"Support",discord:""},{nickname:"สมาชิกตัวอย่าง",role:"MEMBER",game:"Member",discord:""}];
const get=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}};
let members=get("trabap_members",seed), apps=get("trabap_apps",[]);
const save=()=>{localStorage.setItem("trabap_members",JSON.stringify(members));localStorage.setItem("trabap_apps",JSON.stringify(apps))};
function renderMembers(){let q=$("#search").value.toLowerCase();let list=members.filter(m=>(m.nickname+" "+m.role+" "+m.game).toLowerCase().includes(q));$("#memberList").innerHTML=list.length?list.map(m=>`<article class="member"><div class="avatar">${escapeHtml(m.nickname.slice(0,1))}</div><div><h3>${escapeHtml(m.nickname)}</h3><div class="role">${escapeHtml(m.role)}</div><div class="muted">${escapeHtml(m.game||"")}</div></div></article>`).join(""):'<div class="empty">ไม่พบสมาชิก</div>'}
function escapeHtml(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function renderApps(){let box=$("#applications");box.innerHTML=apps.length?apps.map((a,i)=>`<div class="application"><div><b>${escapeHtml(a.nickname)}</b><p>เกม: ${escapeHtml(a.game)} · Discord: ${escapeHtml(a.discord||"-")}</p><p>${escapeHtml(a.reason)}</p></div><div class="actions"><button class="approve" data-approve="${i}">รับเข้า</button><button data-reject="${i}">ปฏิเสธ</button></div></div>`).join(""):'<p class="muted">ยังไม่มีใบสมัคร</p>'}
$("#search").addEventListener("input",renderMembers);
$("#applyForm").addEventListener("submit",e=>{e.preventDefault();let d=Object.fromEntries(new FormData(e.target));apps.push({...d,created:Date.now()});save();e.target.reset();$("#formMessage").textContent="ส่งใบสมัครเรียบร้อยแล้ว";renderApps()});
$("#adminLogin").addEventListener("click",()=>{if($("#adminPass").value==="trabap2026"){renderApps();$("#adminMessage").textContent="เข้าสู่ระบบตัวอย่างสำเร็จ"}else $("#adminMessage").textContent="รหัสไม่ถูกต้อง"});
$("#applications").addEventListener("click",e=>{let i=e.target.dataset.approve??e.target.dataset.reject;if(i===undefined)return;let app=apps[Number(i)];if(e.target.dataset.approve!==undefined){members.push({nickname:app.nickname,game:app.game,role:"MEMBER",discord:app.discord});$("#adminMessage").textContent="เพิ่มสมาชิกแล้ว"}apps.splice(Number(i),1);save();renderApps();renderMembers()});
renderMembers();renderApps();
