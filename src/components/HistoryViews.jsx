import { useMemo, useState } from "react";
import {
  CalendarDays,
  Edit3,
  GalleryHorizontalEnd,
  Image,
  ListFilter,
  Table2,
  Trash2,
  WalletCards
} from "lucide-react";
import { DAILY_DEPOSIT, GOAL_AMOUNT } from "../lib/constants";
import { buildEntryRows, isPaidStatus } from "../lib/calculations";
import { daysInMonth, formatDateVN, formatMonthVN, monthKey, toISODate } from "../lib/date";
import { formatPercent, formatVND } from "../lib/money";

const tabs = [
  { id: "table", label: "Bảng", icon: Table2 },
  { id: "calendar", label: "Calendar", icon: CalendarDays },
  { id: "gallery", label: "Gallery bill", icon: GalleryHorizontalEnd },
  { id: "monthly", label: "Theo tháng", icon: WalletCards },
  { id: "missed", label: "Ngày chưa nộp", icon: ListFilter },
  { id: "this-month", label: "Tháng này", icon: CalendarDays }
];

function statusClass(status) {
  if (status === "Đã nộp") return "status-pill status-pill--paid";
  if (status === "Nộp bù") return "status-pill status-pill--catchup";
  return "status-pill status-pill--missed";
}

function EmptyState({ text }) {
  return (
    <div className="empty-state">
      <span>🌸</span>
      <p>{text}</p>
    </div>
  );
}

function HistoryTable({ rows, onEdit, onDelete }) {
  if (!rows.length) {
    return <EmptyState text="Chưa có dòng lịch sử nào. Hãy lưu giao dịch đầu tiên hôm nay." />;
  }

  return (
    <div className="table-wrap">
      <table className="history-table">
        <thead>
          <tr>
            <th>Ngày nộp</th>
            <th>Số tiền nộp</th>
            <th>Ảnh bill / chuyển khoản</th>
            <th>Ghi chú</th>
            <th>Trạng thái</th>
            <th>Tháng</th>
            <th>Tuần</th>
            <th>% đóng góp</th>
            <th>Số dư sau lần nộp</th>
            <th>Cảm xúc / động lực</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>{formatDateVN(row.date)}</td>
              <td>{formatVND(row.amount)}</td>
              <td>
                {row.billUrl ? (
                  <a className="bill-link" href={row.billUrl} target="_blank" rel="noreferrer">
                    <img src={row.billUrl} alt={`Bill ngày ${formatDateVN(row.date)}`} />
                    Xem bill
                  </a>
                ) : (
                  <span className="muted-text">Chưa có ảnh</span>
                )}
              </td>
              <td className="note-cell">{row.note || "—"}</td>
              <td><span className={statusClass(row.status)}>{row.status}</span></td>
              <td>{row.month}</td>
              <td>{row.week}</td>
              <td>{formatPercent(row.contributionPercent, 3)}</td>
              <td>{formatVND(row.balanceAfter)}</td>
              <td className="note-cell">{row.emotion || "—"}</td>
              <td>
                <div className="row-actions">
                  <button type="button" className="icon-button" onClick={() => onEdit(row)} aria-label="Sửa giao dịch">
                    <Edit3 size={16} />
                  </button>
                  <button type="button" className="icon-button icon-button--danger" onClick={() => onDelete(row)} aria-label="Xóa giao dịch">
                    <Trash2 size={16} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function CalendarView({ entries, metrics }) {
  const [viewMonth, setViewMonth] = useState(monthKey(metrics.today));
  const [year, month] = viewMonth.split("-").map(Number);
  const monthIndex = month - 1;
  const firstDay = new Date(year, monthIndex, 1);
  const blankCells = (firstDay.getDay() + 6) % 7;
  const totalDays = daysInMonth(year, monthIndex);
  const entriesByDate = useMemo(() => {
    const map = new Map();
    for (const entry of entries) {
      const list = map.get(entry.date) || [];
      list.push(entry);
      map.set(entry.date, list);
    }
    return map;
  }, [entries]);

  function changeMonth(delta) {
    const next = new Date(year, monthIndex + delta, 1);
    setViewMonth(`${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, "0")}`);
  }

  const cells = [
    ...Array.from({ length: blankCells }, (_, index) => ({ type: "blank", key: `blank-${index}` })),
    ...Array.from({ length: totalDays }, (_, index) => {
      const date = `${year}-${String(month).padStart(2, "0")}-${String(index + 1).padStart(2, "0")}`;
      const dayEntries = entriesByDate.get(date) || [];
      const paidAmount = dayEntries.reduce((sum, entry) => sum + (isPaidStatus(entry.status) ? Number(entry.amount) || 0 : 0), 0);
      const hasCatchup = dayEntries.some((entry) => entry.status === "Nộp bù");
      const isPaid = paidAmount > 0;
      const isMissed = metrics.missedIncludingToday.includes(date);
      return {
        type: "day",
        key: date,
        date,
        day: index + 1,
        amount: paidAmount,
        state: isPaid ? (hasCatchup ? "catchup" : "paid") : isMissed ? "missed" : "open"
      };
    })
  ];

  return (
    <div className="calendar-view">
      <div className="calendar-toolbar">
        <button type="button" className="ghost-button" onClick={() => changeMonth(-1)}>Tháng trước</button>
        <strong>{formatMonthVN(viewMonth)}</strong>
        <button type="button" className="ghost-button" onClick={() => changeMonth(1)}>Tháng sau</button>
      </div>
      <div className="calendar-grid">
        {["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((day) => (
          <span className="weekday" key={day}>{day}</span>
        ))}
        {cells.map((cell) =>
          cell.type === "blank" ? (
            <span className="calendar-cell calendar-cell--blank" key={cell.key} />
          ) : (
            <span className={`calendar-cell calendar-cell--${cell.state}`} key={cell.key}>
              <strong>{cell.day}</strong>
              {cell.amount > 0 ? <small>{formatVND(cell.amount, { hideCurrency: true })}</small> : <small>{cell.state === "missed" ? "Chưa nộp" : ""}</small>}
            </span>
          )
        )}
      </div>
      <div className="calendar-legend">
        <span><i className="dot dot--paid" /> Đã nộp</span>
        <span><i className="dot dot--catchup" /> Nộp bù</span>
        <span><i className="dot dot--missed" /> Chưa nộp</span>
      </div>
    </div>
  );
}

function GalleryView({ rows }) {
  const images = rows.filter((row) => row.billUrl);
  if (!images.length) {
    return <EmptyState text="Chưa có ảnh bill nào. Khi upload bill, ảnh sẽ xuất hiện trong gallery theo từng ngày." />;
  }

  return (
    <div className="gallery-grid">
      {images.map((row) => (
        <a className="gallery-card" href={row.billUrl} target="_blank" rel="noreferrer" key={row.id}>
          <img src={row.billUrl} alt={`Bill ngày ${formatDateVN(row.date)}`} />
          <strong>{formatDateVN(row.date)}</strong>
          <span>{formatVND(row.amount)}</span>
        </a>
      ))}
    </div>
  );
}

function MonthlyView({ metrics }) {
  if (!metrics.monthlyStats.length) {
    return <EmptyState text="Chưa có tháng nào có giao dịch đã nộp." />;
  }

  return (
    <div className="monthly-list">
      {metrics.monthlyStats.map((month) => (
        <article className="monthly-row" key={month.key}>
          <div>
            <strong>{month.label}</strong>
            <span>{month.paidDays} ngày đã nộp · {month.entries} giao dịch</span>
          </div>
          <div className="monthly-row__bar">
            <i style={{ width: `${Math.min(100, month.percentOfGoal)}%` }} />
          </div>
          <div>
            <strong>{formatVND(month.total)}</strong>
            <span>TB {formatVND(month.average)}/ngày</span>
          </div>
        </article>
      ))}
    </div>
  );
}

function MissedView({ metrics, entries, onCatchUp }) {
  const missed = metrics.missedIncludingToday;
  const explicitRows = new Set(entries.filter((entry) => entry.status === "Chưa nộp").map((entry) => entry.date));
  if (!missed.length) {
    return <EmptyState text="Không có ngày nào bị bỏ lỡ. Chuỗi tiết kiệm đang rất đẹp 🌸" />;
  }

  return (
    <div className="missed-list">
      {missed.map((date) => (
        <article className="missed-row" key={date}>
          <div>
            <strong>{formatDateVN(date)}</strong>
            <span>{explicitRows.has(date) ? "Đã ghi trạng thái Chưa nộp" : "Chưa có giao dịch đã nộp"}</span>
          </div>
          <span className="status-pill status-pill--missed">Chưa nộp</span>
          <strong>{formatVND(DAILY_DEPOSIT)}</strong>
          <button type="button" className="ghost-button" onClick={() => onCatchUp(date)}>
            Nộp bù
          </button>
        </article>
      ))}
    </div>
  );
}

export function HistoryViews({ entries, metrics, onEdit, onDelete, onCatchUp }) {
  const [activeTab, setActiveTab] = useState("table");
  const rows = useMemo(() => buildEntryRows(entries), [entries]);
  const thisMonth = monthKey(toISODate());
  const thisMonthRows = rows.filter((row) => monthKey(row.date) === thisMonth);

  const visibleRows = activeTab === "this-month" ? thisMonthRows : rows;

  return (
    <section className="panel history-panel" id="history">
      <div className="section-heading">
        <div>
          <h2>📒 Database “Lịch sử góp quỹ”</h2>
          <p>Bảng dữ liệu có ảnh bill, trạng thái, tháng, tuần, số dư và cảm xúc từng ngày.</p>
        </div>
        <span className="target-date">
          <Image size={17} />
          {rows.filter((row) => row.billUrl).length.toLocaleString("vi-VN")} bill
        </span>
      </div>

      <div className="view-tabs">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              type="button"
              className={activeTab === tab.id ? "is-active" : ""}
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
            >
              <Icon size={17} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab === "table" ? <HistoryTable rows={visibleRows} onEdit={onEdit} onDelete={onDelete} /> : null}
      {activeTab === "this-month" ? <HistoryTable rows={visibleRows} onEdit={onEdit} onDelete={onDelete} /> : null}
      {activeTab === "calendar" ? <CalendarView entries={entries} metrics={metrics} /> : null}
      {activeTab === "gallery" ? <GalleryView rows={rows} /> : null}
      {activeTab === "monthly" ? <MonthlyView metrics={metrics} /> : null}
      {activeTab === "missed" ? <MissedView metrics={metrics} entries={entries} onCatchUp={onCatchUp} /> : null}
    </section>
  );
}
