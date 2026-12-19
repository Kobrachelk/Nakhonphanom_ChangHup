# รวมช่างนครพนม (Nakhon Phanom ChangHub) - Cloudflare Pages

## โครงสร้างไฟล์ (แยกหน้าเว็บลูกค้า และ ระบบหลังบ้านแอดมิน)
- `index.html` — หน้าเว็บไซต์สำหรับลูกค้า (ไม่มีปุ่มหรือส่วนหลังบ้านแสดงปะปน)
- `admin.html` — หน้าจัดการระบบหลังบ้านแอดมินแบบแยกอิสระ (เข้าผ่าน `/admin` หรือ `/admin.html`)
- `js/data.js` — ข้อมูลหลักและระบบซิงค์ข้อมูลระหว่างหน้าแอดมินกับหน้าเว็บลูกค้า
- `js/storefront.js` — สคริปต์หน้าเว็บไซต์ลูกค้า
- `js/admin.js` — สคริปต์ระบบหลังบ้านแอดมิน
- `css/styles.css` — สไตล์ชีต
- `assets/images/` — ไฟล์รูปภาพ 14 ภาพ
- `_headers`, `_redirects`, `wrangler.toml` — ไฟล์ตั้งค่าสำหรับ Cloudflare Pages

## วิธี Deploy ขึ้น Cloudflare Pages
1. แตกไฟล์ ZIP นี้ลงในโฟลเดอร์
2. เข้า **Cloudflare Dashboard > Workers & Pages > Create > Pages > Upload assets**
3. ลากโฟลเดอร์ไปวางแล้วกด **Deploy site**
4. ผูกโดเมนที่แท็บ **Custom domains** (เข้าหน้าเว็บลูกค้าที่ `https://yourdomain.com/` และเข้าหน้าแอดมินที่ `https://yourdomain.com/admin`)
