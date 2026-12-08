import { LoaderFunctionArgs, redirect } from "react-router";
import { foundOrThrow, notFound } from "../errors";
import { ArticlesResponse, PermalinksResponse, fetchStrapi } from "../io";
import makeUpcomingEventListLoader from "./makeUpcomingEventListLoader";

export default async function articleLoader(args: LoaderFunctionArgs) {
  const { request, params } = args;
  const searchParams = new URL(request.url).searchParams;
  const lang = searchParams.get("lang") ?? "nl";

  const articles = foundOrThrow(
    await fetchStrapi(ArticlesResponse, "articles", {
      locale: lang,
      populate: ["Authors", "Content", "Authors.Picture"],
      filters: {
        Slug: params.slug,
      },
    }),
  );

  const [article] = articles.data;

  if (article) {
    return {
      article,
      upcomingEvents: makeUpcomingEventListLoader(3)(args),
    };
  }

  const permalinks = await fetchStrapi(PermalinksResponse, "permalinks", {
    filters: {
      Path: params.slug,
    },
  });

  if (permalinks.kind === "found" && permalinks.value.data.length > 0) {
    return redirect(
      withVisitorLanguage(
        permalinks.value.data[0].Target,
        searchParams.get("lang"),
      ),
    );
  }

  throw notFound();
}

function withVisitorLanguage(target: string, lang: string | null) {
  if (!lang || !target.startsWith("/") || target.startsWith("//")) {
    return target;
  }

  const url = new URL(target, "http://localhost");
  if (!url.searchParams.has("lang")) url.searchParams.set("lang", lang);

  return `${url.pathname}${url.search}${url.hash}`;
}
