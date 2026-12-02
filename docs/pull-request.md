# Isobar · Ứng dụng thời tiết

Isobar hiển thị thời tiết hiện tại cùng dữ liệu từng giờ cho 24 giờ trước và sau theo địa điểm tìm kiếm. Ứng dụng thử lấy vị trí hiện tại khi mở trang, hỗ trợ tìm địa điểm khác và cho phép làm mới dữ liệu.

## Kiểm tra

Chạy `npm ci`, `npm run dev` rồi mở `http://localhost:3000`. Thực hiện các bước dưới đây với DevTools mở.

| Tiêu chí | Cách tái hiện |
| --- | --- |
| Đang tải | Dùng chế độ mạng chậm trong tab Network rồi tìm `London, UK`. Trang hiển thị **Loading weather…**. |
| Lỗi | Sau khi trang đã mở, chuyển Network sang **Offline** rồi gửi một tìm kiếm hợp lệ. Trang hiển thị **Weather is unavailable**. Bật mạng lại rồi bấm **Try again**. |
| Rỗng | Tìm một tên đúng định dạng như `Zzzqv Unmapped Place 81736` để thử trường hợp dịch vụ không tìm thấy địa điểm. Trang hiển thị **No location found** khi API trả kết quả rỗng. |
| Lỗi tại ô nhập | Để trống ô nhập và bấm **Search**. Kiểm tra thông báo **Enter a location to get the weather.** tại ô nhập và xác nhận Network không ghi yêu cầu `/api/weather` mới. |
| API và khoá | Để trống cấu hình khoá và tìm một thành phố hợp lệ. Trong tab Network, kiểm tra yêu cầu thời tiết gửi đến `/api/weather`. Nếu dùng khoá riêng trong `.env.local`, lặp lại và kiểm tra URL, tham số và phản hồi để xác nhận giá trị khoá chỉ có trên máy chủ. |
| Hai khoảng 24 giờ | Đổi giữa **Past 24h** và **Next 24h**. Kiểm tra các mốc theo múi giờ của địa điểm. |
| Làm mới | Tìm một thành phố rồi bấm **Refresh**. Kiểm tra yêu cầu mới vẫn dùng địa điểm đang xem. |
| Định vị | Cho phép truy cập vị trí khi lần đầu mở trang. Thử lại với quyền bị từ chối để xem London, UK. |

## Kiểm tra mã nguồn

```bash
npm run build
grep -rn --include='*.tsx' useEffect app components lib
```

```text
components/weather-dashboard.tsx:4:import { useCallback, useEffect, useRef, useState } from "react";
components/weather-dashboard.tsx:105:  useEffect(() => {
```

Lần gọi duy nhất ở dòng 105 yêu cầu vị trí trình duyệt và tải thời tiết khi trang mở, rồi huỷ yêu cầu đang chạy khi component bị gỡ. [WeatherDashboard](../components/weather-dashboard.tsx#L105)

`HourlyOutlook` chọn mảng mốc giờ trực tiếp từ `data[period]` khi render. [HourlyOutlook](../components/hourly-outlook.tsx#L14)

Xem [cây component và vị trí state](../README.md#component-và-state) trong README.

## Kết quả kiểm tra tự động

`npm run build` hoàn tất với mã thoát `0`. Next.js biên dịch TypeScript, tạo trang tĩnh `/` và đăng ký route động `/api/weather`. [Output build](evidence/build.txt)

Đã chạy 5 kiểm tra Route Handler và 10 kiểm tra React với phản hồi mô phỏng. Các kiểm tra bao phủ trạng thái đang tải, lỗi, rỗng và lỗi tại ô nhập. Chúng cũng xác nhận hai khoảng 24 giờ, làm mới, định vị và việc khoá thử chỉ xuất hiện trong yêu cầu từ máy chủ đến dịch vụ. [Kết quả kiểm tra ngoại tuyến](evidence/offline-verification.txt)

Kiểm tra các tệp JavaScript do Next.js tạo cho thấy biến `VISUAL_CROSSING_API_KEY` và tên miền của Timeline API chỉ có trong gói phía máy chủ. Tệp `.env.local` để trống giá trị khoá cho chế độ keyless và bị `.gitignore` bỏ qua.

Kiểm tra API thật còn chờ môi trường phân giải được tên miền của Visual Crossing. Ảnh chụp trình duyệt và DevTools Network còn thiếu vì phiên này không mở được trình duyệt và máy chủ trả lỗi `EPERM` khi mở cổng `127.0.0.1:3000`.
