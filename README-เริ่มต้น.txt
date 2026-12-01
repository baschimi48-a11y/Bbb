# TRABAP — เว็บไซต์ตราบาป (เวอร์ชันใหม่)

เว็บนี้เป็นโปรเจกต์ใหม่ ไม่ได้แก้หน้าเว็บ GitHub Pages เก่าของคุณ

## มีอะไรบ้าง
- หน้าเปิดเว็บธีมดำ/แดง ตัวอักษรโปร่งใสและภาพโลโก้เป็นพื้นหลัง
- ฝังเพลง Spotify track ที่คุณส่งมา (ต้องกด Play เอง เพราะเบราว์เซอร์/Spotify มักบล็อกการเล่นเสียงอัตโนมัติ)
- รายชื่อสมาชิกพร้อมรูป ยศ Founder / Support / Member และค้นหา
- ฟอร์มสมัครพร้อมอัปโหลดรูปและ Instagram
- Founder login เพื่อดูใบสมัคร กดรับ/ปฏิเสธ และจัดการสมาชิก

## ต้องตั้งค่าฐานข้อมูล 1 ครั้ง
เว็บนี้ใช้ Supabase เป็นฐานข้อมูลและที่เก็บรูป เพื่อให้ข้อมูลสมาชิก/ใบสมัครเห็นตรงกันทุกเครื่อง

1. สร้างโปรเจกต์ที่ https://supabase.com/
2. ไปที่ SQL Editor > New query แล้ววางไฟล์ `schema.sql` ทั้งหมด จากนั้นกด Run
3. ไปที่ Project Settings > API แล้วคัดลอก Project URL และ anon/public key
4. เปิด `script.js` แล้วแทนค่า:
   - `ใส่_SUPABASE_PROJECT_URL`
   - `ใส่_SUPABASE_ANON_KEY`
5. ที่ Supabase > Authentication > Users สร้างผู้ใช้ Founder ด้วยอีเมล/รหัสผ่าน
6. คัดลอก UUID ของผู้ใช้ Founder แล้วกลับไป SQL Editor รันคำสั่งนี้ โดยแทน UUID:
   `insert into public.admins(user_id) values ('UUID-ของ-Founder');`
7. แก้ลิงก์ Instagram / TikTok / Discord ใน `script.js` ตรง `SOCIAL_LINKS`
8. ใส่ไฟล์โลโก้ของแก๊งชื่อ `logo.jpg` ไว้ในโฟลเดอร์เดียวกับ `index.html`

## วิธีเปิดเว็บ
- GitHub: อัปโหลดไฟล์ทั้งหมดเข้า repository ใหม่ (หรือแทนไฟล์ใน repo ที่ต้องการใช้) แล้วเปิด Settings > Pages > Deploy from a branch > main > /(root) > Save
- หรือใช้ Netlify: ลากโฟลเดอร์นี้ไปวางในหน้า deploy ของ Netlify
- URL จะเกิดหลังระบบ hosting deploy เสร็จ

## หมายเหตุสำคัญ
- อย่าใส่ Supabase `service_role` key ใน `script.js` เด็ดขาด ใช้เฉพาะ anon/public key
- Spotify ไม่อนุญาตให้เว็บบังคับเล่นเสียงพร้อมโหลดหน้าในเบราว์เซอร์ส่วนใหญ่ ผู้เข้าชมต้องกด Play
- ระบบสมัคร/อัปโหลด/อนุมัติจะใช้งานจริงหลังตั้งค่า Supabase ครบเท่านั้น
