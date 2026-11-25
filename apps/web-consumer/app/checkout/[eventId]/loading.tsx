import { SkeletonBar } from "../../../components/skeletons";

export default function CheckoutLoading() {
  return (
    <section className="page-top section">
      <div className="page-frame" style={{ maxWidth: 740 }}>
        {/* Back link skeleton */}
        <div style={{ marginBottom: 24 }}>
          <SkeletonBar width={120} height={14} radius={4} />
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr",
            gap: 20,
          }}
        >
          {/* Event banner skeleton */}
          <div
            style={{
              height: 160,
              borderRadius: 12,
              background: "rgba(14,22,36,0.85)",
              border: "1px solid rgba(255,255,255,0.08)",
              overflow: "hidden",
              position: "relative",
            }}
          >
            <div
              className="tick8s-sk-bar tick8s-sk-bar--surface"
              style={{ width: "100%", height: "100%" }}
              aria-hidden="true"
            />
          </div>

          {/* Tier selector skeleton */}
          <div
            style={{
              background: "rgba(14,22,36,0.85)",
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: 12,
              padding: 24,
              display: "grid",
              gap: 14,
            }}
          >
            <SkeletonBar width={100} height={12} radius={4} />
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "14px 16px",
                  borderRadius: 10,
                  background: "rgba(255,255,255,0.03)",
                  border: "1px solid rgba(255,255,255,0.07)",
                }}
              >
                <SkeletonBar width={120 + i * 20} height={12} radius={4} />
                <SkeletonBar width={60} height={18} radius={4} tone="mint" />
              </div>
            ))}
          </div>

          {/* Attendee fields skeleton */}
          <div
            style={{
              background: "rgba(14,22,36,0.85)",
              border: "1px solid rgba(255,255,255,0.08)",
              borderRadius: 12,
              padding: 24,
              display: "grid",
              gap: 16,
            }}
          >
            <SkeletonBar width={130} height={12} radius={4} />
            {[0, 1].map((i) => (
              <div key={i} style={{ display: "grid", gap: 8 }}>
                <SkeletonBar width={80} height={10} radius={4} />
                <SkeletonBar width="100%" height={44} radius={8} tone="surface" />
              </div>
            ))}
          </div>

          {/* CTA skeleton */}
          <SkeletonBar width="100%" height={52} radius={0} tone="mint" />
        </div>
      </div>
    </section>
  );
}
