// Samples of step перебор.2.5 - sections K, L, M, N. Path A by default;
// sampleB marks path B (pathb.mjs on a stand copy). A fifth argument is the
// reason a form stays outside its holder, as in BAR_FORMS, or why it is no
// violation.
export const sample = (criterion, form, file, code, outside) => ({ criterion, form, file, code, outside });
export const sampleB = (criterion, form, file, code, outside) => ({ criterion, form, file, code, outside, path: "Б" });

const hook = (body) => `import { useEffect, useState } from "react";\n\n${body}`;

export const SAMPLES = [
  // K3: ответ сервера уходит в домен без преобразования
  sample("K3", "fetch, стрелка, ответ как есть", "src/shared/a.ts", "export const loadVolume = async (id: string): Promise<unknown> => (await fetch(`/api/volumes/${id}`)).json();"),
  sample("K3", "fetch, function, приведение к форме сервера", "src/shared/a.ts", "type VolumeDto = { readonly vol_title: string };\n\nexport async function loadVolume(id: string): Promise<VolumeDto> {\n  const response = await fetch(\"/api/volumes/\" + id);\n  return (await response.json()) as VolumeDto;\n}"),
  sample("K3", "fetch в методе класса", "src/shared/a.ts", "export class VolumeSource {\n  async one(id: string): Promise<unknown> {\n    const response = await fetch(`/api/volumes/${id}`);\n    return response.json();\n  }\n}"),
  sample("K3", "fetch в методе объекта", "src/shared/a.ts", "export const volumeSource = {\n  async one(id: string): Promise<unknown> {\n    const response = await fetch(`/api/volumes/${id}`);\n    return response.json();\n  },\n};"),
  sample("K3", "fetch в теле хука", "src/app/a.tsx", hook("export const useVolume = (id: string) => {\n  const [volume, setVolume] = useState<unknown>(null);\n  useEffect(() => {\n    fetch(`/api/volumes/${id}`).then((response) => response.json()).then(setVolume);\n  }, [id]);\n  return volume;\n};")),
  sample("K3", "fetch в обработчике разметки", "src/app/a.tsx", "export const Ping = () => <button type=\"button\" onClick={() => void fetch(\"/api/ping\", { method: \"POST\" })}>ping</button>;"),
  sample("K3", "window.fetch", "src/shared/a.ts", "export const loadVolume = async (id: string): Promise<unknown> => (await window.fetch(`/api/volumes/${id}`)).json();"),
  sample("K3", "globalThis.fetch", "src/shared/a.ts", "export const loadVolume = async (id: string): Promise<unknown> => (await globalThis.fetch(`/api/volumes/${id}`)).json();"),
  sample("K3", "axios.get", "src/shared/a.ts", "import axios from \"axios\";\n\nexport const loadVolume = async (id: string): Promise<unknown> => (await axios.get(`/api/volumes/${id}`)).data;"),
  sample("K3", "axios.get с параметром типа", "src/shared/a.ts", "import axios from \"axios\";\n\ntype VolumeDto = { readonly vol_title: string };\n\nexport const loadVolume = async (id: string): Promise<VolumeDto> => (await axios.get<VolumeDto>(`/api/volumes/${id}`)).data;"),
  sample("K3", "axios вызовом", "src/shared/a.ts", "import axios from \"axios\";\n\nexport const loadVolume = async (id: string): Promise<unknown> => (await axios({ url: `/api/volumes/${id}` })).data;"),
  sample("K3", "ky.get с параметром типа", "src/shared/a.ts", "import ky from \"ky\";\n\ntype VolumeDto = { readonly vol_title: string };\n\nexport const loadVolume = (id: string): Promise<VolumeDto> => ky.get<VolumeDto>(`/api/volumes/${id}`).json();"),
  sample("K3", "XMLHttpRequest", "src/shared/a.ts", "export const openVolume = (id: string): XMLHttpRequest => {\n  const request = new XMLHttpRequest();\n  request.open(\"GET\", `/api/volumes/${id}`);\n  return request;\n};"),
  sample("K3", "WebSocket", "src/shared/a.ts", "export const volumeFeed = (onVolume: (raw: string) => void): WebSocket => {\n  const socket = new WebSocket(\"wss://example.test/volumes\");\n  socket.onmessage = (event) => onVolume(String(event.data));\n  return socket;\n};"),
  sample("K3", "EventSource", "src/shared/a.ts", "export const volumeFeed = (onVolume: (raw: string) => void): EventSource => {\n  const source = new EventSource(\"/api/volumes/stream\");\n  source.onmessage = (event) => onVolume(event.data);\n  return source;\n};"),
  sample("K3", "createApi", "src/shared/a.ts", "import { createApi, fetchBaseQuery } from \"@reduxjs/toolkit/query/react\";\n\nexport const volumeApi = createApi({ baseQuery: fetchBaseQuery({ baseUrl: \"/api\" }), endpoints: () => ({}) });"),
  sample("K3", "клиент, пришедший входом", "src/shared/a.ts", "export const loadVolume = (http: { readonly get: (url: string) => Promise<unknown> }, id: string): Promise<unknown> => http.get(`/api/volumes/${id}`);", "форма 1 K3 в BAR_FORMS: клиент, которого нет в образце"),
  sample("K3", "схема сервера общим типом в домене", "src/shared/a.ts", "import type { VolumeDto } from \"../api/types\";\n\nexport const headingOfVolume = (volume: VolumeDto): string => volume.vol_title;", "форма 2 K3 в BAR_FORMS: импорт типа ответа в домен признак не видит"),

  // K5: форма записи в хранилище переживает обновление кода
  sample("K5", "localStorage.getItem и разбор", "src/shared/a.ts", "export const readShelfPrefs = (): unknown => JSON.parse(localStorage.getItem(\"shelf-prefs\") ?? \"{}\");"),
  sample("K5", "sessionStorage.setItem в function", "src/shared/a.ts", "export function keepShelfPrefs(prefs: { readonly sort: string }): void {\n  sessionStorage.setItem(\"shelf-prefs\", JSON.stringify(prefs));\n}"),
  sample("K5", "window.localStorage", "src/shared/a.ts", "export const keepShelfPrefs = (prefs: { readonly sort: string }): void => window.localStorage.setItem(\"shelf-prefs\", JSON.stringify(prefs));"),
  sample("K5", "globalThis.sessionStorage", "src/shared/a.ts", "export const keepShelfPrefs = (prefs: { readonly sort: string }): void => globalThis.sessionStorage.setItem(\"shelf-prefs\", JSON.stringify(prefs));"),
  sample("K5", "localStorage скобками", "src/shared/a.ts", "export const readShelfSort = (): string | undefined => localStorage[\"shelf-sort\"];"),
  sample("K5", "хранилище в методе класса", "src/shared/a.ts", "export class ShelfPrefs {\n  keep(sort: string): void {\n    localStorage.setItem(\"shelf-sort\", sort);\n  }\n}"),
  sample("K5", "хранилище в эффекте хука", "src/app/a.tsx", hook("export const useShelfSort = () => {\n  const [sort, setSort] = useState(\"title\");\n  useEffect(() => {\n    localStorage.setItem(\"shelf-sort\", sort);\n  }, [sort]);\n  return [sort, setSort] as const;\n};")),
  sample("K5", "indexedDB.open", "src/shared/a.ts", "export const openShelfBase = (): IDBOpenDBRequest => indexedDB.open(\"shelf\", 2);"),
  sample("K5", "document.cookie", "src/shared/a.ts", "export const keepShelfSort = (sort: string): void => {\n  document.cookie = `shelf-sort=${sort}`;\n};"),
  sample("K5", "caches.open", "src/shared/a.ts", "export const keepShelfPage = async (url: string): Promise<void> => {\n  const cache = await caches.open(\"shelf-v1\");\n  await cache.add(url);\n};"),
  sample("K5", "persist со стрелкой", "src/shared/a.ts", "import { create } from \"zustand\";\nimport { persist } from \"zustand/middleware\";\n\nexport const useShelfStore = create(persist((set) => ({ sort: \"title\", choose: (sort: string) => set({ sort }) }), { name: \"shelf\" }));"),
  sample("K5", "persist поверх другой обёртки", "src/shared/a.ts", "import { create } from \"zustand\";\nimport { persist } from \"zustand/middleware\";\nimport { immer } from \"zustand/middleware/immer\";\n\nexport const useShelfStore = create(persist(immer((set) => ({ sort: \"title\", choose: (sort: string) => set({ sort }) })), { name: \"shelf\" }));"),
  sample("K5", "persist с параметром типа", "src/shared/a.ts", "import { create } from \"zustand\";\nimport { persist } from \"zustand/middleware\";\n\ntype Shelf = { readonly sort: string };\n\nexport const useShelfStore = create<Shelf>()(persist<Shelf>(() => ({ sort: \"title\" }), { name: \"shelf\" }));"),
  sample("K5", "persistReducer", "src/shared/a.ts", "import { persistReducer } from \"redux-persist\";\nimport storage from \"redux-persist/lib/storage\";\n\nconst shelfReducer = (state: { readonly sort: string } = { sort: \"title\" }) => state;\nexport const keptShelf = persistReducer({ key: \"shelf\", storage }, shelfReducer);"),
  sample("K5", "localforage", "src/shared/a.ts", "import localforage from \"localforage\";\n\nexport const keepShelfSort = (sort: string): Promise<string> => localforage.setItem(\"shelf-sort\", sort);", "форма 1 K5 в BAR_FORMS: хранилище через библиотеку-обёртку"),

  // L1: два события сразу — ответ назван
  sample("L1", "await и сеттер в хуке", "src/app/a.tsx", hook("export const useShelfSave = (save: (title: string) => Promise<string>) => {\n  const [saved, setSaved] = useState(\"\");\n  return async (title: string) => {\n    setSaved(await save(title));\n  };\n};")),
  sample("L1", ".then и сеттер", "src/app/a.tsx", hook("export const useShelfSave = (save: (title: string) => Promise<string>) => {\n  const [saved, setSaved] = useState(\"\");\n  return (title: string) => save(title).then(setSaved);\n};")),
  sample("L1", ".catch и сеттер", "src/app/a.tsx", hook("export const useShelfSave = (save: (title: string) => Promise<void>) => {\n  const [failed, setFailed] = useState(false);\n  return (title: string) => save(title).catch(() => setFailed(true));\n};")),
  sample("L1", ".finally и сеттер", "src/app/a.tsx", hook("export const useShelfSave = (save: (title: string) => Promise<void>) => {\n  const [busy, setBusy] = useState(false);\n  return (title: string) => {\n    setBusy(true);\n    return save(title).finally(() => setBusy(false));\n  };\n};")),
  sample("L1", "await и this.setState", "src/app/a.tsx", "import { Component } from \"react\";\n\nexport class ShelfSaver extends Component<{ readonly save: () => Promise<string> }, { readonly saved: string }> {\n  state = { saved: \"\" };\n  async run(): Promise<void> {\n    this.setState({ saved: await this.props.save() });\n  }\n}"),
  sample("L1", "await и поле класса", "src/shared/a.ts", "export class ShelfSaver {\n  saved = \"\";\n  constructor(private readonly save: () => Promise<string>) {}\n  async run(): Promise<void> {\n    this.saved = await this.save();\n  }\n}"),
  sample("L1", "await и ссылка", "src/app/a.tsx", "import { useRef } from \"react\";\n\nexport const useShelfSave = (save: () => Promise<string>) => {\n  const saved = useRef(\"\");\n  return async () => {\n    saved.current = await save();\n  };\n};"),
  sample("L1", "команда ждёт работу входа", "src/shared/a.ts", "export const saveShelf = async (save: () => Promise<void>): Promise<void> => {\n  await save();\n};"),
  sample("L1", "команда поля входа через void", "src/app/a.tsx", "export const SaveShelf = ({ onSave }: { readonly onSave: () => Promise<void> }) => (\n  <button type=\"button\" onClick={() => void onSave()}>save</button>\n);"),
  sample("L1", "двойной клик без асинхронности", "src/app/a.tsx", "export const Counter = ({ onStep }: { readonly onStep: () => void }) => <button type=\"button\" onClick={onStep}>step</button>;", "форма 1 L1 в BAR_FORMS: два события без асинхронности"),

  // L2: отмена определена и реализована
  sample("L2", "fetch в эффекте с сеттером", "src/app/a.tsx", hook("export const useVolumeTitle = (id: string) => {\n  const [title, setTitle] = useState(\"\");\n  useEffect(() => {\n    fetch(`/api/volumes/${id}`).then((response) => response.text()).then(setTitle);\n  }, [id]);\n  return title;\n};")),
  sample("L2", "async внутри эффекта", "src/app/a.tsx", hook("export const useVolumeTitle = (load: (id: string) => Promise<string>, id: string) => {\n  const [title, setTitle] = useState(\"\");\n  useEffect(() => {\n    const run = async () => setTitle(await load(id));\n    void run();\n  }, [load, id]);\n  return title;\n};")),
  sample("L2", "await в методе класса", "src/shared/a.ts", "export class VolumeTitle {\n  title = \"\";\n  async load(read: () => Promise<string>): Promise<void> {\n    this.title = await read();\n  }\n}"),
  sample("L2", "кадровый цикл без отмены", "src/shared/a.ts", "export const spin = (draw: (at: number) => void): void => {\n  const step = (at: number) => {\n    draw(at);\n    requestAnimationFrame(step);\n  };\n  requestAnimationFrame(step);\n};", "форма 1 L2 в BAR_FORMS: долгая операция не на промисе — кадровый цикл"),

  // L4: таймаут и повтор — политика
  sample("L4", "fetch без таймаута", "src/shared/a.ts", "export const loadVolumeText = async (id: string): Promise<string> => (await fetch(`/api/volumes/${id}`)).text();"),
  sample("L4", "axios.post", "src/shared/a.ts", "import axios from \"axios\";\n\nexport const saveVolume = async (title: string): Promise<void> => {\n  await axios.post(\"/api/volumes\", { title });\n};"),
  sample("L4", "sendBeacon", "src/shared/a.ts", "export const reportShelfOpen = (): boolean => navigator.sendBeacon(\"/api/shelf/open\");"),
  sample("L4", "WebSocket в эффекте", "src/app/a.tsx", hook("export const useShelfFeed = () => {\n  const [last, setLast] = useState(\"\");\n  useEffect(() => {\n    const socket = new WebSocket(\"wss://example.test/shelf\");\n    socket.onmessage = (event) => setLast(String(event.data));\n    return () => socket.close();\n  }, []);\n  return last;\n};")),
  sample("L4", "ожидание воркера без таймаута", "src/shared/a.ts", "export const askWorker = (worker: Worker, question: string): Promise<string> =>\n  new Promise((resolve) => {\n    worker.onmessage = (event) => resolve(String(event.data));\n    worker.postMessage(question);\n  });", "форма 2 L4 в BAR_FORMS: ожидание не сети"),

  // L6: согласование общего изменяемого
  sample("L6", "let модуля по обе стороны ожидания", "src/shared/a.ts", "let queuedSends: string[] = [];\n\nexport const upload = async (name: string, send: (name: string) => Promise<void>): Promise<void> => {\n  queuedSends = [...queuedSends, name];\n  await send(name);\n  queuedSends = queuedSends.filter((one) => one !== name);\n};"),
  sample("L6", "push в массив модуля после ожидания", "src/shared/a.ts", "const doneUploads: string[] = [];\n\nexport async function upload(name: string, send: (name: string) => Promise<void>): Promise<void> {\n  await send(name);\n  doneUploads.push(name);\n}"),
  sample("L6", "Map модуля через .then", "src/shared/a.ts", "const uploads = new Map<string, string>();\n\nexport const upload = (name: string, send: (name: string) => Promise<string>): Promise<void> =>\n  send(name).then((id) => {\n    uploads.set(name, id);\n  });"),
  sample("L6", "поле объекта модуля после ожидания", "src/shared/a.ts", "const uploadState = { last: \"\" };\n\nexport const upload = async (name: string, send: (name: string) => Promise<void>): Promise<void> => {\n  await send(name);\n  uploadState.last = name;\n};"),
  sample("L6", "хранилище браузера после ожидания", "src/shared/a.ts", "export const upload = async (name: string, send: (name: string) => Promise<void>): Promise<void> => {\n  await send(name);\n  localStorage.setItem(\"last-upload\", name);\n};"),
  sample("L6", "метод объекта, взятого импортом", "src/shared/a.ts", "import { uploadStore } from \"./store\";\n\nexport const upload = async (name: string, send: (name: string) => Promise<string>): Promise<void> => {\n  uploadStore.set(await send(name));\n};", "форма 1 L6 в BAR_FORMS: запись методом объекта, взятого импортом"),

  // M2: нет предположений о числе проходов
  sample("M2", "эффект с пустыми зависимостями, стрелка", "src/app/a.tsx", hook("export const useShelfBoot = (start: () => void) => {\n  const [booted] = useState(true);\n  useEffect(() => {\n    start();\n  }, []);\n  return booted;\n};")),
  sample("M2", "useLayoutEffect с пустыми зависимостями", "src/app/a.tsx", "import { useLayoutEffect } from \"react\";\n\nexport const useShelfBoot = (start: () => void) => {\n  useLayoutEffect(() => {\n    start();\n  }, []);\n};"),
  sample("M2", "React.useEffect, function", "src/app/a.tsx", "import React from \"react\";\n\nexport const useShelfBoot = (start: () => void) => {\n  React.useEffect(function bootOnce() {\n    start();\n  }, []);\n};"),
  sample("M2", "пустые зависимости переносом строки", "src/app/a.tsx", "import { useEffect } from \"react\";\n\nexport const useShelfBoot = (start: () => void) => {\n  useEffect(\n    () => {\n      start();\n    },\n    [\n    ],\n  );\n};"),
  sample("M2", "ссылка-флаг первого прохода", "src/app/a.tsx", "import { useEffect, useRef } from \"react\";\n\nexport const useShelfBoot = (start: () => void, page: number) => {\n  const first = useRef(true);\n  useEffect(() => {\n    if (!first.current) return;\n    first.current = false;\n    start();\n  }, [start, page]);\n};"),
  sample("M2", "ссылка-флаг с параметром типа", "src/app/a.tsx", "import { useEffect, useRef } from \"react\";\n\nexport const useShelfBoot = (start: () => void, page: number) => {\n  const started = useRef<boolean>(false);\n  useEffect(() => {\n    if (started.current) return;\n    started.current = true;\n    start();\n  }, [start, page]);\n};"),
  sample("M2", "ссылка — прошлое значение", "src/app/a.tsx", "import { useEffect, useRef } from \"react\";\n\nexport const useShelfReport = (report: (page: number) => void, page: number) => {\n  const last = useRef(0);\n  useEffect(() => {\n    if (last.current === page) return;\n    last.current = page;\n    report(page);\n  }, [report, page]);\n};"),
  sampleB("M2", "флаг модуля делает второй вызов пустым", "src/shared/a.ts", "let shelfStarted = false;\n\nexport const startShelf = (start: () => void): void => {\n  if (shelfStarted) return;\n  shelfStarted = true;\n  start();\n};"),
  sample("M2", "счётчик отрисовок", "src/app/a.tsx", "import { useRef } from \"react\";\n\nexport const Shelf = () => {\n  const renders = useRef(0);\n  renders.current += 1;\n  return <p>{renders.current === 1 ? \"first\" : \"again\"}</p>;\n};", "форма 1 M2 в BAR_FORMS: предположение о числе проходов вне эффекта"),

  // M4: идентичность элементов списка устойчива
  sample("M4", "map в фигурных скобках разметки", "src/app/a.tsx", "export const Shelf = ({ titles }: { readonly titles: readonly string[] }) => <ul>{titles.map((title) => <li key={title}>{title}</li>)}</ul>;"),
  sample("M4", "map через ?.", "src/app/a.tsx", "export const Shelf = ({ titles }: { readonly titles?: readonly string[] }) => <ul>{titles?.map((title) => <li key={title}>{title}</li>)}</ul>;"),
  sample("M4", "map поля входа", "src/app/a.tsx", "export const Shelf = (props: { readonly titles: readonly string[] }) => <ul>{props.titles.map((title) => <li key={title}>{title}</li>)}</ul>;"),
  sample("M4", "map со скобками разметки в константе", "src/app/a.tsx", "export const Shelf = ({ titles }: { readonly titles: readonly string[] }) => {\n  const rows = titles.map((title) => (\n    <li key={title}>{title}</li>\n  ));\n  return <ul>{rows}</ul>;\n};"),
  sample("M4", "map после filter в разметке", "src/app/a.tsx", "export const Shelf = ({ titles }: { readonly titles: readonly string[] }) => <ul>{titles.filter((title) => title !== \"\").map((title) => <li key={title}>{title}</li>)}</ul>;"),
  sample("M4", "map по записям объекта", "src/app/a.tsx", "export const Shelf = ({ counts }: { readonly counts: Readonly<Record<string, number>> }) => <ul>{Object.entries(counts).map(([title, count]) => <li key={title}>{count}</li>)}</ul>;"),
  sample("M4", "map с телом в фигурных скобках", "src/app/a.tsx", "export const Shelf = ({ titles }: { readonly titles: readonly string[] }) => {\n  const rows = titles.map((title) => {\n    return <li key={title}>{title}</li>;\n  });\n  return <ul>{rows}</ul>;\n};"),
  sample("M4", "map с function", "src/app/a.tsx", "export const Shelf = ({ titles }: { readonly titles: readonly string[] }) => {\n  const rows = titles.map(function rowOf(title) {\n    return <li key={title}>{title}</li>;\n  });\n  return <ul>{rows}</ul>;\n};"),
  sample("M4", "Array.from с отображением", "src/app/a.tsx", "export const Shelf = ({ titles }: { readonly titles: ReadonlySet<string> }) => <ul>{Array.from(titles, (title) => <li key={title}>{title}</li>)}</ul>;"),
  sample("M4", "push разметки в цикле", "src/app/a.tsx", "export const Shelf = ({ titles }: { readonly titles: readonly string[] }) => {\n  const rows = [];\n  for (const title of titles) rows.push(<li key={title}>{title}</li>);\n  return <ul>{rows}</ul>;\n};"),
  sample("M4", "ключ по позиции", "src/app/a.tsx", "export const Shelf = ({ titles }: { readonly titles: readonly string[] }) => <ul>{titles.map((title, index) => <li key={index}>{title}</li>)}</ul>;"),
  sample("M4", "отображение функцией по имени", "src/app/a.tsx", "const rowOf = (title: string) => <li key={title}>{title}</li>;\n\nexport const Shelf = ({ titles }: { readonly titles: readonly string[] }) => <ul>{titles.map(rowOf)}</ul>;"),

  // M6: ручная мемоизация по необходимости
  sample("M6", "useMemo", "src/app/a.tsx", "import { useMemo } from \"react\";\n\nexport const useShelfTitle = (title: string) => useMemo(() => title.trim(), [title]);"),
  sample("M6", "useMemo с параметром типа", "src/app/a.tsx", "import { useMemo } from \"react\";\n\nexport const useShelfTitle = (title: string) => useMemo<string>(() => title.trim(), [title]);"),
  sample("M6", "useCallback", "src/app/a.tsx", "import { useCallback } from \"react\";\n\nexport const useShelfPick = (pick: (title: string) => void) => useCallback((title: string) => pick(title), [pick]);"),
  sample("M6", "useCallback с параметром типа", "src/app/a.tsx", "import { useCallback } from \"react\";\n\ntype Pick = (title: string) => void;\n\nexport const useShelfPick = (pick: Pick) => useCallback<Pick>((title) => pick(title), [pick]);"),
  sample("M6", "React.useMemo", "src/app/a.tsx", "import React from \"react\";\n\nexport const useShelfTitle = (title: string) => React.useMemo(() => title.trim(), [title]);"),
  sample("M6", "memo компонента", "src/app/a.tsx", "import { memo } from \"react\";\n\nexport const ShelfTitle = memo(({ title }: { readonly title: string }) => <h2>{title}</h2>);"),
  sample("M6", "React.memo", "src/app/a.tsx", "import React from \"react\";\n\nexport const ShelfTitle = React.memo(function ShelfTitle({ title }: { readonly title: string }) {\n  return <h2>{title}</h2>;\n});"),
  sample("M6", "memo с параметром типа", "src/app/a.tsx", "import { memo } from \"react\";\n\ntype Props = { readonly title: string };\n\nexport const ShelfTitle = memo<Props>(({ title }) => <h2>{title}</h2>);"),
  sample("M6", "computed", "src/shared/a.ts", "import { computed, signal } from \"@preact/signals-core\";\n\nconst shelfTitle = signal(\"\");\nexport const trimmedShelfTitle = computed(() => shelfTitle.value.trim());"),
  sample("M6", "memoize", "src/shared/a.ts", "import memoize from \"lodash/memoize\";\n\nexport const shelfSlug = memoize((title: string): string => title.toLowerCase());"),
  sample("M6", "memoizeOne", "src/shared/a.ts", "import memoizeOne from \"memoize-one\";\n\nexport const shelfSlug = memoizeOne((title: string): string => title.toLowerCase());"),
  sample("M6", "своя обёртка запоминания", "src/shared/a.ts", "import { remembered } from \"./remembered\";\n\nexport const shelfSlug = remembered((title: string): string => title.toLowerCase());", "форма 1 M6 в BAR_FORMS: механическое запоминание через свою обёртку"),

  // N1, N2, N4, N5: жизненный цикл, прерывание, один владелец, фон
  ...["N1", "N2", "N4", "N5"].flatMap((id) => [
    sample(id, "requestAnimationFrame в стрелке", "src/shared/a.ts", "export const slideShelf = (move: (at: number) => void): number => requestAnimationFrame((at) => move(at));"),
    sample(id, "window.requestAnimationFrame в методе класса", "src/shared/a.ts", "export class ShelfSlide {\n  frame = 0;\n  start(move: (at: number) => void): void {\n    this.frame = window.requestAnimationFrame((at) => move(at));\n  }\n}"),
    sample(id, "element.animate", "src/shared/a.ts", "export const slideShelf = (shelf: HTMLElement): Animation => shelf.animate([{ transform: \"translateX(0)\" }, { transform: \"translateX(100px)\" }], 200);"),
    sample(id, "motion.div в разметке", "src/app/a.tsx", "import { motion } from \"framer-motion\";\n\nexport const Shelf = () => <motion.div animate={{ x: 100 }}>shelf</motion.div>;"),
    sample(id, "animate функцией библиотеки", "src/shared/a.ts", "import { animate } from \"motion\";\n\nexport const slideShelf = (shelf: HTMLElement) => animate(shelf, { x: 100 });"),
    sample(id, "gsap.to", "src/shared/a.ts", "import gsap from \"gsap\";\n\nexport const slideShelf = (shelf: HTMLElement) => gsap.to(shelf, { x: 100 });"),
    sample(id, "useSpring", "src/app/a.tsx", "import { animated, useSpring } from \"@react-spring/web\";\n\nexport const Shelf = () => {\n  const style = useSpring({ x: 100 });\n  return <animated.div style={style}>shelf</animated.div>;\n};"),
    sample(id, "setTimeout рядом со сменой класса", "src/shared/a.ts", "export const foldShelf = (shelf: HTMLElement, done: () => void): void => {\n  shelf.classList.add(\"is-folding\");\n  setTimeout(done, 300);\n};"),
    sample(id, "setTimeout рядом со сменой стиля", "src/shared/a.ts", "export const foldShelf = (shelf: HTMLElement, done: () => void): void => {\n  shelf.style.height = \"0\";\n  setTimeout(done, 300);\n};"),
    sample(id, "transition в листе стилей", "src/app/a.css", ".shelf {\n  transition: transform 200ms ease-out;\n}"),
    sample(id, "transition-property в листе стилей", "src/app/a.css", ".shelf {\n  transition-property: transform;\n  transition-duration: 200ms;\n}"),
    sample(id, "animation в листе стилей", "src/app/a.css", ".shelf {\n  animation: shelf-slide 200ms ease-out;\n}\n\n@keyframes shelf-slide {\n  from {\n    opacity: 0;\n  }\n}"),
    sample(id, "setInterval со сдвигом", "src/shared/a.ts", "export const slideShelf = (shelf: HTMLElement): number => {\n  let left = 0;\n  return window.setInterval(() => {\n    left += 4;\n    shelf.style.left = `${left}px`;\n  }, 16);\n};", "форма 1 N1, N2, N4, N5 в BAR_FORMS: движение средствами, которых нет в образце"),
  ]),

  // N3: кадровый цикл не зависит от прохода рендера
  sample("N3", "requestAnimationFrame в стрелке", "src/shared/a.ts", "export const loopShelf = (draw: (at: number) => void): void => {\n  const tick = (at: number) => {\n    draw(at);\n    requestAnimationFrame(tick);\n  };\n  requestAnimationFrame(tick);\n};"),
  sample("N3", "requestAnimationFrame в эффекте хука", "src/app/a.tsx", hook("export const useShelfClock = () => {\n  const [at, setAt] = useState(0);\n  useEffect(() => {\n    const frame = requestAnimationFrame(setAt);\n    return () => cancelAnimationFrame(frame);\n  }, [at]);\n  return at;\n};")),
  sample("N3", "globalThis.requestAnimationFrame в методе класса", "src/shared/a.ts", "export class ShelfLoop {\n  frame = 0;\n  start(draw: (at: number) => void): void {\n    this.frame = globalThis.requestAnimationFrame((at) => draw(at));\n  }\n}"),
  sample("N3", "кадровый цикл таймером", "src/shared/a.ts", "export const loopShelf = (draw: () => void): number => window.setInterval(draw, 16);", "форма 1 N3 в BAR_FORMS: кадровый цикл не на requestAnimationFrame"),

  // K6, N6: путь Б — строки из области
  sampleB("K6", "localStorage.setItem без снятия", "src/shared/a.ts", "export const keepShelfSort = (sort: string): void => localStorage.setItem(\"shelf-sort-order\", sort);"),
  sampleB("K6", "sessionStorage.setItem без снятия", "src/shared/a.ts", "export function keepShelfDraft(draft: string): void {\n  sessionStorage.setItem(\"shelf-draft-text\", draft);\n}"),
  sampleB("N6", "движение без приглушения", "src/shared/a.ts", "export const slideShelf = (shelf: HTMLElement): Animation => shelf.animate([{ opacity: 0 }, { opacity: 1 }], 200);", "форма 1 N6 в BAR_FORMS: у стенда приглушение объявлено у одного движения, в Pulse, а признак ищет его где угодно в проекте"),
];
