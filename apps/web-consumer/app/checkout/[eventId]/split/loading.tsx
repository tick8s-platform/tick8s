import { SkeletonBar } from "../../../../components/skeletons";

export default function SplitLoading() {
  return (
    <section className="page-top section">
      <div className="page-frame" style={{ maxWidth: 740 }}>
        <div style={{ marginBottom: 24 }}>
          <SkeletonBar width={140} height={14} radius={4} />
        </div>

        <div
          style={{
            background: "rgba(14,22,36,0.85)",
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: 12,
            padding: 24,
            display: "grid",
            gap: 20,
          }}
        >
          <div style={{ display: "grid", gap: 8 }}>
            <SkeletonBar width={180} height={22} radius={4} />
            <SkeletonBar width={300} height={12} radius={4} />
          </div>

          {/* Squad member rows */}
          {[0, 1, 2, 3].map((i) => (
            <div
              key={i}
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                padding: "14px 0",
                borderTop: i === 0 ? "1px solid rgba(255,255,255,0.08)" : undefined,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <SkeletonBar width={36} height={36} radius={18} />
                <SkeletonBar width={80 + i * 15} height={12} radius={4} />
              </div>
              <SkeletonBar width={70} height={28} radius={6} tone={i === 0 ? "mint" : "surface"} />
            </div>
          ))}

          <SkeletonBar width="100%" height={48} radius={0} tone="mint" />
        </div>
      </div>
    </section>
  );
}
