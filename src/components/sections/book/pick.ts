/**
 * What the booking form reports up to the ticket stub through `onPick`
 * (date as `YYYY-MM-DD`, time as its display label).
 */
export interface BookingPick {
  date: string | null;
  time: string | null;
  late: boolean;
  guests: number;
  sent: boolean;
}
