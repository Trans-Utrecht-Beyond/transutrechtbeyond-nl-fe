import { format } from "date-fns";
import { enGB, nl } from "date-fns/locale";
import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { NavLink, useLoaderData } from "react-router";
import Arrow from "../../components/Arrow";
import PaginationButtons from "../../components/PaginationButtons";
import useCurrentLanguage from "../../hooks/useCurrentLanguage";
import newsListLoader from "../../loaders/newsListLoader";
import * as c from "./styled";

export default function NewsListPage() {
  const { t } = useTranslation();
  const loaderData = useLoaderData<typeof newsListLoader>();
  const currentLanguage = useCurrentLanguage();
  const formatDate = useMemo(() => {
    const locale = currentLanguage === "en" ? enGB : nl;
    return (date: Date) => format(date, "P", { locale });
  }, [currentLanguage]);

  const { page, pageCount } = loaderData.meta.pagination;
  const pagination = <PaginationButtons page={page} pageCount={pageCount} />;

  return (
    <>
      <h1>{t("articles.news")}</h1>
      {pagination}
      {loaderData.data.map(
        ({ documentId, Title, Slug, Date, Authors, Summary }) => (
          <c.Article key={documentId}>
            <NavLink to={`/${Slug}?lang=${currentLanguage}`}>
              <h3>
                <Arrow direction="E" /> &nbsp;
                {Title}
              </h3>
            </NavLink>
            <b>{t("misc.date")}:</b> &nbsp;
            {formatDate(Date)} <br />
            {Authors.length > 0 && (
              <>
                <b>{t("articles.author", { count: Authors.length })}:</b>
                &nbsp;
                {Authors.map((author) => author.Name).join(", ")}
              </>
            )}
            {Summary && <p>{Summary}</p>}
          </c.Article>
        ),
      )}
      {pagination}
    </>
  );
}
