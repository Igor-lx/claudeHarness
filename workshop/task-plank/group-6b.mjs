// Samples of step перебор.2.6б - sections P and Q. Path A by default; a fifth
// argument is the reason a form stays outside its holder, as in BAR_FORMS,
// or why it is no violation. Path B samples (`sampleB`) go through
// barb.mjs: rows of the change model of `bar` on the stand.
export const sample = (criterion, form, file, code, outside) => ({ criterion, form, file, code, outside });
export const sampleB = (criterion, form, file, code, outside, mate) => ({ criterion, form, file, code, outside, path: "Б", mate });
const MATE = "src/shared/log/errorPayload.ts";

const tile = (open) => `export const Tile = ({ onPick }: { readonly onPick: () => void }) => ${open};`;

export const SAMPLES = [
  // P3: родная семантика предпочтительнее ролей
  sample("P3", "div с onClick", "src/app/a.tsx", tile("<div onClick={onPick}>tile</div>")),
  sample("P3", "span с onClick в function", "src/app/a.tsx", "export function Tile({ onPick }: { readonly onPick: () => void }) {\n  return <span onClick={onPick}>tile</span>;\n}"),
  sample("P3", "li с onClick в отображении списка", "src/app/a.tsx", "export const Tiles = ({ names, onPick }: { readonly names: readonly string[]; readonly onPick: (name: string) => void }) => (\n  <ul>\n    {names.map((name) => (\n      <li key={name} onClick={() => onPick(name)}>\n        {name}\n      </li>\n    ))}\n  </ul>\n);"),
  sample("P3", "img с onClick", "src/app/a.tsx", "export const Thumb = ({ src, onPick }: { readonly src: string; readonly onPick: () => void }) => <img src={src} alt=\"thumb\" onClick={onPick} />;"),
  sample("P3", "role=button на div", "src/app/a.tsx", tile("<div role=\"button\" tabIndex={0} onKeyDown={onPick}>tile</div>")),
  sample("P3", "role фигурными скобками", "src/app/a.tsx", tile("<div role={\"button\"} tabIndex={0}>tile</div>")),
  sample("P3", "атрибуты своими строками", "src/app/a.tsx", tile("(\n  <div\n    className=\"tile\"\n    data-kind=\"note\"\n    onClick={onPick}\n  >\n    tile\n  </div>\n)")),
  sample("P3", "стрелка в атрибуте перед onClick", "src/app/a.tsx", "export const Tile = ({ onPick, onPeek }: { readonly onPick: () => void; readonly onPeek: (on: boolean) => void }) => (\n  <div onFocus={() => onPeek(true)} onClick={onPick}>\n    tile\n  </div>\n);"),
  sample("P3", "заголовок с onClick", "src/app/a.tsx", tile("<h3 onClick={onPick}>tile</h3>")),
  sample("P3", "иконка i с onClick", "src/app/a.tsx", tile("<i className=\"icon-close\" onClick={onPick} />")),
  sample("P3", "onDoubleClick на div", "src/app/a.tsx", tile("<div onDoubleClick={onPick}>tile</div>")),
  sample("P3", "нажатие на своём компоненте", "src/app/a.tsx", "import { Card } from \"./Card\";\n\nexport const Tile = ({ onPick }: { readonly onPick: () => void }) => <Card onClick={onPick}>tile</Card>;", "форма 1 P3 в BAR_FORMS: нажатие на своём компоненте"),

  // P1: работает с клавиатуры
  sample("P1", "td с onClick", "src/app/a.tsx", "export const Cell = ({ onPick }: { readonly onPick: () => void }) => <td onClick={onPick}>cell</td>;"),
  sample("P1", "span с onMouseDown", "src/app/a.tsx", "export const Cell = ({ onPick }: { readonly onPick: () => void }) => <span onMouseDown={onPick}>cell</span>;"),
  sample("P1", "onDoubleClick на кнопке", "src/app/a.tsx", "export const Cell = ({ onEdit }: { readonly onEdit: () => void }) => <button type=\"button\" onDoubleClick={onEdit}>cell</button>;"),
  sample("P1", "onContextMenu на кнопке", "src/app/a.tsx", "export const Cell = ({ onMenu }: { readonly onMenu: () => void }) => <button type=\"button\" onContextMenu={onMenu}>cell</button>;"),
  sample("P1", "section с onClick своими строками", "src/app/a.tsx", "export const Panel = ({ onOpen }: { readonly onOpen: () => void }) => (\n  <section\n    className=\"panel\"\n    onClick={onOpen}\n  >\n    panel\n  </section>\n);"),
  sample("P1", "onClick на своём компоненте", "src/app/a.tsx", "import { Card } from \"./Card\";\n\nexport const Cell = ({ onPick }: { readonly onPick: () => void }) => <Card onClick={onPick}>cell</Card>;", "форма 1 P1 в BAR_FORMS: нажатие на своём компоненте"),

  // P3-бис: указатель, касание и клавиатура согласованы
  sample("P3-бис", "onMouseDown на кнопке", "src/app/a.tsx", "export const Grip = ({ onGrab }: { readonly onGrab: () => void }) => <button type=\"button\" onMouseDown={onGrab}>grip</button>;"),
  sample("P3-бис", "onPointerUp на кнопке", "src/app/a.tsx", "export const Grip = ({ onDrop }: { readonly onDrop: () => void }) => <button type=\"button\" onPointerUp={onDrop}>grip</button>;"),
  sample("P3-бис", "onTouchStart рядом с onClick", "src/app/a.tsx", "export const Grip = ({ onGrab, onPick }: { readonly onGrab: () => void; readonly onPick: () => void }) => (\n  <button type=\"button\" onTouchStart={onGrab} onClick={onPick}>\n    grip\n  </button>\n);"),
  sample("P3-бис", "onMouseEnter показывает", "src/app/a.tsx", "export const Grip = ({ onPeek }: { readonly onPeek: () => void }) => <button type=\"button\" onMouseEnter={onPeek}>grip</button>;"),
  sample("P3-бис", "onTouchMove свайп", "src/app/a.tsx", "export const Strip = ({ onSwipe }: { readonly onSwipe: (x: number) => void }) => (\n  <ul onTouchMove={(event) => onSwipe(event.touches[0].clientX)}>\n    <li>strip</li>\n  </ul>\n);"),
  sample("P3-бис", "onPointerMove перетаскивание", "src/app/a.tsx", "export const Strip = ({ onDrag }: { readonly onDrag: (x: number) => void }) => <button type=\"button\" onPointerMove={(event) => onDrag(event.clientX)}>strip</button>;"),
  sample("P3-бис", "draggable с onDragStart", "src/app/a.tsx", "export const Strip = ({ onLift }: { readonly onLift: () => void }) => (\n  <li draggable onDragStart={onLift}>\n    strip\n  </li>\n);"),
  sample("P3-бис", "подписка на касание в хуке", "src/shared/a.ts", "export const watchSwipe = (strip: HTMLElement, onSwipe: (x: number) => void): (() => void) => {\n  const move = (event: TouchEvent): void => onSwipe(event.touches[0].clientX);\n  strip.addEventListener(\"touchmove\", move);\n  return () => strip.removeEventListener(\"touchmove\", move);\n};"),
  sample("P3-бис", "подписка на указатель в хуке", "src/shared/a.ts", "export const watchDrag = (strip: HTMLElement, onDrag: (x: number) => void): (() => void) => {\n  const move = (event: PointerEvent): void => onDrag(event.clientX);\n  strip.addEventListener(\"pointermove\", move);\n  return () => strip.removeEventListener(\"pointermove\", move);\n};"),
  sample("P3-бис", "жест библиотеки", "src/app/a.tsx", "import { useDrag } from \"@use-gesture/react\";\n\nexport const Strip = ({ onDrag }: { readonly onDrag: (x: number) => void }) => {\n  const bind = useDrag(({ movement: [x] }) => onDrag(x));\n  return <div {...bind()}>strip</div>;\n};", "форма 1 P3-бис в BAR_FORMS: жест, собранный библиотекой"),

  // P2: фокус управляем и виден
  sample("P2", "outline: none на :focus", "src/app/a.css", ".field:focus {\n  outline: none;\n}"),
  sample("P2", "outline: 0", "src/app/a.css", ".field:focus {\n  outline: 0;\n}"),
  sample("P2", "outline: none во вложенном правиле scss", "src/app/a.scss", ".field {\n  &:focus {\n    outline: none;\n  }\n}"),
  sample("P2", "outline: none в модуле стилей", "src/app/a.module.css", ".field {\n  outline: none;\n}"),
  sample("P2", "OUTLINE: NONE прописными", "src/app/a.css", ".field:focus {\n  OUTLINE: NONE;\n}"),
  sample("P2", "outline-style: none", "src/app/a.css", ".field:focus {\n  outline-style: none;\n}"),
  sample("P2", "outline-width: 0", "src/app/a.css", ".field:focus {\n  outline-width: 0;\n}"),
  sample("P2", "outline-color: transparent", "src/app/a.css", ".field:focus {\n  outline-color: transparent;\n}"),
  sample("P2", "focus() в обработчике разметки", "src/app/a.tsx", "import { useRef } from \"react\";\n\nexport const Field = () => {\n  const input = useRef<HTMLInputElement>(null);\n  return <button type=\"button\" onClick={() => input.current?.focus()}>edit</button>;\n};"),
  sample("P2", "autoFocus", "src/app/a.tsx", "export const Field = () => <input aria-label=\"title\" autoFocus />;"),
  sample("P2", "focus() в файле логики", "src/shared/a.ts", "export const focusFirst = (form: HTMLElement): void => {\n  form.querySelector<HTMLInputElement>(\"input\")?.focus();\n};"),
  sample("P2", "focus с доводом", "src/app/a.tsx", "import { useRef } from \"react\";\n\nexport const Field = () => {\n  const input = useRef<HTMLInputElement>(null);\n  return <button type=\"button\" onClick={() => input.current?.focus({ preventScroll: true })}>edit</button>;\n};"),
  sample("P2", "blur() снимает фокус", "src/app/a.tsx", "export const Field = () => <input aria-label=\"title\" onKeyDown={(event) => event.key === \"Enter\" && event.currentTarget.blur()} />;"),
  sample("P2", "фокус снят box-shadow", "src/app/a.css", ".field:focus {\n  box-shadow: none;\n  border-color: transparent;\n}", "форма 1 P2 в BAR_FORMS: фокус, снятый свойствами кроме outline"),
  sample("P2", "фокус потерян снятием элемента", "src/app/a.tsx", "export const Row = ({ editing, onDone }: { readonly editing: boolean; readonly onDone: () => void }) =>\n  editing ? <button type=\"button\" onClick={onDone}>done</button> : <span>row</span>;", "форма 2 P2 в BAR_FORMS: фокус, потерянный после действия"),

  // P4-бис: состояния «выключено» и «загружается» доступны
  sample("P4-бис", "класс строкой", "src/app/a.tsx", "export const Save = ({ onSave }: { readonly onSave: () => void }) => <button type=\"button\" className=\"save loading\" onClick={onSave}>save</button>;"),
  sample("P4-бис", "класс условным выражением", "src/app/a.tsx", "export const Save = ({ busy, onSave }: { readonly busy: boolean; readonly onSave: () => void }) => (\n  <button type=\"button\" className={busy ? \"save loading\" : \"save\"} onClick={onSave}>\n    save\n  </button>\n);"),
  sample("P4-бис", "класс шаблоном", "src/app/a.tsx", "export const Save = ({ busy, onSave }: { readonly busy: boolean; readonly onSave: () => void }) => (\n  <button type=\"button\" className={`save ${busy ? \"is-pending\" : \"\"}`} onClick={onSave}>\n    save\n  </button>\n);"),
  sample("P4-бис", "класс через clsx объектом", "src/app/a.tsx", "import clsx from \"clsx\";\n\nexport const Save = ({ off, onSave }: { readonly off: boolean; readonly onSave: () => void }) => (\n  <button type=\"button\" className={clsx(\"save\", { disabled: off })} onClick={onSave}>\n    save\n  </button>\n);"),
  sample("P4-бис", "класс через clsx своими строками", "src/app/a.tsx", "import clsx from \"clsx\";\n\nexport const Save = ({ off, onSave }: { readonly off: boolean; readonly onSave: () => void }) => (\n  <button\n    type=\"button\"\n    className={clsx(\n      \"save\",\n      off && \"disabled\",\n    )}\n    onClick={onSave}\n  >\n    save\n  </button>\n);"),
  sample("P4-бис", "класс из модуля стилей", "src/app/a.tsx", "import styles from \"./a.module.css\";\n\nexport const Save = ({ off, onSave }: { readonly off: boolean; readonly onSave: () => void }) => (\n  <button type=\"button\" className={off ? styles.disabled : styles.save} onClick={onSave}>\n    save\n  </button>\n);"),
  sample("P4-бис", "приглушение стилем", "src/app/a.tsx", "export const Save = ({ off, onSave }: { readonly off: boolean; readonly onSave: () => void }) => (\n  <button type=\"button\" style={{ opacity: off ? 0.4 : 1 }} onClick={onSave}>\n    save\n  </button>\n);", "форма 1 P4-бис в BAR_FORMS: состояние, выраженное стилем"),
  sample("P4-бис", "соседний элемент с disabled", "src/app/a.tsx", "export const Bar = ({ busy }: { readonly busy: boolean }) => (\n  <p>\n    <button type=\"button\" disabled={busy}>save</button>\n    <span className=\"sync loading\">sync</span>\n  </p>\n);", "форма 2 P4-бис в BAR_FORMS: другой элемент файла с disabled"),

  // P5: динамическое изменение объявляется
  sample("P5", "ошибка через &&", "src/app/a.tsx", "export const Status = ({ error }: { readonly error: string | null }) => <form>{error && <p>{error}</p>}</form>;"),
  sample("P5", "составное имя через &&", "src/app/a.tsx", "export const Status = ({ saveError }: { readonly saveError: string | null }) => <form>{saveError && <p>{saveError}</p>}</form>;"),
  sample("P5", "сообщение через && в скобках", "src/app/a.tsx", "export const Status = ({ message }: { readonly message: string | null }) => (\n  <form>\n    {message && (\n      <p className=\"note\">{message}</p>\n    )}\n  </form>\n);"),
  sample("P5", "ошибка тернарным выражением", "src/app/a.tsx", "export const Status = ({ error }: { readonly error: string | null }) => <form>{error ? <p>{error}</p> : null}</form>;"),
  sample("P5", "ошибка тернарным выражением в скобках", "src/app/a.tsx", "export const Status = ({ error }: { readonly error: string | null }) => (\n  <form>\n    {error ? (\n      <p>{error}</p>\n    ) : null}\n  </form>\n);"),
  sample("P5", "ранний возврат с ошибкой", "src/app/a.tsx", "export const Status = ({ error }: { readonly error: string | null }) => {\n  if (error) return <p>{error}</p>;\n  return <form>status</form>;\n};"),
  sample("P5", "загрузка через &&", "src/app/a.tsx", "export const Status = ({ loading }: { readonly loading: boolean }) => <form>{loading && <p>loading</p>}</form>;"),
  sample("P5", "имя вне словаря", "src/app/a.tsx", "export const Status = ({ saved }: { readonly saved: boolean }) => <form>{saved && <p>saved</p>}</form>;", "форма 1 P5 в BAR_FORMS: имя вне словаря"),
  sample("P5", "aria-live у другого элемента", "src/app/a.tsx", "export const Status = ({ error, count }: { readonly error: string | null; readonly count: number }) => (\n  <form>\n    <output aria-live=\"polite\">{count}</output>\n    {error && <p>{error}</p>}\n  </form>\n);", "форма 2 P5 в BAR_FORMS: aria-live у другого элемента"),

  // P6: контраст и приглушённое движение — путь Б
  sampleB("P6", "движение без приглушения", "src/shared/a.ts", "export const fadeIn = (panel: HTMLElement): Animation => panel.animate([{ opacity: 0 }, { opacity: 1 }], 200);", "форма 2 P6 в BAR_FORMS: у стенда приглушение объявлено, признак ищет его в проекте"),
  sampleB("P6", "контраст", "src/app/a.css", ".note {\n  color: #777;\n  background: #888;\n}", "форма 1 P6 в BAR_FORMS: контраст сличают при отрисовке"),

  // Q1: вставка разметки минимизирована и обеззаражена
  sample("Q1", "dangerouslySetInnerHTML", "src/app/a.tsx", "export const Body = ({ html }: { readonly html: string }) => <article dangerouslySetInnerHTML={{ __html: html }} />;"),
  sample("Q1", "присваивание innerHTML", "src/shared/a.ts", "export const fillBody = (body: HTMLElement, html: string): void => {\n  body.innerHTML = html;\n};"),
  sample("Q1", "дописывание innerHTML", "src/shared/a.ts", "export const appendRow = (body: HTMLElement, html: string): void => {\n  body.innerHTML += html;\n};"),
  sample("Q1", "outerHTML", "src/shared/a.ts", "export const swapBody = (body: HTMLElement, html: string): void => {\n  body.outerHTML = html;\n};"),
  sample("Q1", "insertAdjacentHTML", "src/shared/a.ts", "export const appendRow = (body: HTMLElement, html: string): void => body.insertAdjacentHTML(\"beforeend\", html);"),
  sample("Q1", "document.write", "src/shared/a.ts", "export const writeBody = (html: string): void => document.write(html);"),
  sample("Q1", "document.writeln", "src/shared/a.ts", "export const writeBody = (html: string): void => document.writeln(html);"),
  sample("Q1", "innerHTML ключом объекта", "src/shared/a.ts", "export const fillBody = (body: HTMLElement, html: string): void => {\n  Object.assign(body, { innerHTML: html });\n};"),
  sample("Q1", "createContextualFragment", "src/shared/a.ts", "export const fragmentOf = (html: string): DocumentFragment => document.createRange().createContextualFragment(html);"),
  sample("Q1", "разметка из библиотеки", "src/app/a.tsx", "import { marked } from \"marked\";\n\nexport const Body = ({ text }: { readonly text: string }) => <article>{marked.parse(text)}</article>;", "форма 1 Q1 в BAR_FORMS: вставка через библиотеку"),

  // Q2: адреса проверяются
  sample("Q2", "location.href присваиванием", "src/shared/a.ts", "export const goTo = (next: string): void => {\n  window.location.href = next;\n};"),
  sample("Q2", "location.assign", "src/shared/a.ts", "export const goTo = (next: string): void => location.assign(next);"),
  sample("Q2", "location.replace через window", "src/shared/a.ts", "export const goTo = (next: string): void => window.location.replace(next);"),
  sample("Q2", "document.location", "src/shared/a.ts", "export const goTo = (next: string): void => {\n  document.location = next;\n};"),
  sample("Q2", "window.open", "src/shared/a.ts", "export const goTo = (next: string): void => {\n  window.open(next, \"_blank\", \"noopener\");\n};"),
  sample("Q2", "href из входа", "src/app/a.tsx", "export const Out = ({ next }: { readonly next: string }) => <a href={next}>out</a>;"),
  sample("Q2", "href шаблоном", "src/app/a.tsx", "export const Out = ({ next }: { readonly next: string }) => <a href={`${next}?from=app`}>out</a>;"),
  sample("Q2", "action формы из входа", "src/app/a.tsx", "export const Send = ({ target }: { readonly target: string }) => (\n  <form action={target} method=\"post\">\n    <button type=\"submit\">send</button>\n  </form>\n);", "форма 2 Q2 в BAR_FORMS: action и formAction — функция либо адрес"),
  sample("Q2", "formAction кнопки из входа", "src/app/a.tsx", "export const Send = ({ target }: { readonly target: string }) => <button type=\"submit\" formAction={target}>send</button>;", "форма 2 Q2 в BAR_FORMS: action и formAction — функция либо адрес"),
  sample("Q2", "переход роутером", "src/app/a.tsx", "import { useNavigate } from \"react-router-dom\";\n\nexport const useGoTo = () => {\n  const navigate = useNavigate();\n  return (next: string): void => navigate(next);\n};", "форма 1 Q2 в BAR_FORMS: переход роутером"),

  // Q3: чувствительное не попадает в журналы и в хранилище
  sample("Q3", "localStorage.setItem", "src/shared/a.ts", "export const keepSession = (session: string): void => localStorage.setItem(\"session\", session);"),
  sample("Q3", "sessionStorage.setItem через window", "src/shared/a.ts", "export const keepSession = (session: string): void => window.sessionStorage.setItem(\"session\", session);"),
  sample("Q3", "cookie присваиванием", "src/shared/a.ts", "export const keepSession = (session: string): void => {\n  document.cookie = `session=${session}`;\n};"),
  sample("Q3", "хранилище полем", "src/shared/a.ts", "export const keepSession = (session: string): void => {\n  localStorage.session = session;\n};"),
  sample("Q3", "хранилище ключом в скобках", "src/shared/a.ts", "export const keepSession = (session: string): void => {\n  localStorage[\"session\"] = session;\n};"),
  sample("Q3", "console.log", "src/shared/a.ts", "export const signIn = (user: { readonly email: string; readonly password: string }): void => {\n  console.log(\"sign in\", user);\n};"),
  sample("Q3", "console.error", "src/shared/a.ts", "export const report = (error: unknown): void => {\n  console.error(error);\n};"),
  sample("Q3", "запись в IndexedDB", "src/shared/a.ts", "export const keepSession = (db: IDBDatabase, session: string): void => {\n  db.transaction(\"auth\", \"readwrite\").objectStore(\"auth\").put(session, \"session\");\n};", "форма 1 Q3 в BAR_FORMS: чувствительное в IndexedDB"),
  sample("Q3", "журнал своей обёрткой", "src/shared/a.ts", "import { logger } from \"./logger\";\n\nexport const signIn = (user: { readonly email: string }): void => logger.info(\"sign in\", user);", "форма 2 Q3 в BAR_FORMS: журнал через свою обёртку"),

  // Q4: сторонний код изолирован и обоснован
  sample("Q4", "script в разметке", "src/app/a.tsx", "export const Widget = ({ src }: { readonly src: string }) => <script src={src} async />;"),
  sample("Q4", "iframe в разметке", "src/app/a.tsx", "export const Widget = ({ src }: { readonly src: string }) => <iframe src={src} title=\"widget\" />;"),
  sample("Q4", "createElement script", "src/shared/a.ts", "export const loadWidget = (src: string): void => {\n  const tag = document.createElement(\"script\");\n  tag.src = src;\n  document.head.append(tag);\n};"),
  sample("Q4", "createElement шаблонной строкой", "src/shared/a.ts", "export const loadWidget = (src: string): void => {\n  const tag = document.createElement(`script`);\n  tag.src = src;\n  document.head.append(tag);\n};"),
  sample("Q4", "eval", "src/shared/a.ts", "export const runWidget = (source: string): unknown => eval(source);"),
  sample("Q4", "new Function", "src/shared/a.ts", "export const runWidget = (source: string): unknown => new Function(source)();"),
  sample("Q4", "@import чужого листа", "src/app/a.css", "@import url(\"https://cdn.example.com/widget.css\");\n\n.widget {\n  color: navy;\n}"),
  sample("Q4", "шрифт с чужого адреса", "src/app/a.css", "@font-face {\n  font-family: Widget;\n  src: url(https://cdn.example.com/widget.woff2);\n}"),
  sample("Q4", "import() по адресу", "src/shared/a.ts", "export const loadWidget = (url: string): Promise<unknown> => import(/* @vite-ignore */ url);", "форма 1 Q4 в BAR_FORMS: import() по адресу"),

  // Q6: политика источников объявлена — путь Б, модель правки
  sampleB("Q6", "политика в meta страницы", "index.html", "<!doctype html>\n<html lang=\"en\">\n  <head>\n    <meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'self'\" />\n    <title>stand</title>\n  </head>\n  <body>\n    <div id=\"root\"></div>\n    <script type=\"module\" src=\"/src/main.tsx\"></script>\n  </body>\n</html>", undefined, MATE),
  sampleB("Q6", "политика заголовком хостинга", "public/_headers", "/*\n  Content-Security-Policy: default-src 'self'\n", undefined, MATE),
  sampleB("Q6", "политика в конфиге хостинга строчными", "vercel.json", "{\n  \"headers\": [{ \"source\": \"/(.*)\", \"headers\": [{ \"key\": \"content-security-policy\", \"value\": \"default-src 'self'\" }] }]\n}", undefined, MATE),
  sampleB("Q6", "политика хоста вне репозитория", "src/shared/a.ts", "export const zzNone = 1;", "форма 1 Q6 в BAR_FORMS: политика вне репозитория"),

  // Q7: модель прав названа
  sample("Q7", "isAdmin", "src/app/a.tsx", "export const Tools = ({ user }: { readonly user: { readonly isAdmin: boolean } }) => (user.isAdmin ? <button type=\"button\">purge</button> : null);"),
  sample("Q7", "роль сравнением", "src/shared/a.ts", "export const mayPurge = (user: { readonly role: string }): boolean => user.role === \"admin\";"),
  sample("Q7", "роль сравнением справа", "src/shared/a.ts", "export const mayPurge = (user: { readonly role: string }): boolean => \"admin\" === user.role;"),
  sample("Q7", "роль в switch", "src/shared/a.ts", "export const limitOf = (user: { readonly role: string }): number => {\n  switch (user.role) {\n    case \"admin\":\n      return Infinity;\n    default:\n      return 10;\n  }\n};"),
  sample("Q7", "roles.includes", "src/shared/a.ts", "export const mayPurge = (user: { readonly roles: readonly string[] }): boolean => user.roles.includes(\"admin\");"),
  sample("Q7", "permissions.has", "src/shared/a.ts", "export const mayPurge = (user: { readonly permissions: ReadonlySet<string> }): boolean => user.permissions.has(\"purge\");"),
  sample("Q7", "владение сравнением id", "src/shared/a.ts", "export const mayRetitle = (note: { readonly ownerId: string }, me: { readonly id: string }): boolean => note.ownerId === me.id;"),
  sample("Q7", "автор сравнением справа", "src/shared/a.ts", "export const mayRetitle = (note: { readonly authorId: string }, me: { readonly id: string }): boolean => me.id === note.authorId;"),
  sample("Q7", "права в охраннике роутера", "src/app/a.tsx", "export const routes = [{ path: \"/purge\", meta: { roles: [\"admin\"] } }];", "форма 1 Q7 в BAR_FORMS: права, объявленные маршрутами"),

  // Q8: право проверяет сторона ресурса
  sample("Q8", "роль из localStorage.getItem", "src/shared/a.ts", "export const roleOf = (): string | null => localStorage.getItem(\"role\");"),
  sample("Q8", "роль из хранилища ключом в скобках", "src/shared/a.ts", "export const roleOf = (): string | undefined => localStorage[\"role\"];"),
  sample("Q8", "роль из хранилища полем", "src/shared/a.ts", "export const roleOf = (): string | undefined => sessionStorage.userRole;"),
  sample("Q8", "флаг из searchParams", "src/shared/a.ts", "export const isAdminView = (url: URL): boolean => url.searchParams.get(\"admin\") === \"1\";"),
  sample("Q8", "роль из URLSearchParams", "src/shared/a.ts", "export const roleOf = (): string | null => new URLSearchParams(location.search).get(\"role\");"),
  sample("Q8", "роль из параметров хука роутера", "src/app/a.tsx", "import { useSearchParams } from \"react-router-dom\";\n\nexport const useRole = (): string | null => {\n  const [params] = useSearchParams();\n  return params.get(\"role\");\n};"),
  sample("Q8", "роль из cookie", "src/shared/a.ts", "export const isAdminView = (): boolean => document.cookie.includes(\"role=admin\");"),
  sample("Q8", "проверка на клиенте", "src/shared/a.ts", "export const mayPurge = (user: { readonly role: string }): boolean => user.role === \"admin\";"),
  sample("Q8", "роль, закэшированная из ответа", "src/shared/a.ts", "let cachedRole = \"\";\n\nexport const keepRole = (reply: { readonly role: string }): void => {\n  cachedRole = reply.role;\n};\nexport const lastRole = (): string => cachedRole;", "форма 2 Q8 в BAR_FORMS: право из ответа сервера, закэшированное клиентом"),

  // Q9: секрет не попадает в поставку
  sample("Q9", "VITE_ секрет", "src/shared/a.ts", "export const payKey = (): string => import.meta.env.VITE_STRIPE_SECRET;"),
  sample("Q9", "VITE_ токен", "src/shared/a.ts", "export const authHeader = (): string => `Bearer ${import.meta.env.VITE_AUTH_TOKEN}`;"),
  sample("Q9", "NEXT_PUBLIC_ ключ API", "src/shared/a.ts", "export const apiKey = (): string | undefined => process.env.NEXT_PUBLIC_API_KEY;"),
  sample("Q9", "REACT_APP_ пароль", "src/shared/a.ts", "export const dbPassword = (): string | undefined => process.env.REACT_APP_DB_PASSWORD;"),
  sample("Q9", "VITE_ ключ доступа", "src/shared/a.ts", "export const accessKey = (): string => import.meta.env.VITE_S3_ACCESS_KEY;"),
  sample("Q9", "VITE_ ключ API слитно", "src/shared/a.ts", "export const apiKey = (): string => import.meta.env.VITE_MAPS_APIKEY;"),
  sample("Q9", "деструктуризация env", "src/shared/a.ts", "export const authHeader = (): string => {\n  const { VITE_AUTH_TOKEN } = import.meta.env;\n  return `Bearer ${VITE_AUTH_TOKEN}`;\n};"),
  sample("Q9", "env ключом в скобках", "src/shared/a.ts", "export const payKey = (): string => import.meta.env[\"VITE_STRIPE_SECRET\"];"),
  sample("Q9", "ключ строкой sk_live", "src/shared/a.ts", "export const PAY_KEY = \"sk_live_51abc\";"),
  sample("Q9", "токен строкой ghp", "src/shared/a.ts", "export const repoToken = (): string => \"ghp_abcdef123456\";"),
  sample("Q9", "закрытый ключ строкой", "src/shared/a.ts", "export const SIGN_KEY = `-----BEGIN RSA PRIVATE KEY-----\nabc\n-----END RSA PRIVATE KEY-----`;"),
  sample("Q9", "пароль строкой в константе с именем секрета", "src/shared/a.ts", "export const ADMIN_PASSWORD = \"hunter2-staging\";"),
  sample("Q9", "секрет в переменной без признака", "src/shared/a.ts", "export const apiBase = (): string => import.meta.env.VITE_BACKEND;", "форма 1 Q9 в BAR_FORMS: переменная без признака секрета в имени"),
];
