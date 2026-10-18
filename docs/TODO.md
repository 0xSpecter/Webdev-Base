# Docs TODO

## Out of date

- [ ] `systems/styling.md`: add the `border` option (`hairline`, `thin`,
      `thick`, `heavy`, `super`) to the options table
- [ ] `systems/styling.md`: document `StylingOption`, `stylingOptions` and
      `StoryArgs`
- [ ] `systems/styling.md`: it relies on `app/style.test.ts`, which is deleted
      in the working tree. Restore the test or rewrite the "Keeping the lists in
      sync" section
- [ ] `guides/components.md`: use `StoryArgs` in the stories example
- [ ] `guides/provider.md`: points at `app/domain/firebase/types.ts`, which no
      longer exists
- [ ] `../README.md`: the structure tree still lists `app/domain/firebase/`,
      `providers/Provider.tsx`, `.example.env` and `utils.ts` (now
      `style/index.ts`)
- [ ] `../README.md`: link to `docs/README.md`

## Needs work

- [ ] `integrations/tanstack-query.md`: fix typos, explain queries and
      mutations, not just show them, add `useSuspenseQuery` vs `useQuery`

## Components

- [ ] `directories/components/context-menu.md`: `MenuEntry` types, groups,
      separators, checkboxes, nesting. Write it once `ContextList` and
      `CommandElement` handle the new types
- [ ] `directories/components/button.md`
- [ ] `directories/components/card.md`
- [ ] `directories/components/tooltip.md`
- [ ] `directories/components/info-circle.md`
- [ ] `directories/components/navbar.md`
- [ ] `directories/components/footer.md`
- [ ] `directories/components/page.md`
- [ ] `directories/components/language.md`
- [ ] `directories/components/theme-toggle.md`

## Systems

- [ ] `systems/theme.md`: `_theme.scss` variables, light and dark, `useTheme`,
      spacing, motion and z-index tokens
- [ ] `directories/i18n/`: adding a language, adding keys, typed keys
      through `i18next.d.ts`
- [ ] `directories/routes/`: routes, `routes.ts`, layouts, `<Page>`
- [ ] `directories/hooks/`: `useLocalStorageItem`, `useTheme`
- [ ] `directories/stories/storybook.md`: config, decorators, a11y and Vitest
      story tests

## Guides

- [ ] `guides/new-project.md`: move "Starting a new project" out of the root
      README and expand it
- [ ] `guides/pages.md`: adding a route, end to end
- [ ] `guides/forms.md`: React Hook Form + Zod
- [ ] `guides/styling-option.md`: adding a new styling option across `index.ts`,
      `_style.scss` and stories
