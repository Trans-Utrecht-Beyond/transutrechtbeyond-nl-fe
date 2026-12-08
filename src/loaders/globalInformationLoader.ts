import { LoaderFunctionArgs } from "react-router";
import { foundOrNull } from "../errors";
import {
  GlobalInformationResponse,
  SiteMenuResponse,
  fetchStrapi,
} from "../io";
import langLoader from "./langLoader";

export default async function globalInformationLoader(
  args: LoaderFunctionArgs,
) {
  const lang = await langLoader(args);

  const [globalInformation, menu] = await Promise.all([
    fetchStrapi(GlobalInformationResponse, "global-information", {
      locale: lang,
      populate: ["Sections", "Sections.Links"],
    }).then(foundOrNull),
    fetchStrapi(SiteMenuResponse, "global-information", {
      locale: lang,
      populate: ["Menu", "Menu.Children"],
    })
      .then((result) => (result.kind === "found" ? result.value.data.Menu : []))
      .catch(() => []),
  ]);

  return (
    globalInformation && {
      ...globalInformation.data,
      Menu: menu,
    }
  );
}
