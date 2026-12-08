import { css } from "@emotion/react";
import styled from "@emotion/styled";

const hidePrint = css`
  @media print {
    display: none;
  }
`;

export const Menu = styled.div`
  ${hidePrint};
  display: flex;

  justify-content: space-around;

  .active span {
    text-decoration: underline;
  }
`;

export const MenuLine = styled.img`
  ${hidePrint};
  width: 100%;
  transform: rotate(180deg);
`;

export const MobileMenu = styled.div`
  ${hidePrint};
  display: grid;
  justify-content: center;
  text-align: center;
  grid-auto-columns: 100%;
`;

export const MobileMenuItems = styled.div`
  display: grid;
  grid-auto-columns: 100%;
`;

const labelStyle = css`
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  margin: 1em 0;
  font-family: "OpenDyslexic", sans-serif;
  font-size: 1.17em;
  font-weight: bold;
  text-align: left;
`;

const buttonReset = css`
  padding: 0;
  border: none;
  background: none;
  color: inherit;
  cursor: pointer;
`;

export const NavLabel = styled.span`
  ${labelStyle};
`;

export const NavButton = styled.button`
  ${buttonReset};
  ${labelStyle};
  width: 100%;
`;

export const MobileToggle = styled.button`
  ${buttonReset};
  margin: 1em 0;
`;

export const SubMenu = styled.div`
  position: relative;
`;

export const SubMenuWrapper = styled.div`
  margin-left: 1em;
  padding: 0 1em;
  height: max-content;
  width: 300px;

  @media screen and (min-width: 978px) {
    background: white;
    z-index: 1;
    position: absolute;
  }
`;

export const SubMenuLine = styled.img`
  ${hidePrint};
  position: absolute;
  top: 0;
  height: 100%;
`;
