import { Heart, MapPinned, Sparkles, SunMedium } from "lucide-react";

export function TravelVisual({ metrics }) {
  return (
    <section className="panel visual-panel" id="travel-visual">
      <img src="/assets/anime-dream-hero.png" alt="Minh họa anime nhẹ nhàng về giấc mơ du lịch Nhật Bản" />
      <div className="visual-panel__overlay">
        <div>
          <p>Giấc mơ Nhật Bản</p>
          <strong>{Math.round(metrics.percentComplete).toLocaleString("vi-VN")}%</strong>
        </div>
        <span>🌿 🌸 JP</span>
      </div>
      <div className="travel-mini-grid">
        <span><Sparkles size={17} /> Anime vibe</span>
        <span><SunMedium size={17} /> Ngày nắng</span>
        <span><Heart size={17} /> Ước mơ</span>
        <span><MapPinned size={17} /> Lịch trình</span>
      </div>
    </section>
  );
}
