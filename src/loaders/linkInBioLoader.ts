import { foundOrThrow } from "../errors";
import { LinkInBioResponse, fetchStrapi } from "../io";

export default async function linkInBioLoader() {
  const linkInBio = foundOrThrow(
    await fetchStrapi(LinkInBioResponse, "link-in-bio", {
      populate: ["Link"],
    }),
  );

  return linkInBio.data;
}
