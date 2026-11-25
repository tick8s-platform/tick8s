import { SkeletonBar } from "../../../components/skeletons";

export default function SplitRoomLoading() {
  return (
    <section className="page-top section" aria-busy="true" aria-label="Loading squad split room">
      <div className="page-frame" style={{ maxWidth: 980 }}>
        <SkeletonBar width={140} height={14} radius={4} style={{ marginBottom: 18 }} />
        <SkeletonBar width={260} height={32} radius={6} style={{ marginBottom: 8 }} />
        <SkeletonBar width={320} height={14} radius={4} style={{ marginBottom: 24 }} />

        <div
          style={{
            background: "rgba(14, 22, 36, 0.85)",
            border: "1px solid rgba(255, 255, 255, 0.08)",
            borderRadius: 12,
            padding: 20,
            marginBottom: 20,
            display: "grid",
            gap: 14,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <SkeletonBar width={140} height={16} radius={4} tone="mint" />
            <SkeletonBar width={96} height={14} radius={4} />
          </div>
          <SkeletonBar width="100%" height={8} radius={99} tone="mint" />
          <div style={{ display: "flex", gap: 10 }}>
            <SkeletonBar width={160} height={40} radius={8} />
            <SkeletonBar width={140} height={40} radius={8} />
          </div>
        </div>

        <div style={{ display: "grid", gap: 10 }}>
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: 16,
                borderRadius: 10,
                background: "rgba(14, 22, 36, 0.85)",
                border: "1px solid rgba(255, 255, 255, 0.08)",
              }}
            >
              <div style={{ display: "grid", gap: 6 }}>
                <SkeletonBar width={110} height={15} radius={4} />
                <SkeletonBar width={74} height={12} radius={4} />
              </div>
              <SkeletonBar width={96} height={36} radius={8} tone={i === 0 ? "mint" : "surface"} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
