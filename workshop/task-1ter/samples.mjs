// Samples of task 1-ter that the holders test does not hold. Path B
// (pathb.mjs) runs them with the test's own samples through `levels`.
// - rows set by the module parse in graph.mjs (symptomsOf: мутация,
//   модульное, перехват) do not rise through signalsSummary;
// - a fifth argument is the reason a form stays outside its holder, as in
//   BAR_FORMS: pathb.mjs prints it OUT instead of judging it.
export const sample = (criterion, form, file, code, outside) => ({ criterion, form, file, code, outside });

export const SAMPLES = [
  sample("E6", "перехват с умолчанием", "src/shared/a.ts", "export const read = (load: () => string): string => {\n  try {\n    return load();\n  } catch {\n    return \"\";\n  }\n};"),
  sample("L3", "ответ команды присваиванием", "src/app/a.tsx", "export const useSave = (onSave: (text: string) => Promise<string>) => {\n  const save = async (text: string): Promise<string> => {\n    const saved = await onSave(text);\n    return saved;\n  };\n  return save;\n};", "ответ, взятый присваиванием, признак «полёт» читает запросом, а не повтором операции: `const saved = await onSave(text)` текстом неотличим от чтения данных"),
  sample("C4", "сортировка взятого импортом", "src/app/zzSample.ts", "import { routes } from \"./routes\";\n\nexport const ordered = () => {\n  routes.sort((a, b) => String(a.path).localeCompare(String(b.path)));\n  return routes;\n};"),
  sample("C10", "изменяемое модуля", "src/shared/a.ts", "let created = 0;\n\nexport const nextName = (): string => {\n  created += 1;\n  return `draft-${String(created)}`;\n};"),
  sample("J6", "сверка внутреннего поля", "src/shared/log/tests/zzSample.test.ts", "import { expect, it } from \"vitest\";\nimport { createLogger } from \"../logger\";\n\nit(\"keeps entries\", () => {\n  const logger = createLogger(() => undefined) as unknown as { entries: unknown[] };\n  expect(logger.entries).toHaveLength(0);\n});", "поле, взятое приведением `as unknown as`, текстом не отличить от поверхности: внутреннее оно или нет, решает чтение"),
];
