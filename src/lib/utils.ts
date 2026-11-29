import { createCn, validators } from "cn/config";

// Class-name helper (clsx + tailwind-merge). Configured so our Figma text styles
// (every type-* utility in src/styles/globals.css: type-heading-lg, type-ui-20, …) replace any
// font-size, line-height, letter-spacing or font-family class that comes before them, e.g.
// shadcn's `text-base leading-none font-heading` on DialogTitle and SheetTitle.
export const cn = createCn<"type">({
  extend: {
    classGroups: {
      type: [{ type: [validators.isAny] }],
    },
    conflictingClassGroups: {
      type: ["font-size", "leading", "tracking", "font-family"],
    },
  },
});
