import type { Metadata } from "next";
import { EventDetailView } from "../../../components/event-detail-view";
import { getEvent, getEvents } from "../../../lib/api";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  try {
    const event = await getEvent(slug);
    return {
      title: `${event.title} · tick8's`,
      description: event.description,
      openGraph: {
        title: event.title,
        description: event.description,
        images: event.heroImage ? [{ url: event.heroImage }] : [],
      },
    };
  } catch {
    return { title: "Event · tick8's" };
  }
}

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [event, allEvents] = await Promise.all([getEvent(slug), getEvents()]);

  const relatedEvents = allEvents
    .filter((item) => item.id !== event.id)
    .sort((a, b) => {
      const aMatch =
        a.district.toLowerCase() === event.district.toLowerCase() ||
        a.category.toLowerCase() === event.category.toLowerCase()
          ? 0
          : 1;
      const bMatch =
        b.district.toLowerCase() === event.district.toLowerCase() ||
        b.category.toLowerCase() === event.category.toLowerCase()
          ? 0
          : 1;
      return aMatch - bMatch;
    })
    .slice(0, 4);

  const organizerEventCount = allEvents.filter(
    (item) => item.organizationId === event.organizationId,
  ).length;

  return (
    <EventDetailView
      event={event}
      relatedEvents={relatedEvents}
      organizerEventCount={organizerEventCount}
    />
  );
}
