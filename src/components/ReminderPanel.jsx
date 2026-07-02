import { useEffect, useState } from "react";
import { BellRing, CheckCircle2, Clock3, ShieldCheck } from "lucide-react";
import { DAILY_DEPOSIT } from "../lib/constants";
import { formatVND } from "../lib/money";

function currentHHMM() {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
}

export function ReminderPanel({ settings, metrics, onUpdateSettings, onQuickComplete }) {
  const [permission, setPermission] = useState(
    typeof Notification === "undefined" ? "unsupported" : Notification.permission
  );
  const [toast, setToast] = useState("");
  const [saving, setSaving] = useState(false);

  function showReminder(source = "scheduled") {
    const message = "Nộp 200.000đ vào quỹ Du lịch Nhật Bản";
    if (typeof Notification !== "undefined" && Notification.permission === "granted") {
      new Notification(message, {
        body: "Mỗi 200.000đ hôm nay là một bước gần hơn tới Nhật Bản 🇯🇵",
        icon: "/assets/japan-fund-hero.png"
      });
    }
    setToast(source === "test" ? "Đã gửi nhắc thử." : message);
    window.setTimeout(() => setToast(""), 5000);
  }

  useEffect(() => {
    const interval = window.setInterval(() => {
      const key = `japan-fund-reminder-${metrics.today}`;
      if (
        currentHHMM() >= (settings.reminderTime || "22:00") &&
        !metrics.todayPaid &&
        localStorage.getItem(key) !== "sent"
      ) {
        localStorage.setItem(key, "sent");
        showReminder("scheduled");
      }
    }, 30_000);

    return () => window.clearInterval(interval);
  }, [metrics.today, metrics.todayPaid, settings.reminderTime]);

  async function requestPermission() {
    if (typeof Notification === "undefined") {
      setPermission("unsupported");
      return;
    }
    const next = await Notification.requestPermission();
    setPermission(next);
  }

  async function completeToday(event) {
    if (!event.target.checked || metrics.todayPaid) return;
    setSaving(true);
    try {
      await onQuickComplete();
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="panel reminder-panel" id="reminder">
      <div className="section-heading">
        <div>
          <h2>🔔 Nhắc góp quỹ mỗi ngày</h2>
          <p>Nộp 200.000đ vào quỹ Du lịch Nhật Bản</p>
        </div>
        <span className={`permission-chip permission-chip--${permission}`}>
          <ShieldCheck size={16} />
          {permission === "granted" ? "Đã bật thông báo" : permission === "denied" ? "Bị chặn" : "Chưa bật"}
        </span>
      </div>

      <div className="reminder-grid">
        <label className="task-check">
          <input type="checkbox" checked={metrics.todayPaid} onChange={completeToday} disabled={saving || metrics.todayPaid} />
          <span>
            <CheckCircle2 size={20} />
            {metrics.todayPaid ? "Hôm nay đã nộp" : `Xác nhận đã nộp ${formatVND(DAILY_DEPOSIT)}`}
          </span>
        </label>

        <label className="time-control">
          <Clock3 size={18} />
          <span>Thời gian nhắc</span>
          <input
            type="time"
            value={settings.reminderTime || "22:00"}
            onChange={(event) => onUpdateSettings({ reminderTime: event.target.value })}
          />
        </label>

        <button type="button" className="ghost-button" onClick={requestPermission}>
          <BellRing size={17} />
          Bật thông báo website
        </button>
        <button type="button" className="ghost-button" onClick={() => showReminder("test")}>
          <BellRing size={17} />
          Nhắc thử
        </button>
      </div>

      {toast ? <div className="toast-message">{toast}</div> : null}
    </section>
  );
}
