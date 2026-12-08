import { useTranslation } from "react-i18next";
import { NavLink } from "react-router";
import useCurrentLanguage from "../../hooks/useCurrentLanguage";
import { Event } from "../../io";
import { formatEventDate, formatEventSlug } from "../../utils";
import Arrow from "../Arrow";
import * as c from "./styled";

type Props = {
  events: Event[];
};

function ShortEvent({ event }: { event: Event }) {
  const { t } = useTranslation();
  const currentLanguage = useCurrentLanguage();
  const { EventType, EventLocation, Start, LengthInHours } = event;

  const details = (
    <>
      <c.Title className={EventType ? "underline" : undefined}>
        {EventType?.Name ?? t("misc.notFound")}
      </c.Title>
      <span>
        {formatEventDate(LengthInHours, Start, currentLanguage)}
        {EventLocation?.Name && <>&nbsp;@&nbsp;{EventLocation.Name}</>}
      </span>
    </>
  );

  return EventType ? (
    <NavLink to={formatEventSlug(Start, EventType.Slug, currentLanguage)}>
      {details}
    </NavLink>
  ) : (
    details
  );
}

export default function ShortEventList({ events }: Props) {
  const { t } = useTranslation();
  const currentLanguage = useCurrentLanguage();
  const noEventsFound = events.length === 0;

  return (
    <>
      <c.List>
        {noEventsFound
          ? t("events.noEventsFound")
          : events.map((event) => (
              <li key={event.documentId}>
                <ShortEvent event={event} />
              </li>
            ))}
      </c.List>
      {!noEventsFound && (
        <c.MoreEventsContainer>
          <NavLink to={`/evenementen?lang=${currentLanguage}`}>
            <h4>
              <Arrow direction="E" />
              &nbsp;
              <span className="underline">{t("events.moreEventsText")}</span>
            </h4>
          </NavLink>
        </c.MoreEventsContainer>
      )}
    </>
  );
}
