import { LoaderFunction } from "react-router";
import { foundOrNull } from "../errors";
import { HomeResponse, fetchStrapi } from "../io";
import langLoader from "./langLoader";
import makeUpcomingEventListLoader from "./makeUpcomingEventListLoader";

export default (async function homeLoader(args) {
  const lang = await langLoader(args);

  const home = foundOrNull(
    await fetchStrapi(HomeResponse, "home", {
      locale: lang,
    }),
  );

  return {
    home: home?.data ?? null,
    upcomingEvents: makeUpcomingEventListLoader(3)(args),
  };
} satisfies LoaderFunction);
