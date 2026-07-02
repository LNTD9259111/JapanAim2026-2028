export const GOAL_AMOUNT = 120_000_000;
export const TARGET_DATE = "2028-07-01";
export const DAILY_DEPOSIT = 200_000;

export const STATUSES = ["Đã nộp", "Chưa nộp", "Nộp bù"];

export const MILESTONES = [
  { percent: 10, label: "Bắt đầu hành trình", amount: 12_000_000, icon: "🌸" },
  { percent: 25, label: "Vé máy bay đang gần hơn", amount: 30_000_000, icon: "✈️" },
  { percent: 50, label: "Nửa đường tới Nhật Bản", amount: 60_000_000, icon: "🗻" },
  { percent: 75, label: "Sắp chạm tới giấc mơ", amount: 90_000_000, icon: "🚄" },
  { percent: 100, label: "Sẵn sàng đi Nhật!", amount: 120_000_000, icon: "🇯🇵" }
];

export const DEFAULT_BUDGETS = [
  { id: "flight", icon: "✈️", category: "Vé máy bay", amount: 22_000_000 },
  { id: "hotel", icon: "🏨", category: "Khách sạn", amount: 30_000_000 },
  { id: "food", icon: "🍜", category: "Ăn uống", amount: 18_000_000 },
  { id: "transport", icon: "🚄", category: "Di chuyển", amount: 12_000_000 },
  {
    id: "events",
    icon: "🎫",
    category: "Vé concert / sự kiện / địa điểm yêu thích",
    amount: 14_000_000
  },
  {
    id: "goods",
    icon: "🛍️",
    category: "Mua goods anime / manga / quà lưu niệm",
    amount: 14_000_000
  },
  { id: "buffer", icon: "🧳", category: "Dự phòng", amount: 10_000_000 }
];

export const MOTIVATIONS = [
  "Mỗi 200.000đ hôm nay là một bước gần hơn tới Nhật Bản 🇯🇵",
  "Cố lên, chuyến đi trong mơ đang gần hơn rồi ✈️",
  "Một ngày đều đặn, một ga tàu gần Fuji hơn 🚄",
  "Bill hôm nay là vé thông hành của tương lai 🌸",
  "Tích tiểu thành đại, mỗi ngày một bước gần hơn đến Nhật Bản!"
];
