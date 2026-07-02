import { useEffect, useMemo, useState } from "react";
import { Plus, Save, Trash2 } from "lucide-react";
import { GOAL_AMOUNT } from "../lib/constants";
import { formatPercent, formatVND } from "../lib/money";

export function BudgetTable({ budgets, onSave }) {
  const [draft, setDraft] = useState(budgets);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(budgets);
  }, [budgets]);

  const total = useMemo(() => draft.reduce((sum, item) => sum + (Number(item.amount) || 0), 0), [draft]);
  const delta = GOAL_AMOUNT - total;

  function update(index, field, value) {
    setDraft((current) =>
      current.map((item, itemIndex) =>
        itemIndex === index
          ? {
              ...item,
              [field]: field === "amount" ? Number(value) : value
            }
          : item
      )
    );
  }

  function addRow() {
    setDraft((current) => [
      ...current,
      {
        id: `custom-${Date.now()}`,
        icon: "💴",
        category: "Mục ngân sách mới",
        amount: 0
      }
    ]);
  }

  function removeRow(index) {
    setDraft((current) => current.filter((_, itemIndex) => itemIndex !== index));
  }

  async function save() {
    setSaving(true);
    try {
      await onSave(draft);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="panel budget-panel" id="budget">
      <div className="section-heading">
        <div>
          <h2>🧾 Ngân sách phụ</h2>
          <p>Chia nhỏ 120.000.000 VND thành các khoản cho chuyến đi.</p>
        </div>
        <span className={`budget-total ${delta === 0 ? "is-balanced" : ""}`}>
          Tổng {formatVND(total)}
        </span>
      </div>

      <div className="budget-table">
        {draft.map((item, index) => {
          const share = GOAL_AMOUNT > 0 ? (Number(item.amount) || 0) / GOAL_AMOUNT * 100 : 0;
          return (
            <article className="budget-row" key={item.id}>
              <input
                className="emoji-input"
                value={item.icon}
                onChange={(event) => update(index, "icon", event.target.value)}
                aria-label="Emoji ngân sách"
              />
              <input
                className="category-input"
                value={item.category}
                onChange={(event) => update(index, "category", event.target.value)}
                aria-label="Tên mục ngân sách"
              />
              <input
                type="number"
                min="0"
                step="100000"
                value={item.amount}
                onChange={(event) => update(index, "amount", event.target.value)}
                aria-label="Số tiền ngân sách"
              />
              <div className="budget-share">
                <span>{formatPercent(share, 1)}</span>
                <i><b style={{ width: `${Math.min(100, share)}%` }} /></i>
              </div>
              <button type="button" className="icon-button icon-button--danger" onClick={() => removeRow(index)} aria-label="Xóa mục ngân sách">
                <Trash2 size={16} />
              </button>
            </article>
          );
        })}
      </div>

      <div className="budget-footer">
        <span>
          {delta === 0
            ? "Tổng ngân sách đang khớp mục tiêu 120.000.000 VND."
            : delta > 0
              ? `Còn ${formatVND(delta)} chưa phân bổ.`
              : `Đang vượt mục tiêu ${formatVND(Math.abs(delta))}.`}
        </span>
        <div>
          <button type="button" className="ghost-button" onClick={addRow}>
            <Plus size={17} />
            Thêm mục
          </button>
          <button type="button" className="primary-button" onClick={save} disabled={saving}>
            <Save size={18} />
            {saving ? "Đang lưu..." : "Lưu ngân sách"}
          </button>
        </div>
      </div>
    </section>
  );
}
