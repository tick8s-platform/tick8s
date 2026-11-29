import {
  addDaysIso,
  addMinutesToTime12h,
  getTodayIsoDate,
} from "../ui/date-time-utils";

export type ShowFormat = "single" | "recurring";

export interface QuickEventFormData {
  posterUrl: string | null;
  posterBlob: Blob | null;
  title: string;
  description: string;
  category: string;
  city: string;
  venueName: string;
  venueAddress: string;
  showFormat: ShowFormat;
  startDate: string;
  startTime: string;
  endDate: string;
  endTime: string;
  ticketPrice: number | "";
  ticketCapacity: number | "";
  organizerName: string;
}

export const INDIAN_CITIES = [
  "Sasaram",
  "Rohtas",
  "Surat",
  "Ahmedabad",
  "Vadodara",
  "Rajkot",
  "Patna",
  "Gaya",
  "Muzaffarpur",
  "Bhagalpur",
  "Darbhanga",
  "Ara",
  "Varanasi",
  "Lucknow",
  "Kanpur",
  "Prayagraj",
  "Gorakhpur",
  "Agra",
  "Noida",
  "Ghaziabad",
  "Delhi NCR",
  "Gurugram",
  "Faridabad",
  "Mumbai",
  "Navi Mumbai",
  "Thane",
  "Pune",
  "Nagpur",
  "Nashik",
  "Chhatrapati Sambhajinagar",
  "Bengaluru",
  "Mysuru",
  "Mangaluru",
  "Hyderabad",
  "Warangal",
  "Chennai",
  "Coimbatore",
  "Madurai",
  "Kochi",
  "Thiruvananthapuram",
  "Kozhikode",
  "Kolkata",
  "Siliguri",
  "Durgapur",
  "Jaipur",
  "Udaipur",
  "Jodhpur",
  "Kota",
  "Indore",
  "Bhopal",
  "Jabalpur",
  "Gwalior",
  "Ujjain",
  "Raipur",
  "Bilaspur",
  "Ranchi",
  "Jamshedpur",
  "Dhanbad",
  "Bhubaneswar",
  "Cuttack",
  "Chandigarh",
  "Mohali",
  "Ludhiana",
  "Amritsar",
  "Jalandhar",
  "Dehradun",
  "Guwahati",
  "Goa",
  "Visakhapatnam",
  "Vijayawada",
] as const;

export const EVENT_CATEGORIES = [
  "Music & Concerts",
  "Comedy & Standup",
  "College Fest",
  "Garba & Navratri",
  "Workshops & Meetups",
  "Club & Nightlife",
  "Sports & Fitness",
  "Theatre & Culture",
] as const;

/** Generates all 96 15-minute intervals from 12:00 AM to 11:45 PM. */
export const TIME_SLOTS_15M: string[] = Array.from({ length: 96 }, (_, idx) => {
  const totalMinutes = idx * 15;
  const hour24 = Math.floor(totalMinutes / 60);
  const minute = totalMinutes % 60;
  const period = hour24 >= 12 ? "PM" : "AM";
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  const minStr = minute.toString().padStart(2, "0");
  return `${hour12.toString().padStart(2, "0")}:${minStr} ${period}`;
});

export function addOneHourToSlot(slot: string): string {
  return addMinutesToTime12h(slot, 60);
}

export function getTomorrowDateString(): string {
  return addDaysIso(getTodayIsoDate(), 1);
}

export const DEFAULT_QUICK_CREATE_POSTER = "/assets/events/quick-create-sample.webp";

export const QUICK_CREATE_GALLERY_IMAGES = [
  "/assets/events/quick-create-gallery-1.webp",
  "/assets/events/quick-create-gallery-2.webp",
  "/assets/events/quick-create-gallery-3.webp",
  "/assets/events/quick-create-gallery-4.webp",
] as const;

export const INITIAL_QUICK_EVENT: QuickEventFormData = {
  posterUrl: null,
  posterBlob: null,
  title: "",
  description: "",
  category: "Music & Concerts",
  city: "Sasaram",
  venueName: "",
  venueAddress: "",
  showFormat: "single",
  startDate: getTomorrowDateString(),
  startTime: "10:00 AM",
  endDate: getTomorrowDateString(),
  endTime: "11:00 AM",
  ticketPrice: 499,
  ticketCapacity: 100,
  organizerName: "Tick8's Partner",
};
