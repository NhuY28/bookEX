# Ngôn ngữ giao diện

- `vi.json`: tiếng Việt (mặc định).
- `en.json`: tiếng Anh.
- `index.ts`: trạng thái ngôn ngữ, lưu lựa chọn vào `localStorage`, dịch nội dung và chọn locale định dạng ngày/số.

Trong component React, gọi `useLocale()` để cập nhật giao diện khi người dùng đổi ngôn ngữ, rồi dùng `t()` để lấy nội dung:

```tsx
import { t, useLocale } from "../locales";

export function PageLabel() {
  useLocale();
  return <span>{t("common.page", { current: 1, total: 5 })}</span>;
}
```

Khi thêm nội dung, khai báo cùng khóa và cùng các biến `{name}` trong cả hai file JSON. TypeScript kiểm tra các khóa khi build. Trong store hoặc hàm xử lý, có thể gọi `t()` trực tiếp để dùng ngôn ngữ hiện tại.

Nội dung dữ liệu như tên sách, tên tác giả, nhận xét và thông báo do API trả về được giữ nguyên theo dữ liệu nguồn.
