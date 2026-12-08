import { formatISO } from "date-fns";
import { LoaderFunctionArgs } from "react-router";
import { DEFAULT_LANGUAGE } from "../constants";
import { foundOrThrow, notFound } from "../errors";
import { EventsResponse, fetchStrapi } from "../io";

export default function makeUpcomingEventListLoader(pageSize: number) {
  return async function upcomingEventListLoader({
    request,
  }: LoaderFunctionArgs) {
    const searchParams = new URL(request.url).searchParams;
    const lang = searchParams.get("lang") ?? DEFAULT_LANGUAGE;
    const page = Number(searchParams.get("page") ?? 1);

    const events = foundOrThrow(
      await fetchStrapi(EventsResponse, "events", {
        locale: lang,
        populate: ["EventType", "EventLocation", "EventType.Images"],
        filters: {
          Start: {
            $gt: formatISO(new Date(Date.now()), {
              representation: "date",
            }),
          },
        },
        sort: ["Start", "LengthInHours"],
        pagination: {
          page,
          pageSize,
        },
      }),
    );

    const { pageCount } = events.meta.pagination;

    if (pageCount && page && page > pageCount) {
      throw notFound();
    }

    return events;
  };
}
