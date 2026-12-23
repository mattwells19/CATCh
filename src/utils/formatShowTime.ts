import { formatEst } from "./formatEst";

export function formatShowTime(showDate: ISOString) {
  const dayOfTheWeek = formatEst(showDate, "EEEE");
  const time = formatEst(showDate, "h:mm a");
  const day = formatEst(showDate, "LLL d");

  return `${dayOfTheWeek}, ${day} at ${time}`;
}
