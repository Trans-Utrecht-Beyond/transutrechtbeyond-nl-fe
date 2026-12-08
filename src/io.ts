import QueryString from "qs";
import { z } from "zod";

const optional = <T extends z.ZodType>(schema: T) =>
  schema.nullish().transform((value) => value ?? null);

const list = <T extends z.ZodType>(schema: T) =>
  z
    .array(schema)
    .nullish()
    .transform((value) => value ?? []);

const dateTime = z.iso.datetime({ offset: true }).transform((x) => new Date(x));

const calendarDate = z.iso.date().transform((x) => {
  const [year, month, day] = x.split("-").map(Number);
  return new Date(year, month - 1, day);
});

const StrapiPagination = z.object({
  page: z.number(),
  pageSize: z.number(),
  pageCount: z.number(),
  total: z.number(),
});

const StrapiSingle = <T extends z.ZodType>(data: T) => z.object({ data });

const StrapiCollection = <T extends z.ZodType>(item: T) =>
  z.object({
    data: z.array(item),
    meta: z.object({ pagination: StrapiPagination }),
  });

const StrapiImageFormat = z.object({
  url: z.string(),
  width: z.number(),
  size: z.number(),
});

const StrapiImage = z.object({
  url: z.string(),
  alternativeText: optional(z.string()),
  formats: optional(z.record(z.string(), StrapiImageFormat)),
});

const StrapiRTText = z.object({
  type: z.literal("text"),
  text: z.string(),
  bold: z.boolean().nullish(),
  italic: z.boolean().nullish(),
  underline: z.boolean().nullish(),
  strikethrough: z.boolean().nullish(),
  code: z.boolean().nullish(),
});

const StrapiRTLink = z.object({
  type: z.literal("link"),
  url: z.string(),
  children: z.array(StrapiRTText),
});

const StrapiRTTextish = z.discriminatedUnion("type", [
  StrapiRTText,
  StrapiRTLink,
]);

const StrapiRTParagraph = z.object({
  type: z.literal("paragraph"),
  children: z.array(StrapiRTTextish),
});

const StrapiRTHeading = z.object({
  type: z.literal("heading"),
  level: z.union([
    z.literal(1),
    z.literal(2),
    z.literal(3),
    z.literal(4),
    z.literal(5),
    z.literal(6),
  ]),
  children: z.array(StrapiRTTextish),
});

const StrapiRTListItem = z.object({
  type: z.literal("list-item"),
  children: z.array(StrapiRTTextish),
});

const StrapiRTList = z.object({
  type: z.literal("list"),
  format: z.enum(["ordered", "unordered"]),
  get children(): z.ZodArray<
    z.ZodDiscriminatedUnion<[typeof StrapiRTListItem, typeof StrapiRTList]>
  > {
    return z.array(
      z.discriminatedUnion("type", [StrapiRTListItem, StrapiRTList]),
    );
  },
});

const StrapiRTImage = z.object({
  type: z.literal("image"),
  image: StrapiImage,
});

const StrapiRTQuote = z.object({
  type: z.literal("quote"),
  children: z.array(StrapiRTTextish),
});

const StrapiRTCode = z.object({
  type: z.literal("code"),
  children: z.array(StrapiRTText),
});

const StrapiRichText = list(
  z.discriminatedUnion("type", [
    StrapiRTParagraph,
    StrapiRTHeading,
    StrapiRTList,
    StrapiRTCode,
    StrapiRTQuote,
    StrapiRTImage,
  ]),
);

const ComponentArticleBasicText = z.object({
  id: z.number(),
  __component: z.literal("article.basic-text"),
  Content: StrapiRichText,
});

const Person = z.object({
  documentId: z.string(),
  Name: z.string(),
  Picture: optional(StrapiImage),
  Description: StrapiRichText,
});

const EventLocation = z.object({
  documentId: z.string(),
  Name: optional(z.string()),
  Address: optional(z.string()),
  Description: optional(z.string()),
});

const EventType = z.object({
  documentId: z.string(),
  Name: optional(z.string()),
  Summary: optional(z.string()),
  Slug: z.string(),
  Description: StrapiRichText,
  Images: list(StrapiImage),
});

const Event = z.object({
  documentId: z.string(),
  Start: dateTime,
  LengthInHours: z.number(),
  Sober: z
    .boolean()
    .nullish()
    .transform((sober) => sober ?? true),
  Hosts: list(Person),
  EventType: optional(EventType),
  EventLocation: optional(EventLocation),
  ExtraDescription: StrapiRichText,
});

const Article = z.object({
  documentId: z.string(),
  Title: z.string(),
  Slug: z.string(),
  Date: calendarDate,
  Authors: list(Person),
  Summary: optional(z.string()),
  Content: list(
    z.discriminatedUnion("__component", [ComponentArticleBasicText]),
  ),
});

const Home = z.object({
  Header: optional(z.string()),
});

const Link = z.object({
  id: z.number(),
  Text: optional(z.string()),
  Target: optional(z.string()),
});

const FooterSection = z.object({
  id: z.number(),
  Title: optional(z.string()),
  Description: optional(z.string()),
  Links: list(Link),
});

const GlobalInformation = z.object({
  EventPageHeaderText: StrapiRichText,
  Sections: list(FooterSection),
});

const MenuItem = z.object({
  id: z.number(),
  Label: optional(z.string()),
  Target: optional(z.string()),
  Children: list(Link),
});

const SiteMenu = z.object({
  Menu: list(MenuItem),
});

const LinkInBio = z.object({
  Link: list(Link),
});

const Permalink = z.object({
  Path: z.string(),
  Target: z.string(),
});

export const EventsResponse = StrapiCollection(Event);
export const ArticlesResponse = StrapiCollection(Article);
export const PermalinksResponse = StrapiCollection(Permalink);
export const HomeResponse = StrapiSingle(Home);
export const GlobalInformationResponse = StrapiSingle(GlobalInformation);
export const SiteMenuResponse = StrapiSingle(SiteMenu);
export const LinkInBioResponse = StrapiSingle(LinkInBio);

export type StrapiImage = z.output<typeof StrapiImage>;
export type StrapiRTText = z.output<typeof StrapiRTText>;
export type StrapiRTLink = z.output<typeof StrapiRTLink>;
export type StrapiRTTextish = z.output<typeof StrapiRTTextish>;
export type StrapiRTList = z.output<typeof StrapiRTList>;
export type StrapiRichText = z.output<typeof StrapiRichText>;
export type ComponentArticleBasicText = z.output<
  typeof ComponentArticleBasicText
>;
export type Person = z.output<typeof Person>;
export type Event = z.output<typeof Event>;
export type Article = z.output<typeof Article>;
export type Link = z.output<typeof Link>;
export type FooterSection = z.output<typeof FooterSection>;
export type MenuItem = z.output<typeof MenuItem>;

export type StrapiResult<T> =
  | { kind: "found"; value: T }
  | { kind: "missing" }
  | { kind: "invalid"; reason: string };

export async function fetchStrapi<T extends z.ZodType>(
  schema: T,
  path: string,
  query: object = {},
): Promise<StrapiResult<z.output<T>>> {
  const url = `${import.meta.env.VITE_STRAPI_URL}/api/${path}?${QueryString.stringify(query)}`;
  const response = await fetch(url);

  if (response.status === 404) {
    return { kind: "missing" };
  }

  if (!response.ok) {
    return {
      kind: "invalid",
      reason: `${url} responded with ${response.status}`,
    };
  }

  const parsed = schema.safeParse(await response.json());

  return parsed.success
    ? { kind: "found", value: parsed.data }
    : {
        kind: "invalid",
        reason: `${url} did not match the expected shape:\n${z.prettifyError(parsed.error)}`,
      };
}
