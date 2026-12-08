import { useTranslation } from "react-i18next";
import {
  NavLink,
  isRouteErrorResponse,
  useRouteError,
  useSearchParams,
} from "react-router";
import Squigles from "../components/Squigles";
import { Helmet } from "react-helmet-async";

export default function ErrorPage() {
  const [searchParams] = useSearchParams();
  const lang = searchParams.get("lang") ?? undefined;
  const { t } = useTranslation(undefined, { lng: lang });
  const error = useRouteError();

  if (isRouteErrorResponse(error))
    return (
      <>
        <Helmet>
          <meta name="robots" content="noindex" />
        </Helmet>
        <Squigles lines={10} maxHeight={800} />
        <div
          style={{
            height: 500,
            display: "grid",
            justifyContent: "center",
            alignItems: "center",
            textAlign: "center",
          }}
        >
          <h1>{error.status ?? t("misc.unknownErrorOccurred")}</h1>
          <h2>
            <NavLink to={lang ? `/?lang=${lang}` : "/"}>
              ◄ <span className="underline">{t("menu.home")}</span>
            </NavLink>
          </h2>
        </div>
      </>
    );

  return t("misc.unknownErrorOccurred");
}
