import {
  StrapiRTLink,
  StrapiRTList,
  StrapiRTText,
  StrapiRTTextish,
  StrapiRichText,
} from "../../io";
import StrapiImage from "../StrapiImage";
import * as c from "./styled";
import { createContext, useContext } from "react";

type Props = {
  content: StrapiRichText;
  variables?: Record<string, string>;
};

const variableRegex = /\$\$([a-zA-Z]+)\b/g;

function replaceVariables(
  template: string,
  values: { [key: string]: string },
): string {
  return template.replace(variableRegex, (match, key) => {
    return Object.prototype.hasOwnProperty.call(values, key)
      ? values[key]
      : match;
  });
}

const RTVariablesCTX = createContext<Record<string, string>>({});

const codeStyles = {
  background: "lightgrey",
  padding: "1px 3px",
  margin: "-1px 0",
  borderRadius: "3px",
};

const hasText = (children: StrapiRTTextish[]) =>
  children.some((child) =>
    child.type === "text"
      ? child.text.trim() !== ""
      : child.children.some((x) => x.text.trim() !== ""),
  );

function Text({ content }: { content: StrapiRTText }) {
  const variables = useContext<Record<string, string>>(RTVariablesCTX);
  const variableReplacedText = replaceVariables(content.text, variables);

  return (
    <span
      style={{
        whiteSpace: "pre-wrap",
        ...(content.code ? codeStyles : {}),
        fontStyle: content.italic ? "italic" : undefined,
        fontWeight: content.bold ? "bold" : undefined,
        textDecoration: [
          content.underline ? "underline" : "",
          content.strikethrough ? "line-through" : "",
        ].join(" "),
      }}
    >
      {variableReplacedText}
    </span>
  );
}

function Link({ content }: { content: StrapiRTLink }) {
  const isInternal =
    new URL(content.url, window.location.href).host === window.location.host;

  return (
    <c.A href={content.url} target={isInternal ? "_self" : "_blank"}>
      {content.children.map((x, n) => (
        <Text content={x} key={n} />
      ))}
    </c.A>
  );
}

function Textish({ content }: { content: StrapiRTTextish }) {
  switch (content.type) {
    case "text":
      return <Text content={content} />;

    case "link":
      return <Link content={content} />;
  }
}

function List({ content }: { content: StrapiRTList }) {
  const Comp = content.format === "ordered" ? "ol" : "ul";

  return (
    <Comp>
      {content.children.map((child, n) =>
        child.type === "list" ? (
          <li key={n}>
            <List content={child} />
          </li>
        ) : (
          <li key={n}>
            {child.children.map((x, n) => (
              <Textish content={x} key={n} />
            ))}
          </li>
        ),
      )}
    </Comp>
  );
}

export default function RichText({ content, variables }: Props) {
  return (
    <RTVariablesCTX.Provider value={variables ?? {}}>
      {content.map((section, n) => {
        const key = "section-" + n;
        switch (section.type) {
          case "code":
            return (
              <pre key={key} style={codeStyles}>
                {section.children.map((x, n) => (
                  <Text content={x} key={n} />
                ))}
              </pre>
            );

          case "heading": {
            if (!hasText(section.children)) return null;

            const Comp = `h${section.level}` as const;

            return (
              <Comp key={key}>
                {section.children.map((x, n) => (
                  <Textish content={x} key={n} />
                ))}
              </Comp>
            );
          }

          case "paragraph":
            return (
              <p key={key}>
                {section.children.map((x, n) => (
                  <Textish content={x} key={n} />
                ))}
              </p>
            );

          case "quote":
            return (
              <c.Blockquote key={key}>
                {section.children.map((x, n) => (
                  <Textish content={x} key={n} />
                ))}
              </c.Blockquote>
            );

          case "image":
            return (
              <p key={key}>
                <StrapiImage image={section.image} />
              </p>
            );

          case "list":
            return <List key={key} content={section} />;
        }
      })}
    </RTVariablesCTX.Provider>
  );
}
