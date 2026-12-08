import { Person as PersonData } from "../../io";
import RichText from "../RichText";

import * as c from "./styled";

type Props = {
  caption?: string;
  person: PersonData;
  className?: string;
};

export default function Person({ person, caption, className }: Props) {
  const name = <h3>{person.Name}</h3>;

  return (
    <c.Container className={className}>
      {caption && <c.Caption>{caption}</c.Caption>}
      <c.ImageWrapper>
        <c.Logo />
        {person.Picture ? (
          <c.ImageContainer>
            <c.Image image={person.Picture} size="small" />
            <c.Name>{name}</c.Name>
          </c.ImageContainer>
        ) : (
          <c.StandaloneName>{name}</c.StandaloneName>
        )}
      </c.ImageWrapper>
      <RichText content={person.Description} />
    </c.Container>
  );
}
