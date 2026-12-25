import { css } from "lit";

export const themeProviderStyles = css`
  :host {
    /* display: contents generates no box, so a background here never paints; the page
       background comes from the root baseline styles. Text properties still inherit. */
    display: contents;
    font-family: var(--vu-font-sans);
    color: var(--vu-color-foreground);
  }
`;
