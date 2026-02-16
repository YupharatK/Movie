# Movie Explorer (Angular + Real OMDb API)

เว็บค้นหาข้อมูลภาพยนตร์ด้วย Angular โดยเชื่อมต่อ **OMDb API จริง** และออกแบบหน้าแรกให้มีโครง UI สไตล์ IMDb (top nav + hero + up next)

## ฟีเจอร์หลัก

- ค้นหาแบบ **ไม่ต้องเลือกโหมด**
  - ถ้ากรอก `tt...` จะค้นหาแบบ IMDb ID (`i`)
  - ถ้ากรอกชื่อเรื่อง จะค้นหาแบบ partial (`s`) และ fallback ไป exact title (`t`) อัตโนมัติเมื่อไม่พบ
- ค้นหาจากแถบด้านบนแล้วผลลัพธ์จะแสดงที่หน้า `/search`
- แบ่งหน้า 10 รายการต่อหน้า (ตาม OMDb) ในหน้า `/search`
- คลิกการ์ดเพื่อเข้าหน้ารายละเอียดหนัง
- หน้าแรกเป็นโครงแบบ IMDb ตามภาพตัวอย่าง
- หน้าแรกส่วนล่างแสดงรายการหนังจาก API
- ไม่ผูก logic เปลี่ยนภาษาและ sign in (แสดงเป็น static UI เท่านั้น)

## จุดที่สำคัญในโค้ด

- `/Users/yupharat/development/Movie/src/app/core/config/omdb.config.ts`
  - ตั้งค่า `OMDB_API_BASE_URL` และ `OMDB_API_KEY`
- `/Users/yupharat/development/Movie/src/app/core/services/omdb-api.service.ts`
  - เรียก OMDb API จริง + map response ให้เหมาะกับ UI
- `/Users/yupharat/development/Movie/src/app/app.component.*`
  - top nav แบบ IMDb และ global search bar
- `/Users/yupharat/development/Movie/src/app/features/search/*`
  - หน้าแรก + hero section + up next + ผลค้นหา/pagination
- `/Users/yupharat/development/Movie/src/app/features/movie-detail/*`
  - หน้ารายละเอียดหนังจาก IMDb ID

## ตั้งค่า API Key

1. สมัครและรับ key จาก: `https://www.omdbapi.com/apikey.aspx`
2. แก้ไฟล์ `/Users/yupharat/development/Movie/src/app/core/config/omdb.config.ts`

```ts
export const OMDB_API_KEY = 'your_api_key_here';
```

ค่าเริ่มต้นในโปรเจกต์เป็น demo key และควรเปลี่ยนเป็น key ของคุณเพื่อใช้งานต่อเนื่อง

ให้แทนค่าด้วย key จริง เช่น

```ts
export const OMDB_API_KEY = 'abcd1234';
```

## Run

```bash
npm install
npm start
```

เปิดที่ `http://localhost:4200`

## ตัวอย่างค้นหา

- `dark`
- `Inception`
- `tt0111161`

## หมายเหตุ

- OMDb free plan มี rate limit และผลลัพธ์บางประเภทจะขึ้นกับข้อมูลที่ API มี
- pagination มาจาก `totalResults` ของ OMDb โดยตรง (10 เรื่องต่อหน้า)
