import * as GridC from "../../components/Grid";
import Person from "../../components/Person";
import RichText from "../../components/RichText";
import StrapiImage from "../../components/StrapiImage";
import { fixAssetURL } from "../../utils";

import { Helmet } from "react-helmet-async";
import { Trans, useTranslation } from "react-i18next";
import { useLoaderData } from "react-router";
import useCurrentLanguage from "../../hooks/useCurrentLanguage";
import eventDetailLoader from "../../loaders/eventDetailLoader";
import { formatEventDate, getRandom } from "../../utils";
import * as c from "./styled";

export default function EventDetailPage() {
  const { t } = useTranslation();
  const currentLanguage = useCurrentLanguage();
  const event = useLoaderData<typeof eventDetailLoader>();
  const { EventType: eventType, EventLocation: eventLocation, Hosts } = event;
  const title = eventType?.Name ?? t("misc.notFound");
  const image = getRandom(eventType?.Images ?? []);

  return (
    <>
      <Helmet>
        <title>{title} - Trans Utrecht & Beyond</title>
        <meta name="og:title" content={title} />
        {eventType?.Summary && (
          <meta name="description" content={eventType.Summary} />
        )}
        {eventType?.Summary && (
          <meta name="og:description" content={eventType.Summary} />
        )}
        {image && <meta name="og:image" content={fixAssetURL(image.url)} />}
      </Helmet>
      <GridC.Section>
        <div className="double">
          <c.Title>{title}</c.Title>
          <h3>
            {formatEventDate(event.LengthInHours, event.Start, currentLanguage)}
          </h3>
        </div>
        {image && (
          <StrapiImage className="mobile-hidden double" image={image} />
        )}
      </GridC.Section>
      <GridC.Line />
      <GridC.Section>
        <div className="full">
          <h4>
            <Trans i18nKey={event.Sober ? "events.sober" : "events.nonSober"} />
          </h4>
          <RichText content={eventType?.Description ?? []} />
          <RichText content={event.ExtraDescription} />
        </div>
      </GridC.Section>

      {(eventLocation || Hosts.length > 0) && (
        <GridC.Section style={{ alignItems: "stretch" }}>
          {eventLocation && (
            <div className="double">
              <h2>{t("events.aboutTheLocation")}</h2>
              {eventLocation.Name && <b>{eventLocation.Name}</b>}
              {eventLocation.Name && eventLocation.Address && <br />}
              {eventLocation.Address}
              {eventLocation.Description && <p>{eventLocation.Description}</p>}
            </div>
          )}
          {Hosts.length > 0 && (
            <div className="double">
              {Hosts.map((host, index) => (
                <Person
                  key={host.documentId}
                  person={host}
                  caption={index === 0 ? t("events.meetYourHost") : undefined}
                />
              ))}
            </div>
          )}
        </GridC.Section>
      )}
    </>
  );
}
