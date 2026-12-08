import { useTranslation } from "react-i18next";
import { NavLink, useLoaderData, useRouteLoaderData } from "react-router";
import Arrow from "../../components/Arrow";

import { Helmet } from "react-helmet-async";
import PaginationButtons from "../../components/PaginationButtons";
import StrapiImage from "../../components/StrapiImage";
import useCurrentLanguage from "../../hooks/useCurrentLanguage";
import { formatEventDate, formatEventSlug, getRandom } from "../../utils";
import * as c from "./styled";
import eventListPageLoader from "../../loaders/eventListPageLoader.ts";
import globalInformationLoader from "../../loaders/globalInformationLoader.ts";
import RichText from "../../components/RichText";

export default function EventsPage() {
  const globalInformation =
    useRouteLoaderData<typeof globalInformationLoader>("root");

  const loaderData = useLoaderData<typeof eventListPageLoader>();
  const currentLanguage = useCurrentLanguage();

  const { t } = useTranslation();

  const { page, pageCount } = loaderData.upcomingEvents.meta.pagination;
  const pagination = <PaginationButtons page={page} pageCount={pageCount} />;

  return (
    <>
      <Helmet>
        <title>{t("events.upcomingEvents")} - Trans Utrecht & Beyond</title>
        <meta name="og:title" content={t("events.upcomingEvents")} />
      </Helmet>
      <h1>{t("events.upcomingEvents")}</h1>
      <RichText
        content={globalInformation?.EventPageHeaderText ?? []}
        variables={{ soberPercentage: loaderData.soberCount.toString() }}
      />
      {pagination}
      {loaderData.upcomingEvents.data.map((event) => {
        const { EventType: eventType, EventLocation: eventLocation } = event;
        const image = getRandom(eventType?.Images ?? []);

        return (
          <c.EventContainer key={event.documentId}>
            <div>
              <h3>{eventType?.Name ?? t("misc.notFound")}</h3>
              <p>
                <b>{t("events.when")}:</b>
                &nbsp;
                {formatEventDate(
                  event.LengthInHours,
                  event.Start,
                  currentLanguage,
                )}
                {eventLocation?.Name && (
                  <>
                    <br />
                    <b>{t("events.where")}:</b>
                    &nbsp;
                    {eventLocation.Name}
                  </>
                )}
              </p>
              {eventType?.Summary && <p>{eventType.Summary}</p>}
              {eventType && (
                <NavLink
                  to={formatEventSlug(
                    event.Start,
                    eventType.Slug,
                    currentLanguage,
                  )}
                >
                  <h3>
                    <Arrow direction="E" /> &nbsp;
                    {t("events.moreDetails")}
                  </h3>
                </NavLink>
              )}
            </div>
            {image && (
              <StrapiImage
                className="mobile-hidden"
                image={image}
                size="medium"
              />
            )}
          </c.EventContainer>
        );
      })}
      {pagination}
    </>
  );
}
