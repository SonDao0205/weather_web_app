# Isobar

Ứng dụng thời tiết theo địa điểm, xây dựng bằng Next.js App Router và TypeScript. Isobar hiển thị nhiệt độ, tốc độ gió, xác suất mưa, tình trạng thời tiết và dữ liệu từng giờ cho hai khoảng 24 giờ trước và sau thời điểm hiện tại.

## Chạy dự án

Cần Node.js 20.9 trở lên.

```bash
npm ci
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000).

```bash
npm run build
npm run start
```

## Sử dụng

- Cho phép trình duyệt truy cập vị trí để xem thời tiết nơi bạn đang ở. Nếu lần mở trang không lấy được vị trí, ứng dụng mở thời tiết London, UK. Dùng **Use my location** để thử định vị lại.
- Nhập tên thành phố hoặc địa chỉ rồi tìm kiếm. Thử `Hà Nội, Việt Nam` hoặc `London, UK`.
- Chọn **Past 24h** hoặc **Next 24h** trong phần theo giờ. Ví dụ, khi yêu cầu được gửi lúc 13:30, khoảng quá khứ kết thúc ở 13:00 cùng ngày và khoảng dự báo bắt đầu ở 14:00. Các mốc hiển thị theo giờ địa phương của địa điểm đang xem.
- Bấm **Refresh** để lấy lại dữ liệu cho địa điểm hiện tại.

## Nguồn dữ liệu

Trình duyệt gửi yêu cầu đến `/api/weather` của ứng dụng. Route Handler gọi Visual Crossing Timeline Weather API với đơn vị metric, xử lý phản hồi rồi trả dữ liệu cần cho giao diện. Ứng dụng chạy với API miễn phí, không cần khoá. [Hướng dẫn Visual Crossing về API không cần khoá](https://www.visualcrossing.com/resources/documentation/weather-api/free-weather-api-no-key/)

Nếu dùng khoá riêng, sao chép `.env.example` thành `.env.local`, điền biến dưới đây rồi khởi động lại máy chủ. `.env.local` được Git bỏ qua. Route Handler chỉ đọc biến trên máy chủ và trình duyệt chỉ gọi `/api/weather`.

```dotenv
VISUAL_CROSSING_API_KEY=your_key_here
```

## Component và state

```text
Home (app/page.tsx)
└── WeatherDashboard
    ├── SearchForm       giá trị ô nhập và lỗi kiểm tra tại ô
    ├── CurrentWeather   hiển thị dữ liệu hiện tại, gọi thao tác làm mới
    ├── HourlyOutlook    lựa chọn Past 24h / Next 24h
    ├── LoadingWeather   trạng thái đang tải
    └── WeatherNotice    trạng thái lỗi hoặc rỗng
```

`WeatherDashboard` điều phối địa điểm đang xem và trạng thái yêu cầu. `CurrentWeather` và `HourlyOutlook` nhận dữ liệu qua props. Danh sách mốc giờ được chọn khi render dựa trên `data` và khoảng giờ đang chọn.

## Kiểm tra theo checklist

Cách tái hiện và bằng chứng nằm trong [mô tả PR](docs/pull-request.md).
