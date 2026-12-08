import {
  FocusEvent,
  KeyboardEvent,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { useTranslation } from "react-i18next";
import { NavLink, useLocation } from "react-router";
import { Fragment } from "react/jsx-runtime";
import { MOBILE_BREAKPOINT } from "../../constants.ts";
import useCurrentLanguage from "../../hooks/useCurrentLanguage";
import { MenuItem } from "../../io";
import { isCompleteLink } from "../../utils";
import * as c from "./styled";

type MenuLink = { key: string; label: string; target: string };
type MenuEntry =
  | ({ kind: "link" } & MenuLink)
  | { kind: "submenu"; key: string; label: string; children: MenuLink[] };

const FALLBACK_MENU: (
  | { t: string; target: string }
  | { t: string; children: { t: string; target: string }[] }
)[] = [
  { t: "home", target: "/" },
  { t: "news", target: "/nieuws" },
  {
    t: "aboutUs",
    children: [
      { t: "whoAreWe", target: "/over-ons" },
      { t: "donate", target: "/doneren" },
      { t: "CoE", target: "/ethische-code" },
      { t: "democracy", target: "/democracy" },
    ],
  },
  {
    t: "forParticipants",
    children: [
      { t: "legalSupport", target: "/juridische-ondersteuning" },
      { t: "jobs", target: "/jobs" },
      { t: "CoC", target: "/gedragscode" },
      { t: "confidant", target: "/vertrouwenspersoon" },
      { t: "membership", target: "/lid-of-vrijwilliger-worden" },
    ],
  },
  { t: "events", target: "/evenementen" },
];

function entriesFromCms(items: MenuItem[]): MenuEntry[] {
  return items.flatMap(({ id, Label, Target, Children }): MenuEntry[] => {
    const label = Label?.trim();
    const target = Target?.trim();
    const children = Children.filter(isCompleteLink).map((link) => ({
      key: String(link.id),
      label: link.Text.trim(),
      target: link.Target.trim(),
    }));

    if (!label) return [];
    if (children.length > 0) {
      return [{ kind: "submenu", key: String(id), label, children }];
    }
    if (target) return [{ kind: "link", key: String(id), label, target }];
    return [];
  });
}

function MenuLinkComponent({ link }: { link: MenuLink }) {
  const lang = useCurrentLanguage();
  const label = <c.NavLabel>{link.label}</c.NavLabel>;

  if (!link.target.startsWith("/") || link.target.startsWith("//")) {
    return <a href={link.target}>{label}</a>;
  }

  const url = new URL(link.target, window.location.origin);
  url.searchParams.set("lang", lang);

  return (
    <NavLink to={`${url.pathname}${url.search}${url.hash}`} end>
      {label}
    </NavLink>
  );
}

function SubMenuComponent({
  label,
  links,
}: {
  label: string;
  links: MenuLink[];
}) {
  const [isOpen, setIsOpen] = useState(false);
  const listId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const { pathname, search } = useLocation();

  useEffect(() => {
    setIsOpen(false);
  }, [pathname, search]);

  const handlePointerEnter = useCallback(() => {
    if (window.document.body.scrollWidth <= MOBILE_BREAKPOINT) return;
    setIsOpen(true);
  }, []);

  const handlePointerLeave = useCallback(() => {
    if (window.document.body.scrollWidth <= MOBILE_BREAKPOINT) return;
    setIsOpen(false);
  }, []);

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (event.key !== "Escape" || !isOpen) return;
      setIsOpen(false);
      buttonRef.current?.focus();
    },
    [isOpen],
  );

  const handleBlur = useCallback((event: FocusEvent) => {
    if (window.document.body.scrollWidth <= MOBILE_BREAKPOINT) return;
    if (!event.currentTarget.contains(event.relatedTarget)) setIsOpen(false);
  }, []);

  return (
    <c.SubMenu
      onMouseEnter={handlePointerEnter}
      onMouseLeave={handlePointerLeave}
      onKeyDown={handleKeyDown}
      onBlur={handleBlur}
    >
      <c.NavButton
        ref={buttonRef}
        type="button"
        aria-expanded={isOpen}
        aria-controls={listId}
        onClick={() => setIsOpen((x) => !x)}
      >
        <span>{label}</span>
        <span aria-hidden="true">{isOpen ? "⌃" : "⌄"}</span>
      </c.NavButton>
      <c.SubMenuWrapper id={listId}>
        {isOpen && (
          <>
            <c.SubMenuLine
              src="/marker-line-vertical.svg"
              alt=""
              aria-hidden="true"
              className="mobile-hidden"
              style={{ left: -4 }}
            />
            {links.map((link) => (
              <MenuLinkComponent key={link.key} link={link} />
            ))}
            <c.SubMenuLine
              src="/marker-line-vertical.svg"
              alt=""
              aria-hidden="true"
              className="mobile-hidden"
              style={{ right: -4, transform: "rotate(180deg)" }}
            />
          </>
        )}
      </c.SubMenuWrapper>
    </c.SubMenu>
  );
}

export default function Menu({ items }: { items: MenuItem[] }) {
  const { t } = useTranslation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const mobileMenuId = useId();
  const { pathname, search } = useLocation();

  useEffect(() => {
    setMobileMenuOpen(false);
    window.scrollTo(0, 0);
  }, [pathname, search]);

  const cmsEntries = entriesFromCms(items);
  const entries: MenuEntry[] =
    cmsEntries.length > 0
      ? cmsEntries
      : FALLBACK_MENU.map((item) =>
          "children" in item
            ? {
                kind: "submenu",
                key: item.t,
                label: t(`menu.${item.t}`),
                children: item.children.map((child) => ({
                  key: child.t,
                  label: t(`menu.${child.t}`),
                  target: child.target,
                })),
              }
            : {
                kind: "link",
                key: item.t,
                label: t(`menu.${item.t}`),
                target: item.target,
              },
        );

  const navLinks = entries.map((entry) =>
    entry.kind === "link" ? (
      <MenuLinkComponent key={entry.key} link={entry} />
    ) : (
      <SubMenuComponent
        key={entry.key}
        label={entry.label}
        links={entry.children}
      />
    ),
  );

  return (
    <nav aria-label={t("menu.label")}>
      <c.Menu className="mobile-hidden">
        {navLinks.map((el, n) => (
          <Fragment key={n}>
            {el} {n !== navLinks.length - 1 && <h3 aria-hidden="true">•</h3>}
          </Fragment>
        ))}
      </c.Menu>
      <c.MobileMenu className="mobile-visible">
        <c.MobileToggle
          type="button"
          className="material-symbols-outlined"
          aria-label={t("menu.toggle")}
          aria-expanded={mobileMenuOpen}
          aria-controls={mobileMenuId}
          onClick={() => setMobileMenuOpen((x) => !x)}
        >
          {mobileMenuOpen ? "close" : "menu"}
        </c.MobileToggle>
        <c.MobileMenuItems id={mobileMenuId}>
          {mobileMenuOpen && navLinks}
        </c.MobileMenuItems>
      </c.MobileMenu>
      <c.MenuLine src="/marker-line.svg" alt="" aria-hidden="true" />
    </nav>
  );
}
