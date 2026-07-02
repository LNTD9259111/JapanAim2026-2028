import { forwardRef, useEffect, useMemo, useRef, useState } from "react";
import { Camera, Check, ImagePlus, RotateCcw, Save, Sparkles } from "lucide-react";
import { DAILY_DEPOSIT, MOTIVATIONS, STATUSES } from "../lib/constants";
import { toISODate } from "../lib/date";
import { formatVND } from "../lib/money";

function baseForm() {
  return {
    date: toISODate(),
    amount: DAILY_DEPOSIT,
    status: "Đã nộp",
    note: "",
    emotion: MOTIVATIONS[0],
    bill: null
  };
}

export const DepositForm = forwardRef(function DepositForm(
  { draft, editingEntry, onSubmit, onCancelEdit },
  ref
) {
  const [form, setForm] = useState(baseForm);
  const [saving, setSaving] = useState(false);
  const [previewUrl, setPreviewUrl] = useState("");
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!draft) return;
    setForm({
      ...baseForm(),
      ...draft,
      bill: null
    });
    setPreviewUrl("");
  }, [draft]);

  useEffect(() => {
    if (!editingEntry) return;
    setForm({
      date: editingEntry.date,
      amount: editingEntry.amount,
      status: editingEntry.status,
      note: editingEntry.note || "",
      emotion: editingEntry.emotion || "",
      bill: null
    });
    setPreviewUrl(editingEntry.billUrl || "");
  }, [editingEntry]);

  useEffect(() => {
    return () => {
      if (previewUrl?.startsWith("blob:")) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const amountLabel = useMemo(() => formatVND(form.amount), [form.amount]);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function addAmount(delta) {
    setForm((current) => ({
      ...current,
      amount: Math.max(0, Number(current.amount || 0) + delta)
    }));
  }

  function handleFile(file) {
    if (!file) return;
    if (previewUrl?.startsWith("blob:")) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(URL.createObjectURL(file));
    update("bill", file);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    const payload = new FormData();
    payload.append("date", form.date);
    payload.append("amount", String(form.amount));
    payload.append("status", form.status);
    payload.append("note", form.note);
    payload.append("emotion", form.emotion);
    if (form.bill) payload.append("bill", form.bill);

    try {
      await onSubmit(payload, editingEntry?.id);
      setForm(baseForm());
      setPreviewUrl("");
      if (fileInputRef.current) fileInputRef.current.value = "";
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="panel deposit-panel" id="deposit" ref={ref}>
      <div className="section-heading">
        <div>
          <h2>💴 Ghi tiền hằng ngày</h2>
          <p>Số tiền mặc định {formatVND(DAILY_DEPOSIT)} nhưng có thể chỉnh từng ngày.</p>
        </div>
        <span className="saved-chip">
          <Check size={15} />
          {editingEntry ? "Đang sửa" : "Sẵn sàng lưu"}
        </span>
      </div>

      <form className="deposit-form" onSubmit={handleSubmit}>
        <label>
          <span>Ngày nộp</span>
          <input type="date" value={form.date} onChange={(event) => update("date", event.target.value)} required />
        </label>

        <label>
          <span>Số tiền nộp</span>
          <input
            type="number"
            min="0"
            step="10000"
            value={form.amount}
            onChange={(event) => update("amount", Number(event.target.value))}
            required
          />
          <small>{amountLabel}</small>
        </label>

        <div className="quick-amounts" aria-label="Tăng nhanh số tiền">
          {[50_000, 100_000, 200_000, 500_000, 1_000_000].map((amount) => (
            <button type="button" key={amount} onClick={() => addAmount(amount)}>
              +{formatVND(amount, { hideCurrency: true })}
            </button>
          ))}
        </div>

        <label>
          <span>Trạng thái</span>
          <select value={form.status} onChange={(event) => update("status", event.target.value)}>
            {STATUSES.map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>
        </label>

        <label>
          <span>Cảm xúc hôm nay / động lực hôm nay</span>
          <select value={form.emotion} onChange={(event) => update("emotion", event.target.value)}>
            <option value="">Tự nhập ở ghi chú</option>
            {MOTIVATIONS.map((message) => (
              <option key={message}>{message}</option>
            ))}
          </select>
        </label>

        <label className="full-span">
          <span>Ghi chú</span>
          <textarea
            rows="3"
            placeholder="Ví dụ: Đã chuyển khoản sau giờ làm, gần hơn một chút tới Tokyo 🌸"
            value={form.note}
            onChange={(event) => update("note", event.target.value)}
          />
        </label>

        <div className="upload-area full-span">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={(event) => handleFile(event.target.files?.[0])}
            hidden
          />
          <button type="button" className="upload-box" onClick={() => fileInputRef.current?.click()}>
            {previewUrl ? (
              <img src={previewUrl} alt="Ảnh bill đang chọn" />
            ) : (
              <>
                <ImagePlus size={34} />
                <span>Upload ảnh bill / chuyển khoản</span>
              </>
            )}
          </button>
          <button type="button" className="ghost-button" onClick={() => fileInputRef.current?.click()}>
            <Camera size={17} />
            Chọn ảnh
          </button>
        </div>

        <div className="form-actions full-span">
          {editingEntry ? (
            <button type="button" className="ghost-button" onClick={onCancelEdit}>
              <RotateCcw size={17} />
              Hủy sửa
            </button>
          ) : null}
          <button className="primary-button" type="submit" disabled={saving}>
            {saving ? <Sparkles size={18} /> : <Save size={18} />}
            {saving ? "Đang lưu..." : editingEntry ? "Cập nhật giao dịch" : "Lưu giao dịch"}
          </button>
        </div>
      </form>
    </section>
  );
});
