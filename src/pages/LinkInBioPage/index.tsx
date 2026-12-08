import { useLoaderData } from "react-router";
import Arrow from "../../components/Arrow";
import linkInBioLoader from "../../loaders/linkInBioLoader";
import { isCompleteLink } from "../../utils";
import * as c from "./styled";
import { Helmet } from "react-helmet-async";

export default function LinkInBioPage() {
  const linkInBio = useLoaderData<typeof linkInBioLoader>();

  return (
    <>
      <Helmet>
        <meta name="robots" content="noindex" />
      </Helmet>
      <c.Container>
        {linkInBio.Link.filter(isCompleteLink).map(({ id, Text, Target }) => (
          <h3 key={id}>
            <Arrow direction="E" />
            &nbsp;
            <a href={Target}>{Text}</a>
          </h3>
        ))}
      </c.Container>
    </>
  );
}
