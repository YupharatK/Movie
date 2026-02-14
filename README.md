# Movie Explorer (Angular + Mock OMDb)

เว็บค้นหาข้อมูลภาพยนตร์ด้วย Angular โดยออกแบบ UI ให้ใกล้เคียงสไตล์ IMDb และจำลองการเชื่อมต่อกับ OMDb API แต่ใช้ Mock Data ฝั่ง Frontend เท่านั้น

## สิ่งที่ทำได้

- ค้นหาหนังได้ 3 รูปแบบ
  - `บางส่วนของชื่อเรื่อง` (partial title)
  - `ชื่อเรื่องแบบตรงตัว` (exact title)
  - `รหัส IMDb` (เช่น `tt1375666`)
- แสดงผลแบบแบ่งหน้า หน้า ละ 10 รายการ
- แสดงผลลัพธ์ได้ครบทุกเรื่องผ่าน pagination
- คลิกการ์ดหนังเพื่อเข้า `หน้ารายละเอียด` ได้ถูกต้อง
- มีสถานะจำลองการเชื่อมต่อ backend (`Mock OMDb Gateway` + latency simulation)

## UX/UI Direction

- โทนสีและโครงหน้าอิงแนว IMDb (Dark + Yellow accent)
- Hero search panel ชัดเจน
- Loading skeleton ขณะค้นหา
- Responsive ทั้ง desktop/mobile
- หน้ารายละเอียดมีข้อมูลสำคัญครบ เช่น rating, genre, cast, director

## Tech Stack

- Angular (Standalone Components)
- TypeScript
- RxJS (จำลอง async API response + network delay)

## โครงสร้างหลัก

- `/Users/yupharat/development/Movie/src/app/core/data/mock-movies.ts` : mock dataset
- `/Users/yupharat/development/Movie/src/app/core/services/omdb-mock-api.service.ts` : service จำลอง OMDb API
- `/Users/yupharat/development/Movie/src/app/features/search/` : หน้า search + pagination flow
- `/Users/yupharat/development/Movie/src/app/features/movie-detail/` : หน้า movie detail
- `/Users/yupharat/development/Movie/src/app/shared/components/` : movie card และ pagination

## การเริ่มใช้งาน

```bash
npm install
npm start
```

แล้วเปิด `http://localhost:4200`

## ตัวอย่างการค้นหา

- ค้นหาแบบบางส่วน: `dark`
- ค้นหาแบบชื่อเต็ม: `Inception`
- ค้นหาแบบ IMDb ID: `tt0111161`

## หมายเหตุเรื่อง Backend

โปรเจกต์นี้ยังไม่เชื่อม backend จริง โดยตั้งใจให้ frontend พร้อมใช้งานก่อน

### จุดที่ mock ไว้

- `OmdbMockApiService.searchMovies(...)`
- `OmdbMockApiService.getMovieById(...)`

### ถ้าจะต่อ OMDb API จริง

1. เพิ่ม `HttpClient` และ environment key (`apikey`)
2. map endpoint ตาม OMDb API
   - `?s=<keyword>&page=<n>` สำหรับ list
   - `?t=<title>` สำหรับ exact title
   - `?i=<imdbID>` สำหรับ detail
3. เปลี่ยน service เดิมให้ยิง HTTP จริง โดยไม่ต้องแก้ UI flow มาก

## ขอบเขตข้อมูล

ใช้ mock data หลายรายการเพื่อทดสอบ pagination มากกว่า 10 รายการและทดสอบการนำทางหน้า detail
