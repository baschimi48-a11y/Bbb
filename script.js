// ===== ตั้งค่าก่อนใช้งานจริง =====
const SUPABASE_URL = "ใส่_SUPABASE_PROJECT_URL";
const SUPABASE_ANON_KEY = "ใส่_SUPABASE_ANON_KEY";
// ใส่ลิงก์โซเชียลของแก๊ง
const SOCIAL_LINKS = {
  instagram: "https://instagram.com/",
  tiktok: "https://tiktok.com/",
  discord: "https://discord.com/"
};

const configured = SUPABASE_URL.startsWith("https://") && !SUPABASE_URL.includes("ใส่_") && !SUPABASE_ANON_KEY.includes("ใส่_");
const db = configured ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;
const $ = (s) => document.querySelector(s);
$("#year").textContent = new Date().getFullYear();
document.querySelectorAll("[data-social]").forEach(a => a.href = SOCIAL_LINKS[a.dataset.social] || "#");

let members = [];
function safeInstagram(value="") {
  const v = value.trim();
  if (!v) return "";
  if (/^https?:\/\//i.test(v)) return v;
  return "https://instagram.com/" + v.replace(/^@/,"");
}
function escapeHtml(s="") { return String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function renderMembers() {
  const term = ($("#memberSearch").value || "").toLowerCase();
  const list = members.filter(m => `${m.display_name} ${m.rank} ${m.instagram||""}`.toLowerCase().includes(term));
  $("#memberCount").textContent = `${members.length} MEMBERS`;
  $("#memberGrid").innerHTML = list.length ? list.map(m => `<article class="member-card">
    <img class="avatar" src="${escapeHtml(m.photo_url || "https://placehold.co/160x160/171717/aaaaaa?text=TBP")}" alt="">
    <div style="min-width:0"><div class="member-name">${escapeHtml(m.display_name)}</div><div class="rank">${escapeHtml(m.rank || "Member")}</div>${m.instagram ? `<a class="member-ig" href="${escapeHtml(safeInstagram(m.instagram))}" target="_blank" rel="noopener">Instagram ↗</a>` : ""}</div>
  </article>`).join("") : `<div class="empty">ยังไม่พบสมาชิก</div>`;
}
$("#memberSearch").addEventListener("input", renderMembers);

async function loadMembers() {
  if (!db) { members = [{display_name:"ตัวอย่าง Founder",rank:"Founder",instagram:"",photo_url:""},{display_name:"ตัวอย่าง Support",rank:"Support",instagram:"",photo_url:""},{display_name:"สมาชิกใหม่",rank:"Member",instagram:"",photo_url:""}]; renderMembers(); $("#memberCount").textContent="DEMO MODE"; return; }
  const {data,error} = await db.from("members").select("*").eq("active",true).order("created_at",{ascending:true});
  if (error) { $("#memberGrid").innerHTML='<div class="empty">โหลดสมาชิกไม่สำเร็จ กรุณาตรวจสอบการตั้งค่าฐานข้อมูล</div>'; return; }
  members = data || []; renderMembers();
}
loadMembers();

let selectedPhoto = null;
$("#photo").addEventListener("change", e => {
  selectedPhoto = e.target.files[0] || null;
  const box = $("#photoPreview");
  if (!selectedPhoto) { box.textContent="เลือกรูปภาพเพื่อแสดงตัวอย่าง"; box.style.backgroundImage=""; return; }
  if (selectedPhoto.size > 5*1024*1024) { selectedPhoto=null; e.target.value=""; box.textContent="ไฟล์ใหญ่เกิน 5MB"; return; }
  box.textContent = ""; box.style.backgroundImage = `url("${URL.createObjectURL(selectedPhoto)}")`;
});
$("#joinForm").addEventListener("submit", async e => {
  e.preventDefault();
  const msg = $("#formMessage"); msg.textContent="";
  const form = new FormData(e.currentTarget);
  if (!selectedPhoto) { msg.textContent="กรุณาเลือกรูปโปรไฟล์"; return; }
  if (!db) { msg.textContent="ตัวอย่างหน้าเว็บเท่านั้น — ตั้งค่า Supabase ใน script.js ก่อนเปิดรับสมัครจริง"; return; }
  const submit = e.currentTarget.querySelector("button[type=submit]"); submit.disabled=true; submit.textContent="กำลังส่ง...";
  try {
    const id = crypto.randomUUID();
    const ext = selectedPhoto.name.split(".").pop().toLowerCase().replace(/[^a-z0-9]/g,"") || "jpg";
    const path = `applications/${id}.${ext}`;
    const up = await db.storage.from("member-photos").upload(path, selectedPhoto, {upsert:false,contentType:selectedPhoto.type});
    if (up.error) throw up.error;
    const {data:publicData} = db.storage.from("member-photos").getPublicUrl(path);
    const {error} = await db.from("applications").insert({
      id, display_name:form.get("display_name").trim(),
      instagram:form.get("instagram").trim(), bio:form.get("bio").trim(),
      photo_url:publicData.publicUrl, status:"pending"
    });
    if (error) throw error;
    e.currentTarget.reset(); selectedPhoto=null; $("#photoPreview").textContent="เลือกรูปภาพเพื่อแสดงตัวอย่าง"; $("#photoPreview").style.backgroundImage="";
    msg.textContent="ส่งใบสมัครเรียบร้อยแล้ว รอ Founder ตรวจสอบได้เลย";
  } catch(err) { msg.textContent="ส่งไม่สำเร็จ: "+(err.message || "กรุณาลองใหม่"); }
  finally { submit.disabled=false; submit.textContent="ส่งใบสมัคร"; }
});

const dialog = $("#adminDialog");
$("#adminOpen").addEventListener("click", () => { dialog.showModal(); checkSession(); });
$("#loginBtn").addEventListener("click", async () => {
  if (!db) { $("#loginMessage").textContent="กรุณาตั้งค่า Supabase ใน script.js ก่อน"; return; }
  const {error} = await db.auth.signInWithPassword({email:$("#adminEmail").value,password:$("#adminPassword").value});
  $("#loginMessage").textContent = error ? error.message : "";
  if (!error) checkSession();
});
async function checkSession() {
  if (!db) return;
  const {data:{session}} = await db.auth.getSession();
  if (!session) { $("#adminLogin").hidden=false; $("#adminPanel").hidden=true; return; }
  const {data:admin} = await db.from("admins").select("user_id").eq("user_id",session.user.id).maybeSingle();
  if (!admin) { $("#loginMessage").textContent="บัญชีนี้ยังไม่ได้รับสิทธิ์ Founder"; await db.auth.signOut(); return; }
  $("#adminLogin").hidden=true; $("#adminPanel").hidden=false; loadApplications(); loadMembers();
}
$("#logoutBtn").addEventListener("click", async () => { await db?.auth.signOut(); checkSession(); });
async function loadApplications() {
  const {data,error} = await db.from("applications").select("*").eq("status","pending").order("created_at",{ascending:true});
  const el=$("#applications");
  if(error){el.textContent="โหลดใบสมัครไม่สำเร็จ";return;}
  el.innerHTML = data.length ? data.map(a=>`<article class="application">
    <img src="${escapeHtml(a.photo_url)}" alt="">
    <div><b>${escapeHtml(a.display_name)}</b><p>${escapeHtml(a.bio||"ไม่มีคำแนะนำตัว")}</p><p>${a.instagram ? `<a href="${escapeHtml(safeInstagram(a.instagram))}" target="_blank" rel="noopener">${escapeHtml(a.instagram)}</a>` : "ไม่ได้แนบ Instagram"}</p></div>
    <div class="application-actions"><button class="btn primary" data-approve="${a.id}">รับเข้าร่วม</button><button class="btn ghost" data-reject="${a.id}">ปฏิเสธ</button></div>
  </article>`).join("") : '<div class="empty">ยังไม่มีใบสมัครใหม่</div>';
  el.querySelectorAll("[data-approve]").forEach(b=>b.addEventListener("click",()=>approveApplication(b.dataset.approve)));
  el.querySelectorAll("[data-reject]").forEach(b=>b.addEventListener("click",()=>rejectApplication(b.dataset.reject)));
}
async function approveApplication(id) {
  const {data:a,error:readErr}=await db.from("applications").select("*").eq("id",id).single();
  if(readErr){alert(readErr.message);return;}
  const {error}=await db.from("members").insert({display_name:a.display_name,instagram:a.instagram,bio:a.bio,photo_url:a.photo_url,rank:"Member",active:true});
  if(error){alert(error.message);return;}
  await db.from("applications").update({status:"approved"}).eq("id",id);
  loadApplications();loadMembers();
}
async function rejectApplication(id) {
  const {error}=await db.from("applications").update({status:"rejected"}).eq("id",id);
  if(error) alert(error.message); else loadApplications();
}
$("#memberForm").addEventListener("submit", async e=>{
  e.preventDefault();const f=new FormData(e.currentTarget);
  const row={display_name:f.get("display_name"),rank:f.get("rank"),instagram:f.get("instagram"),bio:f.get("bio"),photo_url:f.get("photo_url"),active:true};
  const id=f.get("id");
  const result=id ? await db.from("members").update(row).eq("id",id) : await db.from("members").insert(row);
  if(result.error) alert(result.error.message); else {e.currentTarget.reset();loadMembers();}
});
$("#clearMember").addEventListener("click",()=>$("#memberForm").reset());
