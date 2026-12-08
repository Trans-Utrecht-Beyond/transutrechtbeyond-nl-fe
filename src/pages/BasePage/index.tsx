import { Fragment, useCallback, useEffect, useMemo } from "react";
import { Helmet } from "react-helmet-async";
import { useTranslation } from "react-i18next";
import { Outlet, useLoaderData, useSearchParams } from "react-router";
import Menu from "../../components/Menu";
import Squigles from "../../components/Squigles";
import { DEFAULT_LANGUAGE } from "../../constants";
import { useLayoutSettings } from "../../contexts/layoutSettingsContext";
import useCurrentLanguage from "../../hooks/useCurrentLanguage";
import { FooterSection as FooterSectionData } from "../../io";
import globalInformationLoader from "../../loaders/globalInformationLoader";
import { isCompleteLink } from "../../utils";
import * as c from "./styled";

function FooterSection({
  section: { Title, Description, Links },
}: {
  section: Omit<FooterSectionData, "id">;
}) {
  const links = Links.filter(isCompleteLink);

  return (
    <c.FooterText>
      {Title?.trim() && <b>{Title}</b>}
      {Description?.trim() && <p>{Description}</p>}
      {links.length > 0 && (
        <p>
          {links.map(({ id, Target, Text }) => (
            <Fragment key={id}>
              <a href={Target} target="_blank">
                {Text}
              </a>
              <br />
            </Fragment>
          ))}
        </p>
      )}
    </c.FooterText>
  );
}

export default function BasePage() {
  const [{ header, squiggleHeight }] = useLayoutSettings();
  const currentLanguage = useCurrentLanguage();
  const {
    t,
    i18n: { changeLanguage },
  } = useTranslation();

  const shortLang = useMemo(
    () => currentLanguage.split("-")[0],
    [currentLanguage],
  );

  const [searchParams, setSearchParams] = useSearchParams();

  const globalInformation = useLoaderData<typeof globalInformationLoader>();
  const [firstSection, ...otherSections] = globalInformation?.Sections ?? [];

  useEffect(() => {
    const spLang = searchParams.get("lang");
    if (spLang && !currentLanguage.startsWith(spLang)) {
      changeLanguage(spLang);
    } else if (!spLang) {
      setSearchParams(
        (params) => {
          params.set("lang", DEFAULT_LANGUAGE);
          return params;
        },
        { replace: true },
      );
    }
  }, [changeLanguage, currentLanguage, searchParams, setSearchParams]);

  const toggleLanguage = useCallback(() => {
    setSearchParams((params) => {
      params.set("lang", shortLang === "en" ? "nl" : "en");
      return params;
    });
  }, [shortLang, setSearchParams]);

  return (
    <>
      <Helmet>
        <title>Trans Utrecht & Beyond</title>
        <meta name="og:title" content="Trans Utrecht & Beyond" />
        <meta name="og:image" content={"/tub_logo.png"} />
        <meta
          name="canonical"
          content={window.location.href.replace(location.hash, "")}
        />
      </Helmet>
      <c.Sizer>
        <Squigles maxHeight={squiggleHeight} lines={4} />
        {header && (
          <c.Header>
            <c.Inner>{header}</c.Inner>
          </c.Header>
        )}
        <c.Main>
          <c.Inner>
            <Menu items={globalInformation?.Menu ?? []} />
            <Outlet />
          </c.Inner>
        </c.Main>
        <c.Footer>
          <c.FooterInner>
            <c.FooterLogo aria-hidden alt="" src="/tub_logo.png" />
            {firstSection && <FooterSection section={firstSection} />}
            <FooterSection
              section={{
                Title: t("footer.creditsTitle"),
                Description: t("footer.credits"),
                Links: [],
              }}
            />
            {otherSections.map((section) => (
              <FooterSection key={section.id} section={section} />
            ))}
          </c.FooterInner>
        </c.Footer>
        <c.LanguageSwitcher onClick={toggleLanguage}>
          {shortLang === "en" ? (
            <c.Flag alt="NLD" src="/flag_nl.png" />
          ) : (
            <c.Flag alt="ENG" src="/flag_uk.png" />
          )}
        </c.LanguageSwitcher>
      </c.Sizer>
    </>
  );
}
