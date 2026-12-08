import { addMonths, formatISO } from "date-fns";
import { LoaderFunctionArgs } from "react-router";
import { DEFAULT_LANGUAGE } from "../constants";
import { foundOrThrow, notFound } from "../errors";
import { EventsResponse, fetchStrapi } from "../io";

export type ExportEvent = {
  Start: Date;
  Duration: number;
  Sober: boolean;
  Type: string;
  Location: string;
  Address: string;
  Hosts: string;
};

const NOT_AVAILABLE = "N/A";

export default async function eventsExportLoader({
  request,
}: LoaderFunctionArgs) {
  const searchParams = new URL(request.url).searchParams;

  const lang = searchParams.get("lang") ?? DEFAULT_LANGUAGE;
  const from =
    searchParams.get("from") ??
    formatISO(new Date(), {
      representation: "date",
    });
  const until =
    searchParams.get("until") ??
    formatISO(addMonths(new Date(), 1), {
      representation: "date",
    });

  const events = foundOrThrow(
    await fetchStrapi(EventsResponse, "events", {
      locale: lang,
      populate: ["EventType", "EventLocation", "Hosts"],
      filters: {
        Start: {
          $gt: from,
          $lte: until,
        },
      },
      sort: ["Start", "LengthInHours"],
      pagination: {
        page: 1,
        pageSize: 99,
      },
    }),
  );

  if (events.meta.pagination.pageCount > 1) {
    throw notFound();
  }

  return events.data.map(
    (event): ExportEvent => ({
      Start: event.Start,
      Duration: event.LengthInHours,
      Sober: event.Sober,
      Type: event.EventType?.Name ?? NOT_AVAILABLE,
      Location: event.EventLocation?.Name ?? NOT_AVAILABLE,
      Address: event.EventLocation?.Address ?? NOT_AVAILABLE,
      Hosts: event.Hosts.map((host) => host.Name).join(", ") || NOT_AVAILABLE,
    }),
  );
}
