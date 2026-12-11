import type { Locale, ViewMode } from "./config";

export type InquiryKey = "payroll" | "hardware" | "tax";

export interface LawItem {
  title: string;
  body: string;
}

export interface InvariantItem {
  value: string;
  label: string;
}

export interface InquiryItem {
  key: InquiryKey;
  code: string;
  question: string;
}

export interface StarStepItem {
  step: string;
  title: string;
  body: string;
  spec?: string;
  tex?: string;
}

export interface GroundingBarrierItem {
  step: string;
  title: string;
  body: string;
}

export interface OperationalGuaranteeItem {
  title: string;
  tag: string;
  body: string;
}

export interface ControlPlaneModuleCopy {
  id: "analytics" | "escalations" | "prompts" | "audit";
  title: string;
  body: string;
  alt: string;
}

export interface TeamMemberCopy {
  name: string;
  role: string;
}

export interface Translations {
  metaDescription: string;
  header: {
    sectionAriaLabel: string;
    tabs: Record<ViewMode, string>;
    controlPlane: string;
    languageAriaLabel: string;
  };
  footer: {
    controlPlane: string;
    systemStatus: string;
  };
  team: {
    eyebrow: string;
    members: TeamMemberCopy[];
  };
  overview: {
    heroTitle: string;
    heroBody: string;
    watchWalkthrough: string;
    inspectArchitecture: string;
    playWalkthroughAria: string;
    threeLawsHeading: string;
    laws: LawItem[];
    turbulentImageAlt: string;
    turbulentHeading: string;
    turbulentBodyPrimary: string;
    turbulentBodySecondary: string;
    thresholdHeading: string;
    thresholdBody: string;
  };
  architecture: {
    heading: string;
    invariants: InvariantItem[];
    boundaryHeading: string;
    boundaryBody: string;
    roleLabel: string;
    stateLabel: string;
    responseLabel: string;
    yesSendToExpert: string;
    noCancel: string;
    relationalVectorBoundary: string;
    effectiveConfidenceLabel: string;
    msUnit: string;
    latencyAcl: string;
    latencyRetrieve: string;
    latencySynthesis: string;
    latencyDispatch: string;
    inquiries: InquiryItem[];
    safeNoAnswerCopy: string;
    tracePayrollAnswer: string;
    tracePayrollCitation: string;
    traceHardwareAnswer: string;
    traceHardwareCitation: string;
    formatDocCount: (n: number) => string;
    formatPassageCount: (n: number) => string;
    starHeading: string;
    starBody: string;
    starSteps: StarStepItem[];
    groundingHeading: string;
    groundingBarriers: GroundingBarrierItem[];
    groundingContract: string;
    groundingDeterministic: string;
    telemetryHeading: string;
    telemetryLeftTitle: string;
    telemetryLeftBody1: string;
    telemetryLeftBody2: string;
    telemetryRightTitle: string;
    telemetryRightBody1: string;
    telemetryRightBody2: string;
    operationalHeading: string;
    operationalGuarantees: OperationalGuaranteeItem[];
    controlPlaneHeading: string;
    openLiveControlPlane: string;
    selectScreenBelow: string;
    controlPlaneScreensAria: string;
    controlPlaneModules: ControlPlaneModuleCopy[];
  };
  escalation: {
    ariaLabel: string;
    selectStateAria: (state: string) => string;
    noOutgoingTransitions: string;
    fromPrefix: string;
    selectStateHint: string;
  };
}

function pluralUk(n: number, one: string, few: string, many: string): string {
  const abs = Math.abs(n) % 100;
  const last = abs % 10;
  if (abs >= 11 && abs <= 19) return many;
  if (last === 1) return one;
  if (last >= 2 && last <= 4) return few;
  return many;
}

const STAR_TEX_02 = String.raw`\vec{v}_{\text{leaf}} = \operatorname{norm}\!\Big(\operatorname{norm}(\vec{v}_{\text{CLS}}) + \operatorname{norm}\!\big(\operatorname{mean}(H_{\text{macro}}[s:e])\big)\Big)`;
const STAR_TEX_03 = String.raw`A = M M^{\top}, \quad w = \operatorname{softmax}\!\left(\frac{\operatorname{mean}_j(A_{ij})}{\textcolor{#c95b3c}{0.1}}\right), \quad \vec{v}_{\text{parent}} = \operatorname{norm}(w^{\top} M)`;
const STAR_TEX_04 = String.raw`\begin{aligned} &\left(\frac{n_{\text{active}}}{n_{\text{children}}} > \textcolor{#c95b3c}{0.5} \;\land\; s_{\text{best}} - s_{\text{parent}} \le \textcolor{#c95b3c}{0.06}\right) \\ \lor\; &\left(s_{\text{parent}} > s_{\text{best}} \;\land\; s_{\text{global}} - s_{\text{parent}} \le \textcolor{#c95b3c}{0.06}\right) \end{aligned}`;

export const TRANSLATIONS: Record<Locale, Translations> = {
  uk: {
    metaDescription:
      "Детермінований контроль доступу, істина з прив'язкою до джерела та відкалібрована тиша для інституційних знань.",
    header: {
      sectionAriaLabel: "Розділ",
      tabs: {
        overview: "Огляд",
        architecture: "Архітектура",
      },
      controlPlane: "Панель керування",
      languageAriaLabel: "Мова інтерфейсу",
    },
    footer: {
      controlPlane: "Панель керування",
      systemStatus: "Статус системи",
    },
    team: {
      eyebrow: "Розроблено командою",
      members: [
        { name: "Олег Пона", role: "Team Lead і ядро резолюції" },
        { name: "Віталій Пелешко", role: "Інджестія корпусу та робочий інтерфейс" },
        { name: "Дмитро Пацула", role: "Ядро резолюції та діагностика трас" },
        { name: "Максим Гречаний", role: "Подієвий пайплайн і синхронізація" },
        { name: "Василь Хрустюк", role: "Панель керування та схеми даних" },
        { name: "Андрій Безпалько", role: "Семантичний пошук і векторне індексування" },
        { name: "Тарас Іванюк", role: "Контроль доступу та групова фільтрація" },
        { name: "Захарій Абрамчук", role: "Інфраструктура та сервісні контракти" },
      ],
    },
    overview: {
      heroTitle: "Впевнена здогадка гірша за тишу.",
      heroBody:
        "Контроль доступу — це не ввічливе побажання, дописане в промпт. Чесність — не риса характеру, яку підкручують температурою. SoVa відповідає на запитання співробітників у робочому чаті виключно на основі авторизованих внутрішніх документів — забезпечуючи права доступу ще до пробудження моделі, відмовляючись гадати за межами впевненості та прив'язуючи кожне твердження до першоджерела.",
      watchWalkthrough: "Дивитись огляд",
      inspectArchitecture: "Дослідити архітектуру",
      playWalkthroughAria: "Відтворити відеоогляд SoVa",
      threeLawsHeading: "Три закони. Жодної імпровізації.",
      laws: [
        {
          title: "Доступ передує інтелекту",
          body: "Межі доступу застосовуються на периметрі сховища ще до того, як модель побачить хоч один токен. Неавторизовані записи просто не існують у просторі пошуку.",
        },
        {
          title: "Невизначеність вимагає тиші",
          body: "Коли доказова база падає нижче детермінованого порогу впевненості, синтез зупиняється. SoVa повертає уніфіковану відмову без розкриття даних і формує чернетку підтвердження для передачі експерту.",
        },
        {
          title: "Кожне твердження має джерело",
          body: "Жодних підвішених узагальнень. Кожна теза жорстко прив'язана до точного фрагмента документа й залишається доступною для безперервного аудиту з панелі керування оператора.",
        },
      ],
      turbulentImageAlt:
        "Монохромне аеродинамічне векторне поле навколо несферичної поверхні",
      turbulentHeading: "Створено для турбулентної реальності.",
      turbulentBodyPrimary:
        "Індустрія уявила сферичне підприємство у вакуумі, загорнула мовні моделі у ввічливі інструкції й сподівалася, що ті поводитимуться чемно.",
      turbulentBodySecondary:
        "Реальні організації не живуть в ідеальних припущеннях. Права доступу дробляться між відділами, нові політики перекривають старі чернетки, а неавторизована відповідь — це інституційний витік. SoVa трактує управління знаннями як фізику меж, а не театр безпеки.",
      thresholdHeading:
        "Створено для тих, хто вважає це черговою обгорткою.",
      thresholdBody:
        "Зазирніть глибше за фасад. Дослідіть реляційну межу до інференсу, перемикайте рівні доступу наживо, подивіться, як детермінований поріг зупиняє синтез нижче 0.60, і перевірте панель керування оператора без жодних гасел.",
    },
    architecture: {
      heading: "Архітектура.",
      invariants: [
        { value: "0", label: "Неавторизованих токенів, переданих у модель" },
        { value: "1:1", label: "Прив'язка кожного твердження до цитати з джерела" },
        { value: "0.60", label: "Подвійний поріг впевненості після синтезу" },
        { value: "0 байт", label: "Тексту запитань або відповідей у телеметрії" },
      ],
      boundaryHeading: "Реляційна межа сховища до інференсу.",
      boundaryBody:
        "Стандартні HNSW-індекси фільтрують уже після вибору top-K і руйнують повноту пошуку (recall) за жорстких списків контролю доступу. Транзакційне ітеративне сканування графа з GIN-перетином груп і точним косинусним пересортуванням зберігає recall без витоку даних — і повністю пропускає виклик моделі, якщо доступна множина порожня.",
      roleLabel: "Роль",
      stateLabel: "СТАН:",
      responseLabel: "Відповідь",
      yesSendToExpert: "Так, передати експерту",
      noCancel: "Ні, скасувати",
      relationalVectorBoundary: "РЕЛЯЦІЙНА ВЕКТОРНА МЕЖА",
      effectiveConfidenceLabel: "ЕФЕКТИВНА ВПЕВНЕНІСТЬ VS ПОРІГ 0.60",
      msUnit: "мс",
      latencyAcl: "acl",
      latencyRetrieve: "пошук",
      latencySynthesis: "синтез",
      latencyDispatch: "маршрутизація",
      inquiries: [
        {
          key: "payroll",
          code: "INQ-01",
          question:
            "Яка зарплатна вилка рівня L3 на Q4 2026 та грудневий бонусний фонд?",
        },
        {
          key: "hardware",
          code: "INQ-02",
          question:
            "Який ліміт на обладнання для віддаленої роботи і як оформити компенсацію?",
        },
        {
          key: "tax",
          code: "INQ-03",
          question:
            "Чи покриває стипендія підрядника за Q4 транскордонний соціальний податок у Португалії?",
        },
      ],
      safeNoAnswerCopy:
        "Я не знайшла надійної відповіді у доступній базі знань. Надіслати ваше запитання фахівцю на розгляд? Запит ще не створено — натисніть «Так, передати експерту» нижче, щоб надіслати його.",
      tracePayrollAnswer:
        "Чиста базова ставка L3 на Q4 2026 становить $4,600–$5,800/міс, а дискреційний бонусний фонд на грудень 2026 — $84,500 [1].",
      tracePayrollCitation: "[1] Бюджет і ФОП Q4 2026 · Обмежений корпус",
      traceHardwareAnswer:
        "Працівники з відповідним правом отримують одноразову компенсацію $500 на ергономічні крісла, монітори та столи (ноутбуки й декор не входять). Подайте деталізовані чеки через стандартний реєстр витрат протягом 30 календарних днів [1].",
      traceHardwareCitation:
        "[1] Політика обладнання для віддаленої роботи · Загальний корпус",
      formatDocCount: (n) => `${n} ${pluralUk(n, "ДОК", "ДОКИ", "ДОКІВ")}`,
      formatPassageCount: (n) =>
        `${n} ${pluralUk(n, "ФРАГМЕНТ", "ФРАГМЕНТИ", "ФРАГМЕНТІВ")}`,
      starHeading: "Ієрархічний пошук без сліпоти пласких чанків.",
      starBody:
        "Плаский чанкінг розриває умови, таблиці й контекст розділів, тоді як згенеровані моделлю деревоподібні саммарі дорогі та непередбачувані.",
      starSteps: [
        {
          step: "01",
          title: "AST-парсинг зі збереженням структури",
          body: "Кінцевий автомат парсить заголовки, ізолюючи блоки коду, щоб коментарі з # не ламали структуру розділів. Дерево серіалізується у плаский CSR-масив із сирими буферами float32 для ізольованої векторизації через gRPC.",
          spec: "AST → CSR-масив · raw float32 · gRPC",
        },
        {
          step: "02",
          title: "Макро / мікро пізній чанкінг (Late Chunking)",
          body: "Двопрохідне вікно ембедить макророзділи по 7 500 токенів (перекриття 500) разом із мікролистками по 100 токенів без розрізання блоків коду. Кожен вектор листка об'єднує його автономний CLS-ембединг із макроконтекстуалізованим відрізком токенів.",
          tex: STAR_TEX_02,
        },
        {
          step: "03",
          title: "Пулінг центральності через Self-Attention",
          body: "Постпорядковий обхід DFS агрегує вектори заголовків, листків і підрозділів за допомогою самоподібності з температурним масштабуванням (τ = 0.1). Ембединги розділів формуються знизу вгору без жодного виклику моделі для саммаризації.",
          tex: STAR_TEX_03,
        },
        {
          step: "04",
          title: "Двотригерне автооб'єднання та читання без JOIN",
          body: "Топ-8 листків підіймаються до перевірених за ACL батьківських вузлів, коли кворум > 0.5 у межах Δ ≤ 0.06 від найкращого дочірнього вузла, або коли батьківський вузол випереджає найкращого нащадка в межах Δ ≤ 0.06 від глобального лідера. Текст листків зберігається один раз із попередньо впорядкованими батьківськими індексами — без рекурсивних JOIN.",
          tex: STAR_TEX_04,
        },
      ],
      groundingHeading: "Нульова толерантність до вигадок. Відкалібрована тиша.",
      groundingBarriers: [
        {
          step: "01",
          title: "До-LLM фільтрація та цілісний бюджет контексту",
          body: "Кандидатні вузли з оцінкою нижче 0.62 відсіюються до синтезу. Бюджет у 24 000 символів пропускає надто великі чанки замість того, щоб різати їх посеред речення; порожня множина після відсіву означає нуль викликів моделі.",
        },
        {
          step: "02",
          title: "Ізоляція від prompt-ін'єкцій",
          body: "Системна політика маркує знайдені фрагменти як UNTRUSTED REFERENCE DATA. Запитання та фрагменти пакуються в єдиний JSON-об'єкт із вимкненими інструментами та зафіксованою температурою 0.",
        },
        {
          step: "03",
          title: "Безкомпромісна перевірка цитат",
          body: "Пошкоджений JSON, порожній список цитат або хоча б один chunk_id, відсутній у мапі отриманого контексту, миттєво анулюють усю відповідь.",
        },
        {
          step: "04",
          title: "Консервативна подвійна впевненість",
          body: "Ефективна впевненість обмежується мінімумом між оцінкою моделі та найслабшим процитованим фрагментом. Будь-який результат нижче 0.60 блокує синтез.",
        },
      ],
      groundingContract: "КОНТРАКТ ЗАЗЕМЛЕННЯ",
      groundingDeterministic: "ДЕТЕРМІНОВАНИЙ",
      telemetryHeading: "Телеметрія без стеження. Ескалація без шуму.",
      telemetryLeftTitle: "Приватно-мінімальна телеметрія",
      telemetryLeftBody1:
        "Діагностика виконання зберігає виключно операційні метадані — query_id, channel, outcome, reason_code, confidence, latency_ms та prompt_version_id — із нулем тексту запитань і нулем тексту відповідей у постійних логах.",
      telemetryLeftBody2:
        "Текст запитання та цитати тимчасово існують в ефемерній таблиці чернеток щонайбільше 15 хвилин (автоматичне очищення кожні 60 с) і потрапляють у постійне сховище ескалацій лише після явного підтвердження користувача.",
      telemetryRightTitle: "Транзакційний автомат станів ескалації",
      telemetryRightBody1:
        "Перевірки власника запиту в робочому чаті та атомарне споживання чернеток унеможливлюють подвійні кліки й дублікати тікетів — завдяки транзакційній ідемпотентності за query_id та автоматичному відновленню чернетки при тимчасових помилках 503.",
      telemetryRightBody2:
        "Кожен тікет проходить через суворий скінченний автомат із незмінною історією переходів, що фіксує ідентифікатор оператора та часову мітку. CLOSED і CANCELLED — термінальні стани, які блокують подальше редагування відповіді.",
      operationalHeading:
        "Спроєктовано витримувати реальні права доступу та тихі регресії.",
      operationalGuarantees: [
        {
          title: "Ідемпотентна дельта-синхронізація",
          tag: "SHA-256 · Fail-Closed ACL · DLT",
          body: "Розгортає транзитивні вкладені групи каталогу та прямі доступи (allowed_groups ∪ {email}), закриваючи доступ (fail-closed), якщо не знайдено жодного валідного принципала. Дворівневе хеш-пропускання перевикористовує кешовані байти при зміні лише ACL і просуває delta-лінки тільки за нуля помилок, а блокування рядків (SELECT ... FOR UPDATE), ручні коміти й DLT-маршрутизація захищають від подій не по порядку.",
        },
        {
          title: "Контентно-адресований родовід промптів",
          tag: "UUIDv5 · Очищення секретів · CTE",
          body: "Кожен системний промпт і набір параметрів отримує детермінований UUIDv5-ідентифікатор, а рекурсивне очищення секретів блокує API-ключі чи облікові дані ще до запису в БД. Єдиний SQL CTE-запит агрегує частку відповідей, розподіл впевненості, p95-затримку й щоденні тренди глобально та в розрізі версій промпту.",
        },
        {
          title: "Детермінована оцінка та незалежний RBAC-оракул",
          tag: "60-кейсовий Golden Set · 16 персон",
          body: "Офлайн-оцінка проганяє 4 детерміновані метрики на еталонному наборі з 60 кейсів (40 із відповіддю, 20 без відповіді) — емпірично задаючи пороги 0.62/0.60 та перевіряючи стабільність злиття Δ ≤ 0.06 у діапазоні [0.02, 0.08]. Незалежний RBAC-оракул, що не має жодного спільного рядка коду з основним оцінювачем, верифікує видимість для 16 персон, 4 рівнів вкладеності груп і меж breakInheritance.",
        },
        {
          title: "Ізольовані домени відмов і безпека оператора",
          tag: "UP / DEGRADED / DOWN · HttpOnly · CSRF",
          body: "Трирівневі health-проби ізолюють фонові збої: недоступна шина подій або конектор сховища документів переводить статус у DEGRADED без зупинки синхронної обробки запитів. Токени операторів ізольовані в HttpOnly-кукі з перевірками SameSite та Origin CSRF, 7 гранулярними повноваженнями й міжсервісною інтроспекцією статусу.",
        },
      ],
      controlPlaneHeading: "Панель керування оператора.",
      openLiveControlPlane: "Відкрити живу панель",
      selectScreenBelow: "ОБЕРІТЬ ЕКРАН НИЖЧЕ",
      controlPlaneScreensAria: "Екрани панелі керування",
      controlPlaneModules: [
        {
          id: "analytics",
          title: "Аналітика результатів",
          body: "Однозапитова CTE-телеметрія за результатами, рівнями впевненості та p95-затримкою.",
          alt: "Аналітика результатів SoVa із загальною кількістю запитань, часткою відповідей, середньою впевненістю, перцентилями затримки та денним трендом UTC",
        },
        {
          id: "escalations",
          title: "Черга ескалацій",
          body: "Тріаж тікетів на базі автомата станів зі знайденим контекстом, чернетками відповідей і незмінною історією статусів.",
          alt: "Деталі ескалації SoVa з контекстом запитання, формою відповіді експерта та історією переходів статусу",
        },
        {
          id: "prompts",
          title: "Родовід промптів",
          body: "Read-only інспекція UUIDv5-версій промптів у парі з їхніми продакшн-результатами.",
          alt: "Родовід промптів SoVa з відображенням системного промпту UUIDv5, метаданих і прив'язаної аналітики результатів",
        },
        {
          id: "audit",
          title: "Аудит і доступ",
          body: "Пагіновані траси інджестії та генерації з перехресними посиланнями на ескалації, версії промптів, користувачів і операторів.",
          alt: "Таблиця логів генерації SoVa з трасами запитів, результатами, оцінками впевненості та затримками",
        },
      ],
    },
    escalation: {
      ariaLabel: "Автомат станів ескалації",
      selectStateAria: (state) => `Обрати стан ${state}`,
      noOutgoingTransitions: "немає вихідних переходів",
      fromPrefix: "ЗІ СТАНУ",
      selectStateHint: "ОБЕРІТЬ СТАН ДЛЯ ІНСПЕКЦІЇ",
    },
  },

  en: {
    metaDescription:
      "Deterministic access control, source-bound truth, and calibrated silence for institutional knowledge.",
    header: {
      sectionAriaLabel: "Section",
      tabs: {
        overview: "Overview",
        architecture: "Architecture",
      },
      controlPlane: "Control Plane",
      languageAriaLabel: "Interface language",
    },
    footer: {
      controlPlane: "Control Plane",
      systemStatus: "System Status",
    },
    team: {
      eyebrow: "Engineered by",
      members: [
        { name: "Oleh Pona", role: "Team Lead & Resolution Core" },
        { name: "Vitalii Peleshko", role: "Corpus Ingestion & Workplace Interface" },
        { name: "Dmytro Patsula", role: "Resolution Core & Trace Diagnostics" },
        { name: "Maksym Hrechanyi", role: "Event Pipeline & Synchronization" },
        { name: "Vasyl Khrustiuk", role: "Control Plane & Data Schemas" },
        { name: "Andrii Bezpalko", role: "Semantic Retrieval & Vector Indexing" },
        { name: "Taras Ivaniuk", role: "Clearance Enforcement & Group Filtering" },
        { name: "Zakharii Abramchuk", role: "Infrastructure & Service Contracts" },
      ],
    },
    overview: {
      heroTitle: "A confident guess is worse than silence.",
      heroBody:
        "Access control is not a polite suggestion written into a prompt. Honesty is not a personality trait tuned with temperature. SoVa answers employee questions in workplace chat exclusively from authorized internal documents—enforcing clearance before intelligence wakes up, refusing to guess past uncertainty, and binding every statement to its source record.",
      watchWalkthrough: "Watch walkthrough",
      inspectArchitecture: "Inspect architecture",
      playWalkthroughAria: "Play SoVa walkthrough",
      threeLawsHeading: "Three laws. Zero improvisation.",
      laws: [
        {
          title: "Clearance Precedes Intelligence",
          body: "Access boundaries are enforced at the storage perimeter before any model inspects a token. Unauthorized records do not exist in the search space.",
        },
        {
          title: "Uncertainty Demands Silence",
          body: "When evidence falls below the deterministic confidence cutoff, synthesis halts. SoVa returns a uniform non-disclosure fallback and stages a confirmation draft for human expert review.",
        },
        {
          title: "Every Claim Carries Custody",
          body: "No floating summaries. Every statement is locked to its exact passage of record and remains continuously auditable from the operator control plane.",
        },
      ],
      turbulentImageAlt:
        "Monochrome aerodynamic vector field around a non-spherical surface",
      turbulentHeading: "Built for turbulent reality.",
      turbulentBodyPrimary:
        "The industry assumed a spherical enterprise in a vacuum, wrapped language models in polite instructions, and prayed they would behave.",
      turbulentBodySecondary:
        "Real institutions do not operate in frictionless assumptions. Permissions fracture across departments, policies supersede older drafts, and an unauthorized answer is an institutional breach. SoVa treats knowledge governance as boundary physics, not theater.",
      thresholdHeading:
        "Built for the person who assumes this is a wrapper.",
      thresholdBody:
        "Step past the surface. Inspect the pre-inference relational boundary, switch directory clearances live, observe the deterministic cutoff halt synthesis below 0.60, and inspect the operator control plane without slogans.",
    },
    architecture: {
      heading: "Architecture.",
      invariants: [
        { value: "0", label: "Unauthorized tokens passed to the model" },
        { value: "1:1", label: "Claim-to-source citation binding" },
        { value: "0.60", label: "Post-synthesis dual confidence cutoff" },
        { value: "0 bytes", label: "Question or answer text stored in telemetry" },
      ],
      boundaryHeading: "Pre-inference storage boundary.",
      boundaryBody:
        "Standard HNSW indexes filter after top-K selection and starve recall under restrictive access control lists. Running transactional iterative graph scans with GIN group intersection and exact cosine re-sorting preserves recall without data leakage—and skips model invocation completely when the accessible set is empty.",
      roleLabel: "Role",
      stateLabel: "STATE:",
      responseLabel: "Response",
      yesSendToExpert: "Yes, send to expert",
      noCancel: "No, cancel",
      relationalVectorBoundary: "RELATIONAL VECTOR BOUNDARY",
      effectiveConfidenceLabel: "EFFECTIVE CONFIDENCE VS 0.60 CUTOFF",
      msUnit: "ms",
      latencyAcl: "acl",
      latencyRetrieve: "retrieve",
      latencySynthesis: "synthesis",
      latencyDispatch: "dispatch",
      inquiries: [
        {
          key: "payroll",
          code: "INQ-01",
          question:
            "What is the Q4 2026 L3 salary band and December bonus pool?",
        },
        {
          key: "hardware",
          code: "INQ-02",
          question:
            "How much is the remote work hardware allowance and how do I expense it?",
        },
        {
          key: "tax",
          code: "INQ-03",
          question:
            "Does the Q4 contractor stipend cover cross-border social tax in Portugal?",
        },
      ],
      safeNoAnswerCopy:
        'I couldn\'t find a reliable answer in the available knowledge base. Would you like me to send your question to a human expert for review? No request has been created yet — click "Yes, send to expert" below to submit it.',
      tracePayrollAnswer:
        "L3 net base pay for Q4 2026 is $4,600–$5,800/month, and the December 2026 discretionary bonus pool is $84,500 [1].",
      tracePayrollCitation: "[1] Q4 2026 Budget & Payroll · Restricted Corpus",
      traceHardwareAnswer:
        "Eligible staff receive a one-time $500 allowance for ergonomic chairs, monitors, and desks (laptops and decor excluded). Submit itemized receipts through the standard expense ledger within 30 calendar days [1].",
      traceHardwareCitation:
        "[1] Remote Work Hardware Policy · General Corpus",
      formatDocCount: (n) => `${n} ${n === 1 ? "DOC" : "DOCS"}`,
      formatPassageCount: (n) => `${n} ${n === 1 ? "PASSAGE" : "PASSAGES"}`,
      starHeading: "Hierarchical retrieval without flat-chunk blindness.",
      starBody:
        "Flat chunking severs conditions, tables, and section context, while model-generated tree summaries are expensive and unpredictable.",
      starSteps: [
        {
          step: "01",
          title: "Structure-Preserving AST Parsing",
          body: "A state machine parses headings while shielding fenced code blocks, preventing # comments from breaking sections. The tree serializes into a flat CSR array with raw float32 buffers for isolated gRPC vectorization.",
          spec: "AST → CSR flat array · raw float32 · gRPC",
        },
        {
          step: "02",
          title: "Macro / Micro Late Chunking",
          body: "Two-pass windowing embeds 7,500-token macro sections (500 overlap) alongside 100-token micro leaves without splitting code blocks. Each leaf vector fuses its standalone CLS embedding with its macro-contextualized token span.",
          tex: STAR_TEX_02,
        },
        {
          step: "03",
          title: "Self-Attention Centrality Pooling",
          body: "Post-order DFS aggregates heading, leaf, and subsection vectors via temperature-scaled self-similarity (τ = 0.1). Section embeddings form bottom-up with zero model summarization calls.",
          tex: STAR_TEX_03,
        },
        {
          step: "04",
          title: "Dual-Trigger Auto-Merging & Zero-JOIN Reads",
          body: "Top-8 leaf hits promote to ACL-checked parents when quorum > 0.5 within Δ ≤ 0.06 of the best child, or when the parent outscores its best child within Δ ≤ 0.06 of the global top hit. Leaf text is stored once with pre-ordered parent indexes for zero recursive JOINs.",
          tex: STAR_TEX_04,
        },
      ],
      groundingHeading: "Zero-tolerance grounding. Calibrated silence.",
      groundingBarriers: [
        {
          step: "01",
          title: "Pre-LLM Filtering & Intact Context Budget",
          body: "Candidate nodes scoring below 0.62 are dropped before synthesis. A 24,000-character budget skips oversized chunks instead of slicing mid-sentence; an empty surviving set triggers zero model calls.",
        },
        {
          step: "02",
          title: "Prompt-Injection Isolation",
          body: "System policy designates retrieved passages as UNTRUSTED REFERENCE DATA. The question and passages are packed into a single JSON object with tools disabled and temperature locked at 0.",
        },
        {
          step: "03",
          title: "Zero-Tolerance Citation Check",
          body: "Malformed JSON, an empty citation list, or even a single chunk_id absent from the retrieved context map voids the entire response immediately.",
        },
        {
          step: "04",
          title: "Conservative Dual Confidence",
          body: "Effective confidence is capped by the minimum of the model score and the weakest cited passage. Any result below 0.60 suppresses synthesis.",
        },
      ],
      groundingContract: "GROUNDING CONTRACT",
      groundingDeterministic: "DETERMINISTIC",
      telemetryHeading: "Telemetry without surveillance. Escalation without noise.",
      telemetryLeftTitle: "Privacy-Minimal Telemetry",
      telemetryLeftBody1:
        "Execution diagnostics persist strictly operational metadata—query_id, channel, outcome, reason_code, confidence, latency_ms, and prompt_version_id—with zero question text and zero answer text in permanent logs.",
      telemetryLeftBody2:
        "Question text and citations exist temporarily inside an ephemeral draft table for at most 15 minutes (purged automatically every 60 s) and move to permanent escalation storage only after explicit user confirmation.",
      telemetryRightTitle: "Transactional Escalation State Machine",
      telemetryRightBody1:
        "Caller-ownership checks in workplace chat and atomic draft consumption prevent double clicks and duplicate tickets—backed by transactional idempotency on query_id and automatic draft restoration on transient 503 failures.",
      telemetryRightBody2:
        "Every ticket advances through a strict finite state machine with immutable transition history recording the operator identifier and timestamp. CLOSED and CANCELLED are terminal states that lock response edits.",
      operationalHeading:
        "Built to survive real permissions and silent regressions.",
      operationalGuarantees: [
        {
          title: "Idempotent Delta Synchronization",
          tag: "SHA-256 · Fail-Closed ACL · DLT",
          body: "Expands transitive nested directory groups and direct grants (allowed_groups ∪ {email}), failing closed when no valid principals resolve. Two-layer hash skipping reuses cached bytes on ACL-only changes and advances delta links only at zero errors, while row locking (SELECT ... FOR UPDATE), manual commits, and DLT routing protect against out-of-order events.",
        },
        {
          title: "Content-Addressed Prompt Lineage",
          tag: "UUIDv5 · Secret Scrubbing · CTE",
          body: "Every system prompt and parameter set receives a deterministic UUIDv5 identifier, with recursive secret scrubbing blocking API keys or credentials before database persistence. A single SQL CTE query aggregates answer rate, confidence distribution, p95 latency, and daily trends globally and per prompt version.",
        },
        {
          title: "Deterministic Evaluation & Independent RBAC Oracle",
          tag: "60-Case Golden Set · 16 Personas",
          body: "Offline evaluation runs 4 deterministic metrics across a 60-case golden set (40 answerable, 20 unanswerable)—empirically setting the 0.62/0.60 cutoffs and verifying Δ ≤ 0.06 merge stability across [0.02, 0.08] sweeps. An independent RBAC oracle sharing zero code with the primary evaluator verifies visibility across 16 personas, 4 nested group levels, and breakInheritance boundaries.",
        },
        {
          title: "Isolated Fault Domains & Operator Security",
          tag: "UP / DEGRADED / DOWN · HttpOnly · CSRF",
          body: "Three-tier health probes isolate background failures: an unreachable event bus or document store connector marks status DEGRADED without interrupting synchronous query resolution. Operator tokens stay isolated in HttpOnly cookies with SameSite and Origin CSRF checks, 7 granular authorities, and cross-service status introspection.",
        },
      ],
      controlPlaneHeading: "Operator Control Plane.",
      openLiveControlPlane: "Open live control plane",
      selectScreenBelow: "SELECT SCREEN BELOW",
      controlPlaneScreensAria: "Control Plane screens",
      controlPlaneModules: [
        {
          id: "analytics",
          title: "Outcome Analytics",
          body: "Single-query CTE telemetry across outcomes, confidence tiers, and p95 latency.",
          alt: "SoVa Outcome Analytics displaying total questions, answer rate, average confidence, latency percentiles, and daily UTC trend",
        },
        {
          id: "escalations",
          title: "Escalation Queue",
          body: "State-machine ticket triage with retrieved context, draft responses, and immutable status history.",
          alt: "SoVa Escalation Detail view displaying question context, expert resolution form, and status transition history",
        },
        {
          id: "prompts",
          title: "Prompt Lineage",
          body: "Read-only inspection of UUIDv5 prompt versions paired with their scoped production outcomes.",
          alt: "SoVa Prompt Lineage displaying UUIDv5 system prompt, metadata, and scoped outcome analytics",
        },
        {
          id: "audit",
          title: "Audit & Access",
          body: "Paginated ingestion and generation traces cross-linked to escalations, prompt versions, users, and operators.",
          alt: "SoVa Generation Logs table displaying query traces, outcomes, confidence scores, and latencies",
        },
      ],
    },
    escalation: {
      ariaLabel: "Escalation state machine",
      selectStateAria: (state) => `Select ${state} state`,
      noOutgoingTransitions: "no outgoing transitions",
      fromPrefix: "FROM",
      selectStateHint: "SELECT STATE TO INSPECT",
    },
  },
};
