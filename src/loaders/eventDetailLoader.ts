import { formatISO, isValid, parseISO } from "date-fns";
import { LoaderFunction } from "react-router";
import { foundOrThrow, notFound } from "../errors";
import { EventsResponse, fetchStrapi } from "../io";

export default (async function eventDetailLoader(args) {
  const { request, params } = args;
  const searchParams = new URL(request.url).searchParams;
  const lang = searchParams.get("lang") ?? "nl";
  const start = parseISO(params.date ?? "");

  if (!isValid(start)) {
    throw notFound();
  }

  const events = foundOrThrow(
    await fetchStrapi(EventsResponse, "events", {
      locale: lang,
      populate: [
        "EventType",
        "EventLocation",
        "EventType.Images",
        "Hosts",
        "Hosts.Picture",
      ],
      filters: {
        Start: formatISO(start),
        EventType: {
          Slug: params.slug,
        },
      },
    }),
  );

  const [event] = events.data;

  if (!event) {
    throw notFound();
  }

  return event;
} satisfies LoaderFunction);
