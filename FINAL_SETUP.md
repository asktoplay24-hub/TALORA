# FINAL_SETUP — สิ่งที่คุณต้องทำเอง
1. **สร้าง Supabase Project** ที่ https://supabase.com → New project
2. **Environment**: `cp .env.example .env.local` แล้วกรอก URL และ anon key (Project Settings → API). service_role key ใส่เฉพาะฝั่ง server ห้ามขึ้นต้น NEXT_PUBLIC_
3. **รัน SQL**: SQL Editor → รัน `0001_core.sql`, `0002_name_login.sql` ตามลำดับ แล้วรัน `supabase/seed.sql`
   3.5 **ปิดการยืนยันอีเมล**: Authentication → Providers → Email → ปิด **Confirm email** (ระบบใช้ ชื่อ-นามสกุล + รหัสผ่าน ไม่มีอีเมลจริง)
4. **Storage**: Storage → New bucket ชื่อ `covers` (public) จำกัดไฟล์ภาพ ≤2MB
5. **สร้าง Admin**: สมัครสมาชิกที่ /auth/login ก่อน แล้วใน SQL Editor รัน
   `update public.profiles set role='admin' where id=(select id from auth.users where raw_user_meta_data->>'display_name'='อชิตพล จอมไอยรา');`
6. **เพิ่มข้อมูลจริง** ผ่านตาราง lessons / news
7. **รันและ Deploy**
   ```
   npm install
   npm run typecheck && npm run build
   npm run dev
   ```
   Deploy: push GitHub → Import ใน Vercel → ใส่ env เดียวกัน

> สถานะจริง: ดู README.md หัวข้อ "สถานะการพัฒนา"
