import { formatISO } from "date-fns";
import { LoaderFunctionArgs } from "react-router";
import { DEFAULT_LANGUAGE } from "../constants";
import { foundOrThrow } from "../errors";
import { EventsResponse, fetchStrapi } from "../io";

export default function makeSoberCountLoader(from: Date, to: Date) {
  return async function soberCountLoader({ request }: LoaderFunctionArgs) {
    const lang =
      new URL(request.url).searchParams.get("lang") ?? DEFAULT_LANGUAGE;

    const countEvents = async (extraFilters: object) =>
      foundOrThrow(
        await fetchStrapi(EventsResponse, "events", {
          locale: lang,
          filters: {
            Start: {
              $gt: formatISO(from, { representation: "date" }),
              $lt: formatISO(to, { representation: "date" }),
            },
            ...extraFilters,
          },
          pagination: { pageSize: 1 },
        }),
      ).meta.pagination.total;

    const [eventCount, nonSoberCount] = await Promise.all([
      countEvents({}),
      countEvents({ Sober: { $eq: false } }),
    ]);
    const soberCount = eventCount - nonSoberCount;

    return eventCount === 0 ? 0 : Math.round((soberCount / eventCount) * 100);
  };
}
