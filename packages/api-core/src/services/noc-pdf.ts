import PDFDocument from "pdfkit";
export interface NocDetails {
  eventTitle: string;
  venueName: string;
  venueAddress: string;
  startsAt: string;
  expectedAttendees: number;
  securityDeployment: string;
  organizerName: string;
  authority: "police" | "sdo";
}
export function generateNocPdf(details: NocDetails): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    const document = new PDFDocument({ size: "A4", margin: 54 });
    const chunks: Buffer[] = [];
    document.on("data", (chunk: Buffer) => chunks.push(chunk));
    document.on("end", () => resolve(new Uint8Array(Buffer.concat(chunks))));
    document.on("error", reject);
    document
      .fontSize(16)
      .text(`Application for ${details.authority.toUpperCase()} Permission`, {
        align: "center",
      })
      .moveDown();
    document
      .fontSize(11)
      .text(`Organizer: ${details.organizerName}`)
      .text(`Event: ${details.eventTitle}`)
      .text(`Venue: ${details.venueName}, ${details.venueAddress}`)
      .text(`Date and time: ${details.startsAt}`)
      .text(`Expected attendees: ${details.expectedAttendees}`)
      .text(`Security deployment: ${details.securityDeployment}`)
      .moveDown()
      .text(
        "The organizer respectfully requests permission to conduct the above event and undertakes to comply with applicable safety, crowd-control, and local administration requirements.",
      );
    document.end();
  });
}
