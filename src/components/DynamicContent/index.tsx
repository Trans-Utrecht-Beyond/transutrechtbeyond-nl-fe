import { Fragment, ReactNode } from "react";
import { ComponentArticleBasicText } from "../../io";
import RichText from "../RichText";
import * as c from "./styled";

type Item = ComponentArticleBasicText;

type Props = {
  content: Item[];
};

const getNode = (item: Item): ReactNode => {
  switch (item.__component) {
    case "article.basic-text":
      return <RichText content={item.Content} />;
  }
};

export default function DynamicContent({ content }: Props) {
  return (
    <c.Container>
      {content.map((item) => (
        <Fragment key={item.id}>{getNode(item)}</Fragment>
      ))}
    </c.Container>
  );
}
