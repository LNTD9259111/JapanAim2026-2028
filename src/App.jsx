import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BellRing,
  CalendarDays,
  ClipboardList,
  Home,
  Loader2,
  PiggyBank,
  Settings,
  TableProperties,
  WalletCards
} from "lucide-react";
import { BudgetTable } from "./components/BudgetTable";
import { DepositForm } from "./components/DepositForm";
import { HistoryViews } from "./components/HistoryViews";
import { OverviewPanel } from "./components/OverviewPanel";
import { ReminderPanel } from "./components/ReminderPanel";
import { TravelVisual } from "./components/TravelVisual";
import { DAILY_DEPOSIT, DEFAULT_BUDGETS, GOAL_AMOUNT, MOTIVATIONS, TARGET_DATE } from "./lib/constants";
import { calculateDashboard } from "./lib/calculations";
import { formatDateVN } from "./lib/date";
import { formatVND } from "./lib/money";

const defaultSettings = {
  goalAmount: GOAL_AMOUNT,
  targetDate: TARGET_DATE,
  dailyDeposit: DAILY_DEPOSIT,
  reminderTime: "22:00",
  savingsStartDate: ""
};

function NavLink({ href, icon, children }) {
  return (
    <a href={href}>
      {icon}
      <span>{children}</span>
    </a>
  );
}

export default function App() {
  const [appState, setAppState] = useState({
    settings: defaultSettings,
    entries: [],
    budgets: DEFAULT_BUDGETS
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingEntry, setEditingEntry] = useState(null);
  const [formDraft, setFormDraft] = useState(null);
  const depositRef = useRef(null);

  const metrics = useMemo(
    () => calculateDashboard(appState.entries, appState.settings),
    [appState.entries, appState.settings]
  );

  const loadState = useCallback(async () => {
    const response = await fetch("/api/state");
    if (!response.ok) throw new Error("Không tải được dữ liệu quỹ.");
    const data = await response.json();
    setAppState({
      settings: { ...defaultSettings, ...data.settings },
      entries: data.entries || [],
      budgets: data.budgets?.length ? data.budgets : DEFAULT_BUDGETS
    });
  }, []);

  useEffect(() => {
    loadState()
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [loadState]);

  function scrollToDeposit() {
    window.setTimeout(() => depositRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  }

  async function submitEntry(payload, id) {
    setError("");
    const response = await fetch(id ? `/api/entries/${id}` : "/api/entries", {
      method: id ? "PUT" : "POST",
      body: payload
    });

    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      const message = body.error || "Không lưu được giao dịch.";
      setError(message);
      throw new Error(message);
    }

    await loadState();
    setEditingEntry(null);
    setFormDraft(null);
  }

  async function deleteEntry(row) {
    const ok = window.confirm(`Xóa giao dịch ngày ${formatDateVN(row.date)}?`);
    if (!ok) return;

    setError("");
    const response = await fetch(`/api/entries/${row.id}`, { method: "DELETE" });
    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      setError(body.error || "Không xóa được giao dịch.");
      return;
    }
    await loadState();
  }

  function editEntry(row) {
    setFormDraft(null);
    setEditingEntry(row);
    scrollToDeposit();
  }

  function createCatchUpDraft(date) {
    setEditingEntry(null);
    setFormDraft({
      nonce: Date.now(),
      date,
      amount: DAILY_DEPOSIT,
      status: "Nộp bù",
      note: `Nộp bù cho ngày ${formatDateVN(date)}`,
      emotion: MOTIVATIONS[1]
    });
    scrollToDeposit();
  }

  async function quickCompleteToday() {
    const payload = new FormData();
    payload.append("date", metrics.today);
    payload.append("amount", String(DAILY_DEPOSIT));
    payload.append("status", "Đã nộp");
    payload.append("note", "Đánh dấu hoàn thành từ checklist nhắc góp quỹ.");
    payload.append("emotion", MOTIVATIONS[0]);
    await submitEntry(payload);
  }

  async function updateSettings(partial) {
    setError("");
    setAppState((current) => ({
      ...current,
      settings: { ...current.settings, ...partial }
    }));

    const response = await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(partial)
    });

    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      setError(body.error || "Không lưu được cài đặt.");
      await loadState();
      return;
    }

    await loadState();
  }

  async function saveBudgets(budgets) {
    setError("");
    const response = await fetch("/api/budgets", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ budgets })
    });

    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      setError(body.error || "Không lưu được ngân sách.");
      return;
    }

    await loadState();
  }

  if (loading) {
    return (
      <main className="loading-screen">
        <Loader2 className="spin" size={34} />
        <span>Đang mở quỹ Du lịch Nhật Bản...</span>
      </main>
    );
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand-block">
          <span className="brand-mark">🇯🇵</span>
          <div>
            <strong>Quỹ Nhật Bản</strong>
            <small>Travel savings</small>
          </div>
        </div>

        <nav className="side-nav" aria-label="Điều hướng dashboard">
          <NavLink href="#overview" icon={<Home size={18} />}>Tổng quan</NavLink>
          <NavLink href="#deposit" icon={<PiggyBank size={18} />}>Ghi tiền hằng ngày</NavLink>
          <NavLink href="#reminder" icon={<BellRing size={18} />}>Nhắc góp quỹ</NavLink>
          <NavLink href="#history" icon={<TableProperties size={18} />}>Lịch sử góp quỹ</NavLink>
          <NavLink href="#budget" icon={<WalletCards size={18} />}>Ngân sách phụ</NavLink>
          <NavLink href="#settings" icon={<Settings size={18} />}>Mốc mục tiêu</NavLink>
        </nav>

        <div className="sidebar-quote">
          <span>“</span>
          <p>Tích tiểu thành đại, mỗi ngày một bước gần hơn đến Nhật Bản!</p>
          <i>⛩️</i>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <h1>Quỹ Du lịch Nhật Bản ✈️🇯🇵</h1>
            <p>Mục tiêu {formatVND(GOAL_AMOUNT)} trước ngày {formatDateVN(TARGET_DATE)}</p>
          </div>
          <div className="topbar-actions">
            <span><CalendarDays size={17} /> Hôm nay {formatDateVN(metrics.today)}</span>
            <a className="primary-button" href="#deposit">
              <ClipboardList size={18} />
              Nộp hôm nay
            </a>
          </div>
        </header>

        {error ? <div className="error-banner">{error}</div> : null}

        <div className="dashboard-grid">
          <div className="content-stack">
            <OverviewPanel metrics={metrics} />
            <ReminderPanel
              settings={appState.settings}
              metrics={metrics}
              onUpdateSettings={updateSettings}
              onQuickComplete={quickCompleteToday}
            />
          </div>
          <div className="side-stack">
            <TravelVisual metrics={metrics} />
            <DepositForm
              ref={depositRef}
              draft={formDraft}
              editingEntry={editingEntry}
              onSubmit={submitEntry}
              onCancelEdit={() => setEditingEntry(null)}
            />
          </div>
        </div>

        <HistoryViews
          entries={appState.entries}
          metrics={metrics}
          onEdit={editEntry}
          onDelete={deleteEntry}
          onCatchUp={createCatchUpDraft}
        />

        <BudgetTable budgets={appState.budgets} onSave={saveBudgets} />

        <section className="panel settings-panel" id="settings">
          <div className="section-heading">
            <div>
              <h2>🎌 Mốc mục tiêu</h2>
              <p>Đích đến vẫn là 01/07/2028 với nhịp góp dự kiến 200.000đ mỗi ngày.</p>
            </div>
          </div>
          <div className="settings-grid">
            <span>Mục tiêu: <strong>{formatVND(GOAL_AMOUNT)}</strong></span>
            <span>Hạn mục tiêu: <strong>{formatDateVN(TARGET_DATE)}</strong></span>
            <span>Mỗi ngày dự kiến nộp: <strong>{formatVND(DAILY_DEPOSIT)}</strong></span>
            <label>
              Ngày bắt đầu theo dõi
              <input
                type="date"
                value={appState.settings.savingsStartDate || metrics.today}
                onChange={(event) => updateSettings({ savingsStartDate: event.target.value })}
              />
            </label>
          </div>
        </section>
      </main>
    </div>
  );
}
