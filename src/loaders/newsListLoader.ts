import { LoaderFunctionArgs } from "react-router";
import { DEFAULT_LANGUAGE } from "../constants";
import { foundOrThrow } from "../errors";
import { ArticlesResponse, fetchStrapi } from "../io";

export default async function newsListLoader({ request }: LoaderFunctionArgs) {
  const searchParams = new URL(request.url).searchParams;
  const lang = searchParams.get("lang") ?? DEFAULT_LANGUAGE;
  const page = Number(searchParams.get("page") ?? 1);

  return foundOrThrow(
    await fetchStrapi(ArticlesResponse, "articles", {
      locale: lang,
      populate: ["Authors"],
      sort: ["Date:desc", "Title:asc"],
      filters: {
        Listed: {
          $eq: true,
        },
      },
      pagination: {
        page,
        pageSize: 5,
      },
    }),
  );
}
