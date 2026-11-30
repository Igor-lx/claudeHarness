// Samples of step перебор.2.6а - section O. Path A by default; a fifth
// argument is the reason a form stays outside its holder, as in BAR_FORMS,
// or why it is no violation. A stylesheet path with "|слои" is a project
// that declared its cascade layers.
export const sample = (criterion, form, file, code, outside) => ({ criterion, form, file, code, outside });

export const SAMPLES = [
  // O2: избыточной специфичности и принудительных переопределений нет
  sample("O2", "!important в листе", "src/app/a.css", ".lane {\n  color: navy !important;\n}"),
  sample("O2", "!important в листе scss", "src/app/a.scss", ".lane {\n  .label {\n    color: navy !important;\n  }\n}"),
  sample("O2", "!important в модуле стилей", "src/app/a.module.css", ".lane {\n  margin: 0 !important;\n}"),
  sample("O2", "!important внутри @media", "src/app/a.css", "@media print {\n  .lane {\n    display: none !important;\n  }\n}"),
  sample("O2", "! important с пробелом", "src/app/a.css", ".lane {\n  color: navy ! important;\n}"),
  sample("O2", "!IMPORTANT прописными", "src/app/a.css", ".lane {\n  color: navy !IMPORTANT;\n}"),
  sample("O2", "цепочка селекторов", "src/app/a.css", "#board .lane > ul li.lane-item a {\n  color: navy;\n}", "форма 1 O2 в BAR_FORMS: избыточная специфичность без !important"),

  // O2-бис: лист говорит, в каком он слое
  sample("O2-бис", "лист без @layer в проекте со слоями", "src/app/a.css|слои", ".lane {\n  color: navy;\n}"),
  sample("O2-бис", "лист scss без @layer в проекте со слоями", "src/app/a.scss|слои", ".lane {\n  .label {\n    color: navy;\n  }\n}"),
  sample("O2-бис", "слой не из объявленного порядка", "src/app/a.css|слои", "@layer lanes {\n  .lane {\n    color: navy;\n  }\n}", "форма 1 O2-бис в BAR_FORMS: лист в слое, которого нет в объявленном порядке"),

  // O3, O5: раскладка кодом против правил листа
  ...["O3", "O5"].flatMap((id) => [
    sample(id, "getBoundingClientRect в стрелке", "src/shared/a.ts", "export const laneWidthOf = (lane: HTMLElement): number => lane.getBoundingClientRect().width - 16;"),
    sample(id, "offsetWidth в function", "src/shared/a.ts", "export function laneWidthOf(lane: HTMLElement): number {\n  return lane.offsetWidth - 16;\n}"),
    sample(id, "clientHeight в методе класса", "src/shared/a.ts", "export class LaneSize {\n  heightOf(lane: HTMLElement): number {\n    return lane.clientHeight - 16;\n  }\n}"),
    sample(id, "scrollHeight в эффекте хука", "src/app/a.tsx", "import { useEffect, useRef, useState } from \"react\";\n\nexport const useLaneTall = () => {\n  const lane = useRef<HTMLDivElement>(null);\n  const [tall, setTall] = useState(false);\n  useEffect(() => {\n    setTall((lane.current?.scrollHeight ?? 0) > 480);\n  }, []);\n  return { lane, tall };\n};"),
    sample(id, "getComputedStyle", "src/shared/a.ts", "export const laneGapOf = (lane: HTMLElement): number => parseFloat(getComputedStyle(lane).columnGap);"),
    sample(id, "размер деструктуризацией", "src/shared/a.ts", "export const laneWidthOf = (lane: HTMLElement): number => {\n  const { offsetWidth } = lane;\n  return offsetWidth - 16;\n};"),
    sample(id, "размер из наблюдателя размеров", "src/shared/a.ts", "export const watchLane = (lane: HTMLElement, onWidth: (width: number) => void): ResizeObserver => {\n  const watcher = new ResizeObserver(([entry]) => onWidth(entry.contentRect.width - 16));\n  watcher.observe(lane);\n  return watcher;\n};"),
    sample(id, "константа ширины без чтения раскладки", "src/shared/a.ts", "export const LANE_WIDTH = 320;\nexport const lanesIn = (board: number): number => Math.floor(board / LANE_WIDTH);", "форма 1 O3 и O5 в BAR_FORMS: число по обе стороны без чтения раскладки кодом"),
  ]),

  // O4: точки перелома имеют смысл
  sample("O4", "@media min-width в пикселях", "src/app/a.css", "@media (min-width: 600px) {\n  .lane {\n    width: 50%;\n  }\n}"),
  sample("O4", "@media screen and max-width в em", "src/app/a.css", "@media screen and (max-width: 40em) {\n  .lane {\n    width: 100%;\n  }\n}"),
  sample("O4", "@media диапазоном", "src/app/a.css", "@media (width >= 37.5rem) {\n  .lane {\n    width: 50%;\n  }\n}"),
  sample("O4", "@media в scss внутри правила", "src/app/a.scss", ".lane {\n  width: 100%;\n  @media (min-width: 600px) {\n    width: 50%;\n  }\n}"),
  sample("O4", "контейнерный запрос", "src/app/a.css", "@container (min-width: 400px) {\n  .lane {\n    width: 50%;\n  }\n}", "форма 1 O4 в BAR_FORMS: контейнерный запрос"),
  sample("O4", "matchMedia в коде", "src/shared/a.ts", "export const isWideBoard = (): boolean => matchMedia(\"(min-width: 600px)\").matches;", "форма 1 O4 в BAR_FORMS: точка перелома в коде"),

  // O4-бис: повторяющиеся величины вынесены в переменные
  sample("O4-бис", "цвет шестнадцатеричный дважды", "src/app/a.css", ".lane {\n  color: #1a2b3c;\n}\n\n.card {\n  border-color: #1a2b3c;\n}"),
  sample("O4-бис", "цвет разным регистром", "src/app/a.css", ".lane {\n  color: #1A2B3C;\n}\n\n.card {\n  border-color: #1a2b3c;\n}"),
  sample("O4-бис", "rgba дважды", "src/app/a.css", ".lane {\n  background: rgba(0, 0, 0, 0.4);\n}\n\n.card {\n  box-shadow: 0 0 4px rgba(0, 0, 0, 0.4);\n}"),
  sample("O4-бис", "rgba дважды разными пробелами", "src/app/a.css", ".lane {\n  background: rgba(0,0,0,0.4);\n}\n\n.card {\n  box-shadow: 0 0 4px rgba(0, 0, 0, 0.4);\n}"),
  sample("O4-бис", "hsl дважды", "src/app/a.css", ".lane {\n  color: hsl(210, 40%, 20%);\n}\n\n.card {\n  border-color: hsl(210, 40%, 20%);\n}"),
  sample("O4-бис", "отступ в пикселях дважды", "src/app/a.css", ".lane {\n  padding: 12px;\n}\n\n.card {\n  margin: 12px;\n}"),
  sample("O4-бис", "отступ дважды в scss", "src/app/a.scss", ".lane {\n  padding: 24px;\n  .card {\n    margin: 24px;\n  }\n}"),
  sample("O4-бис", "повтор в rem", "src/app/a.css", ".lane {\n  padding: 1.5rem;\n}\n\n.card {\n  margin: 1.5rem;\n}", "форма 1 O4-бис в BAR_FORMS: повтор величин в rem"),

  // O4-тер: размер вьюпорта берётся у того, кто им владеет
  sample("O4-тер", "window.innerHeight", "src/shared/a.ts", "export const boardHeightOf = (): number => window.innerHeight - 64;"),
  sample("O4-тер", "window.innerWidth в методе класса", "src/shared/a.ts", "export class BoardSize {\n  measureWidth(): number {\n    return window.innerWidth - 32;\n  }\n}"),
  sample("O4-тер", "window.outerHeight", "src/shared/a.ts", "export const boardHeightOf = (): number => window.outerHeight - 64;"),
  sample("O4-тер", "visualViewport", "src/shared/a.ts", "export const boardHeightOf = (): number => (window.visualViewport?.height ?? 0) - 64;"),
  sample("O4-тер", "innerHeight голым именем", "src/shared/a.ts", "export const boardHeightOf = (): number => innerHeight - 64;"),
  sample("O4-тер", "globalThis.innerWidth", "src/shared/a.ts", "export const boardWidthOf = (): number => globalThis.innerWidth - 32;"),
  sample("O4-тер", "innerWidth деструктуризацией окна", "src/shared/a.ts", "export const boardWidthOf = (): number => {\n  const { innerWidth } = window;\n  return innerWidth - 32;\n};"),
  sample("O4-тер", "100vh в листе", "src/app/a.css", ".board {\n  height: 100vh;\n}"),
  sample("O4-тер", "calc от dvh в листе", "src/app/a.css", ".board {\n  height: calc(100dvh - 64px);\n}"),
  sample("O4-тер", "50vw в листе", "src/app/a.css", ".board {\n  width: 50vw;\n}"),
  sample("O4-тер", "100vh в стиле разметки", "src/app/a.tsx", "export const Board = () => <main style={{ height: \"100vh\" }}>board</main>;"),
  sample("O4-тер", "clientHeight корня документа", "src/shared/a.ts", "export const boardHeightOf = (): number => document.documentElement.clientHeight - 64;", "форма 1 O4-тер в BAR_FORMS: размер окна через корень документа"),

  // O4-кватер: соглашения именования в стилях
  sample("O4-кватер", "верблюжье рядом с дефисным", "src/app/a.css", ".laneTitle {\n  color: navy;\n}\n\n.lane-body {\n  color: black;\n}"),
  sample("O4-кватер", "смесь в модуле стилей", "src/app/a.module.css", ".laneTitle {\n  color: navy;\n}\n\n.lane-body {\n  color: black;\n}"),
  sample("O4-кватер", "смесь вложенными правилами scss", "src/app/a.scss", ".lane-card {\n  .cardTitle {\n    color: navy;\n  }\n}"),
  sample("O4-кватер", "снейк рядом с дефисным", "src/app/a.css", ".lane_title {\n  color: navy;\n}\n\n.lane-body {\n  color: black;\n}", "форма 1 O4-кватер в BAR_FORMS: третье соглашение"),

  // O5-бис: критические визуальные контракты закреплены
  sample("O5-бис", "вычисленная ширина в style", "src/app/a.tsx", "export const Bar = ({ share }: { readonly share: number }) => <div style={{ width: `${share * 100}%` }} />;"),
  sample("O5-бис", "переменная листа в style", "src/app/a.tsx", "export const Bar = ({ gap }: { readonly gap: number }) => <div style={{ \"--bar-gap\": gap } as React.CSSProperties} />;"),
  sample("O5-бис", "сдвиг шаблоном в style", "src/app/a.tsx", "export const Bar = ({ shift }: { readonly shift: number }) => <div style={{ transform: `translateX(${shift}px)` }} />;"),
  sample("O5-бис", "свойство сокращённой записью в style", "src/app/a.tsx", "export const Bar = ({ width }: { readonly width: number }) => <div style={{ width }} />;"),
  sample("O5-бис", "свойство вычислением в style", "src/app/a.tsx", "export const Bar = ({ share }: { readonly share: number }) => <div style={{ opacity: share > 0.5 ? 1 : 0.5 }} />;"),
  sample("O5-бис", "border-radius в листе", "src/app/a.css", ".bar {\n  border-radius: 8px;\n}"),
  sample("O5-бис", "aspect-ratio в листе", "src/app/a.css", ".bar {\n  aspect-ratio: 16 / 9;\n}"),
  sample("O5-бис", "clip-path в листе", "src/app/a.css", ".bar {\n  clip-path: circle(50%);\n}"),
  sample("O5-бис", "класс по условию", "src/app/a.tsx", "export const Bar = ({ full }: { readonly full: boolean }) => <div className={full ? \"bar bar-full\" : \"bar\"} />;", "форма 1 O5-бис в BAR_FORMS: контракт в имени класса по условию"),
];
