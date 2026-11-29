import type { Metadata } from "next";
import { SocialTick8sView } from "../../components/social-tick8s-view";

export const metadata: Metadata = {
  title: "Social Tick8's · Community Impact & Group Memories",
  description:
    "Support local children's learning kits and street animal care via checkout round-ups and browse shared district event memories.",
};

export default function SocialTick8sPage() {
  return (
    <section className="page-top section">
      <div className="page-frame" style={{ maxWidth: 980 }}>
        <SocialTick8sView />
      </div>
    </section>
  );
}
