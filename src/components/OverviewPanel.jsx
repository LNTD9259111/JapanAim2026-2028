import {
  CalendarClock,
  CheckCircle2,
  CircleDollarSign,
  Flame,
  Gauge,
  PiggyBank,
  PlaneTakeoff,
  TrendingDown,
  TrendingUp
} from "lucide-react";
import { DAILY_DEPOSIT, GOAL_AMOUNT, MILESTONES } from "../lib/constants";
import { formatDateVN } from "../lib/date";
import { formatPercent, formatVND } from "../lib/money";
import { MetricCard } from "./MetricCard";

function paceMessage(metrics) {
  if (metrics.remaining <= 0) {
    return "Sẵn sàng đi Nhật! Mục tiêu 120.000.000 VND đã hoàn thành 🇯🇵";
  }

  if (metrics.paceDelta >= 0) {
    return `Đang nhanh hơn kế hoạch ${formatVND(metrics.paceDelta)}. Cố lên, chuyến đi trong mơ đang gần hơn rồi ✈️`;
  }

  if (metrics.extraPerDayToCatchUp > 0) {
    return `Đang chậm hơn kế hoạch ${formatVND(Math.abs(metrics.paceDelta))}. Cần thêm khoảng ${formatVND(metrics.extraPerDayToCatchUp)}/ngày để đuổi kịp.`;
  }

  return `Đang chậm hơn nhịp 200.000đ ${formatVND(Math.abs(metrics.paceDelta))}, nhưng 200.000đ/ngày vẫn đủ để kịp mục tiêu.`;
}

export function OverviewPanel({ metrics }) {
  const progress = Math.min(100, Math.max(0, metrics.percentComplete));
  const currentSpeedDate = metrics.forecastByCurrentSpeed
    ? formatDateVN(metrics.forecastByCurrentSpeed)
    : "Chưa đủ dữ liệu";

  return (
    <section className="panel overview-panel" id="overview">
      <div className="section-heading">
        <div>
          <h2>🎯 Tổng quan quỹ</h2>
          <p>Mỗi 200.000đ hôm nay là một bước gần hơn tới Nhật Bản 🇯🇵</p>
        </div>
        <span className="target-date">
          <CalendarClock size={18} />
          Hạn mục tiêu {metrics.readableTargetDate}
        </span>
      </div>

      <div className="hero-stats">
        <MetricCard
          icon={<PiggyBank size={24} />}
          label="Đã tiết kiệm"
          value={formatVND(metrics.totalSaved)}
          helper="Số dư hiện tại"
          tone="success"
        />
        <MetricCard
          icon={<CircleDollarSign size={24} />}
          label="Mục tiêu"
          value={formatVND(GOAL_AMOUNT)}
          helper="Quỹ Du lịch Nhật Bản"
          tone="neutral"
        />
        <MetricCard
          icon={<TrendingDown size={24} />}
          label="Còn thiếu"
          value={formatVND(metrics.remaining)}
          helper="Cần góp thêm"
          tone="danger"
        />
      </div>

      <div className="progress-block">
        <div className="progress-block__top">
          <div>
            <strong>{formatPercent(progress, 2)}</strong>
            <span>đã hoàn thành mục tiêu</span>
          </div>
          <p>{formatVND(metrics.totalSaved)} / {formatVND(GOAL_AMOUNT)}</p>
        </div>
        <div className="progress-track" aria-label="Thanh tiến độ mục tiêu">
          <div className="progress-track__fill" style={{ width: `${progress}%` }} />
        </div>
        <div className="milestone-rail">
          {MILESTONES.map((milestone) => {
            const reached = progress >= milestone.percent;
            return (
              <div className={`milestone ${reached ? "is-reached" : ""}`} key={milestone.percent}>
                <span>{milestone.icon}</span>
                <strong>{milestone.percent}%</strong>
                <small>{milestone.label}</small>
              </div>
            );
          })}
        </div>
      </div>

      <div className="insight-grid">
        <MetricCard
          icon={<Gauge size={22} />}
          label="Ngày còn lại"
          value={`${metrics.daysLeft.toLocaleString("vi-VN")} ngày`}
          helper="đến 01/07/2028"
        />
        <MetricCard
          icon={<TrendingUp size={22} />}
          label="Cần tiết kiệm từ hôm nay"
          value={`${formatVND(metrics.dailyRequired)}/ngày`}
          helper="để đạt đúng hạn"
          tone={metrics.dailyRequired <= DAILY_DEPOSIT ? "success" : "warning"}
        />
        <MetricCard
          icon={<PlaneTakeoff size={22} />}
          label="Nếu nộp 200.000đ/ngày"
          value={metrics.onTimeAtDaily ? "Kịp mục tiêu" : "Chưa kịp"}
          helper={
            metrics.onTimeAtDaily
              ? `Dự kiến xong ${formatDateVN(metrics.forecastAtDaily)}`
              : `Dự kiến xong ${formatDateVN(metrics.forecastAtDaily)}`
          }
          tone={metrics.onTimeAtDaily ? "success" : "danger"}
        />
        <MetricCard
          icon={<CheckCircle2 size={22} />}
          label="Số ngày đã nộp"
          value={`${metrics.daysPaid.toLocaleString("vi-VN")} ngày`}
          helper="tính theo ngày có giao dịch"
          tone="success"
        />
        <MetricCard
          icon={<TrendingDown size={22} />}
          label="Số ngày bị bỏ lỡ"
          value={`${metrics.missedDates.length.toLocaleString("vi-VN")} ngày`}
          helper="không tính hôm nay trước khi nộp"
          tone={metrics.missedDates.length > 0 ? "warning" : "success"}
        />
        <MetricCard
          icon={<Flame size={22} />}
          label="Chuỗi nộp liên tục"
          value={`${metrics.currentStreak.toLocaleString("vi-VN")} ngày`}
          helper="streak hiện tại"
          tone="warning"
        />
        <MetricCard
          icon={<CalendarClock size={22} />}
          label="Hoàn thành theo tốc độ hiện tại"
          value={currentSpeedDate}
          helper={
            metrics.avgDailyFromStart > 0
              ? `${formatVND(metrics.avgDailyFromStart)}/ngày từ lúc bắt đầu`
              : "Hãy ghi giao dịch đầu tiên"
          }
        />
      </div>

      <div className={`pace-note ${metrics.paceDelta >= 0 ? "pace-note--good" : "pace-note--watch"}`}>
        {paceMessage(metrics)}
      </div>
    </section>
  );
}
