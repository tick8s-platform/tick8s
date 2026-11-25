import { SkeletonBar } from "../../components/skeletons";

export default function TicketsLoading() {
  return (
    <section className="page-top section" aria-busy="true" aria-label="Loading pass vault">
      <div className="page-frame" style={{ maxWidth: 820 }}>
        <div style={{ display: "grid", gap: 10, marginBottom: 24 }}>
          <SkeletonBar width={220} height={34} radius={6} />
          <SkeletonBar width={360} height={14} radius={4} />
        </div>

        <div style={{ display: "grid", gap: 12 }}>
          {[0, 1].map((idx) => (
            <div
              key={idx}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 16,
                padding: "18px 20px",
                borderRadius: 12,
                background: "rgba(14, 22, 36, 0.88)",
                border: "1px solid rgba(255, 255, 255, 0.08)",
              }}
            >
              <div style={{ display: "grid", gap: 8, flex: 1 }}>
                <SkeletonBar width={132} height={12} radius={4} tone="mint" />
                <SkeletonBar width="58%" height={20} radius={4} />
                <SkeletonBar width="42%" height={12} radius={4} />
              </div>
              <SkeletonBar width={96} height={44} radius={8} tone="mint" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
