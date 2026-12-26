import { extendTailwindMerge } from "tailwind-merge";

export const mergeInputClasses = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [
        {
          text: [
            "display-xl", "display-lg",
            "headline-lg", "headline-lg-mobile", "headline-md", "headline-sm",
            "title-md", "body-lg", "body-md", "body-emphasis", "body-sm",
            "label-lg", "label-md", "label-sm",
          ],
        },
      ],
    },
  },
});
