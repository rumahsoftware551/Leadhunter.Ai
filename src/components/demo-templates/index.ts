import type { ReactNode } from "react";
import type { DemoTemplateProps } from "./types";
import { BentoGridTemplate } from "./BentoGridTemplate";
import { SwissMinimalTemplate } from "./SwissMinimalTemplate";
import { DarkPrestigeTemplate } from "./DarkPrestigeTemplate";
import { MagazineStoryTemplate } from "./MagazineStoryTemplate";
import { ClassicFamilyTemplate } from "./ClassicFamilyTemplate";

export { THEME_MAP } from "./types";
export type { DemoTemplateProps, ThemeConfig } from "./types";

export function renderDemoTemplate(props: DemoTemplateProps): ReactNode {
  switch (props.layout) {
    case "bento_grid":
      return BentoGridTemplate(props);
    case "swiss_minimal":
      return SwissMinimalTemplate(props);
    case "dark_prestige":
      return DarkPrestigeTemplate(props);
    case "magazine_story":
      return MagazineStoryTemplate(props);
    default:
      return ClassicFamilyTemplate(props);
  }
}
