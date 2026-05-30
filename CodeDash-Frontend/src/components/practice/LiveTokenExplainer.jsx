import { useMemo } from "react";

// ============================================================
//  PYTHON 사전
// ============================================================
const KEYWORDS_PYTHON = {
  for: { type: "반복문", desc: "시퀀스의 각 요소를 하나씩 꺼내 반복 실행합니다." },
  def: { type: "함수 정의", desc: "새로운 함수를 정의하는 키워드입니다." },
  return: { type: "반환문", desc: "함수의 결과 값을 돌려주고 함수를 종료합니다." },
  while: { type: "반복문", desc: "조건이 참인 동안 코드를 계속 반복합니다." },
  if: { type: "조건문", desc: "조건이 참일 때만 코드 블록을 실행합니다." },
  elif: { type: "조건문", desc: "앞 조건이 거짓일 때 다른 조건을 검사합니다." },
  else: { type: "조건문", desc: "앞의 모든 조건이 거짓일 때 실행됩니다." },
  class: { type: "클래스 정의", desc: "새로운 클래스를 정의하는 키워드입니다." },
  import: { type: "모듈 가져오기", desc: "외부 모듈/라이브러리를 불러옵니다." },
  from: { type: "모듈 가져오기", desc: "모듈에서 특정 항목만 골라 가져올 때 씁니다." },
  as: { type: "별칭", desc: "가져온 항목에 다른 이름(별칭)을 붙입니다." },
  in: { type: "멤버십/반복", desc: "포함 여부 확인 또는 반복 대상 지정에 쓰입니다." },
  is: { type: "동일성 연산자", desc: "두 객체가 같은 것인지 확인합니다." },
  and: { type: "논리 연산자", desc: "두 조건이 모두 참이면 참입니다." },
  or: { type: "논리 연산자", desc: "두 조건 중 하나라도 참이면 참입니다." },
  not: { type: "논리 연산자", desc: "참/거짓을 반대로 뒤집습니다." },
  break: { type: "흐름 제어", desc: "반복문을 즉시 빠져나옵니다." },
  continue: { type: "흐름 제어", desc: "현재 반복을 건너뛰고 다음 반복으로 넘어갑니다." },
  pass: { type: "빈 블록", desc: "아무 동작도 하지 않는 자리 표시자입니다." },
  with: { type: "컨텍스트 관리", desc: "리소스를 안전하게 열고 자동으로 닫습니다." },
  try: { type: "예외 처리", desc: "오류가 날 수 있는 코드를 시도합니다." },
  except: { type: "예외 처리", desc: "오류가 발생했을 때 처리하는 블록입니다." },
  finally: { type: "예외 처리", desc: "오류 여부와 상관없이 항상 마지막에 실행됩니다." },
  raise: { type: "예외 발생", desc: "의도적으로 오류(예외)를 발생시킵니다." },
  lambda: { type: "익명 함수", desc: "이름 없는 한 줄짜리 함수를 만듭니다." },
  global: { type: "범위 선언", desc: "전역 변수를 함수 안에서 사용하도록 선언합니다." },
  yield: { type: "제너레이터", desc: "값을 하나씩 생성해 반환합니다." },
  True: { type: "불리언 값", desc: "참(True)을 나타내는 값입니다." },
  False: { type: "불리언 값", desc: "거짓(False)을 나타내는 값입니다." },
  None: { type: "널 값", desc: "값이 없음을 나타내는 None 입니다." },
};

const BUILTINS_PYTHON = {
  print: "콘솔에 값을 출력하는 내장 함수입니다.",
  len: "객체의 길이(요소 개수)를 반환합니다.",
  range: "연속된 정수 시퀀스를 생성합니다.",
  input: "사용자로부터 입력을 받습니다.",
  str: "값을 문자열로 변환합니다.",
  int: "값을 정수로 변환합니다.",
  float: "값을 실수로 변환합니다.",
  bool: "값을 불리언으로 변환합니다.",
  list: "리스트를 생성하거나 변환합니다.",
  dict: "딕셔너리를 생성합니다.",
  set: "집합을 생성합니다.",
  tuple: "튜플을 생성합니다.",
  sum: "요소들의 합을 구합니다.",
  max: "가장 큰 값을 구합니다.",
  min: "가장 작은 값을 구합니다.",
  abs: "절댓값을 구합니다.",
  sorted: "정렬된 새 리스트를 반환합니다.",
  enumerate: "인덱스와 값을 함께 반복할 수 있게 합니다.",
  zip: "여러 시퀀스를 짝지어 묶습니다.",
  map: "각 요소에 함수를 적용합니다.",
  filter: "조건을 만족하는 요소만 거릅니다.",
  type: "객체의 자료형을 반환합니다.",
  round: "값을 반올림합니다.",
};

// ============================================================
//  C 사전
// ============================================================
const KEYWORDS_C = {
  if: { type: "조건문", desc: "조건이 참일 때만 코드 블록을 실행합니다." },
  else: { type: "조건문", desc: "앞 조건이 거짓일 때 실행되는 블록입니다." },
  for: { type: "반복문", desc: "초기화·조건·증감을 합쳐 정해진 횟수만큼 반복합니다." },
  while: { type: "반복문", desc: "조건이 참인 동안 코드를 계속 반복합니다." },
  do: { type: "반복문", desc: "본문을 한 번 먼저 실행한 뒤 while 조건을 검사합니다." },
  switch: { type: "조건문", desc: "값에 따라 여러 case 중 하나를 골라 실행합니다." },
  case: { type: "조건문", desc: "switch 안에서 특정 값에 해당하는 분기입니다." },
  default: { type: "조건문", desc: "switch 안 어떤 case에도 맞지 않을 때 실행됩니다." },
  break: { type: "흐름 제어", desc: "반복문이나 switch에서 즉시 빠져나옵니다." },
  continue: { type: "흐름 제어", desc: "현재 반복을 건너뛰고 다음 반복으로 넘어갑니다." },
  return: { type: "반환문", desc: "함수의 결과 값을 돌려주고 함수를 종료합니다." },
  goto: { type: "흐름 제어", desc: "지정한 레이블 위치로 점프합니다." },
  int: { type: "자료형", desc: "정수를 담는 변수의 타입입니다." },
  char: { type: "자료형", desc: "문자 한 글자(또는 1바이트 정수)를 담는 타입입니다." },
  float: { type: "자료형", desc: "단정도(보통 4바이트) 실수를 담는 타입입니다." },
  double: { type: "자료형", desc: "배정도(보통 8바이트) 실수를 담는 타입입니다." },
  void: { type: "자료형", desc: "반환 값이 없거나 어떤 타입도 가리킬 수 있는 포인터를 나타냅니다." },
  long: { type: "자료형", desc: "더 큰 범위의 정수를 담는 타입 수식어입니다." },
  short: { type: "자료형", desc: "더 작은 범위의 정수를 담는 타입 수식어입니다." },
  unsigned: { type: "자료형", desc: "부호 없이 0 이상만 표현하는 정수임을 나타냅니다." },
  signed: { type: "자료형", desc: "부호 있는 정수임을 나타냅니다." },
  const: { type: "한정자", desc: "값을 변경할 수 없는 상수임을 나타냅니다." },
  static: { type: "한정자", desc: "값이 함수 호출 사이에도 유지되거나 파일 내부에서만 보이게 합니다." },
  extern: { type: "한정자", desc: "다른 파일에 정의된 변수/함수를 가져다 쓸 때 선언합니다." },
  struct: { type: "구조체", desc: "여러 필드를 하나로 묶는 사용자 정의 자료형을 정의합니다." },
  union: { type: "공용체", desc: "같은 메모리를 여러 멤버가 공유하는 자료형을 정의합니다." },
  enum: { type: "열거형", desc: "이름이 붙은 정수 상수들의 집합을 정의합니다." },
  typedef: { type: "별칭", desc: "기존 타입에 새로운 이름을 붙입니다." },
  sizeof: { type: "연산자", desc: "타입이나 변수가 차지하는 바이트 수를 구합니다." },
  NULL: { type: "널 값", desc: "유효한 곳을 가리키지 않는 빈 포인터 값입니다." },
};

const BUILTINS_C = {
  printf: "서식 문자열에 맞춰 표준 출력으로 값을 출력하는 함수입니다.",
  scanf: "서식 문자열에 맞춰 표준 입력에서 값을 읽어오는 함수입니다.",
  puts: "문자열을 출력한 뒤 줄바꿈을 붙여 보내는 함수입니다.",
  putchar: "문자 하나를 표준 출력으로 보내는 함수입니다.",
  getchar: "표준 입력에서 문자 하나를 읽어옵니다.",
  fgets: "스트림(주로 stdin)에서 한 줄을 안전하게 읽어옵니다.",
  fprintf: "지정한 파일/스트림에 서식 출력으로 값을 보냅니다.",
  sprintf: "결과를 화면이 아닌 문자열 버퍼에 기록하는 서식 출력입니다.",
  malloc: "원하는 바이트 수만큼 힙 메모리를 할당하고 그 주소를 돌려줍니다.",
  calloc: "0으로 초기화된 메모리를 할당합니다.",
  realloc: "이미 할당된 메모리 크기를 다시 조정합니다.",
  free: "할당받은 힙 메모리를 시스템에 돌려줍니다.",
  strlen: "문자열의 길이(끝 널 문자 제외)를 구합니다.",
  strcpy: "한 문자열을 다른 곳에 복사합니다.",
  strncpy: "지정한 길이만큼만 문자열을 복사합니다.",
  strcmp: "두 문자열을 사전순으로 비교합니다.",
  strcat: "두 문자열을 이어 붙입니다.",
  atoi: "문자열을 정수로 변환합니다.",
  atof: "문자열을 실수로 변환합니다.",
};

// ============================================================
//  JAVA 사전
// ============================================================
const KEYWORDS_JAVA = {
  if: { type: "조건문", desc: "조건이 참일 때만 코드 블록을 실행합니다." },
  else: { type: "조건문", desc: "앞 조건이 거짓일 때 실행되는 블록입니다." },
  for: { type: "반복문", desc: "초기화·조건·증감으로 반복하거나, 컬렉션의 요소를 하나씩 꺼내 반복합니다." },
  while: { type: "반복문", desc: "조건이 참인 동안 코드를 계속 반복합니다." },
  do: { type: "반복문", desc: "본문을 한 번 먼저 실행한 뒤 while 조건을 검사합니다." },
  switch: { type: "조건문", desc: "값에 따라 여러 case 중 하나를 골라 실행합니다." },
  case: { type: "조건문", desc: "switch 안에서 특정 값에 해당하는 분기입니다." },
  default: { type: "조건문", desc: "switch 안 어떤 case에도 맞지 않을 때 실행됩니다." },
  break: { type: "흐름 제어", desc: "반복문이나 switch를 즉시 빠져나옵니다." },
  continue: { type: "흐름 제어", desc: "현재 반복을 건너뛰고 다음 반복으로 넘어갑니다." },
  return: { type: "반환문", desc: "메서드의 결과 값을 돌려주고 메서드를 종료합니다." },
  class: { type: "클래스 정의", desc: "새로운 클래스를 정의하는 키워드입니다." },
  interface: { type: "인터페이스", desc: "구현해야 할 메서드 목록을 선언합니다." },
  extends: { type: "상속", desc: "다른 클래스의 멤버를 물려받습니다." },
  implements: { type: "구현", desc: "선언된 인터페이스의 메서드를 모두 구현하겠다고 선언합니다." },
  new: { type: "객체 생성", desc: "클래스로부터 새로운 객체(인스턴스)를 만듭니다." },
  this: { type: "참조", desc: "현재 객체 자기 자신을 가리킵니다." },
  super: { type: "참조", desc: "부모 클래스의 멤버를 가리킬 때 씁니다." },
  instanceof: { type: "연산자", desc: "객체가 특정 타입의 인스턴스인지 검사합니다." },
  public: { type: "접근 제어자", desc: "어디서든 접근할 수 있게 공개합니다." },
  private: { type: "접근 제어자", desc: "같은 클래스 안에서만 접근할 수 있게 제한합니다." },
  protected: { type: "접근 제어자", desc: "같은 패키지나 자식 클래스에서 접근할 수 있게 합니다." },
  static: { type: "한정자", desc: "객체가 아닌 클래스에 속하는 멤버임을 나타냅니다." },
  final: { type: "한정자", desc: "값을 다시 바꿀 수 없거나 상속·재정의되지 않게 막습니다." },
  abstract: { type: "한정자", desc: "구현 없이 선언만 있는 추상 멤버/클래스임을 나타냅니다." },
  void: { type: "자료형", desc: "반환 값이 없는 메서드임을 나타냅니다." },
  int: { type: "자료형", desc: "32비트 정수를 담는 기본 타입입니다." },
  long: { type: "자료형", desc: "64비트 정수를 담는 기본 타입입니다." },
  short: { type: "자료형", desc: "16비트 정수를 담는 기본 타입입니다." },
  byte: { type: "자료형", desc: "8비트 정수를 담는 기본 타입입니다." },
  float: { type: "자료형", desc: "32비트 실수를 담는 기본 타입입니다." },
  double: { type: "자료형", desc: "64비트 실수를 담는 기본 타입입니다." },
  char: { type: "자료형", desc: "유니코드 문자 하나를 담는 기본 타입입니다." },
  boolean: { type: "자료형", desc: "참(true)/거짓(false) 두 값만 담는 기본 타입입니다." },
  try: { type: "예외 처리", desc: "오류가 날 수 있는 코드를 시도하는 블록입니다." },
  catch: { type: "예외 처리", desc: "try 블록에서 발생한 예외를 잡아 처리합니다." },
  finally: { type: "예외 처리", desc: "예외 여부와 상관없이 항상 마지막에 실행됩니다." },
  throw: { type: "예외 발생", desc: "지정한 예외 객체를 던집니다." },
  throws: { type: "예외 발생", desc: "이 메서드가 어떤 예외를 던질 수 있는지 선언합니다." },
  import: { type: "모듈 가져오기", desc: "다른 패키지에 있는 클래스를 불러옵니다." },
  package: { type: "패키지", desc: "이 파일이 속한 패키지를 선언합니다." },
  null: { type: "널 값", desc: "참조할 객체가 없음을 나타내는 값입니다." },
  true: { type: "불리언 값", desc: "참을 나타내는 값입니다." },
  false: { type: "불리언 값", desc: "거짓을 나타내는 값입니다." },
};

const BUILTINS_JAVA = {
  System: "표준 입출력과 시스템 정보를 제공하는 기본 클래스입니다. (예: System.out.println)",
  Math: "수학 연산(절댓값·삼각함수·거듭제곱 등)을 모아둔 유틸 클래스입니다.",
  String: "문자열을 다루는 기본 클래스입니다.",
  Integer: "int를 객체로 감싸고 파싱/변환 기능을 제공하는 래퍼 클래스입니다.",
  Long: "long을 객체로 감싸는 래퍼 클래스입니다.",
  Double: "double을 객체로 감싸는 래퍼 클래스입니다.",
  Float: "float을 객체로 감싸는 래퍼 클래스입니다.",
  Boolean: "boolean을 객체로 감싸는 래퍼 클래스입니다.",
  Character: "char를 객체로 감싸고 문자 분류 기능을 제공하는 래퍼 클래스입니다.",
  Scanner: "표준 입력 등에서 값을 읽어오는 데 자주 쓰는 클래스입니다.",
  ArrayList: "크기가 자동으로 늘어나는 리스트 자료구조입니다.",
  HashMap: "키-값 쌍을 빠르게 저장/조회하는 해시 기반 맵입니다.",
  HashSet: "중복 없는 값들을 담는 해시 기반 집합입니다.",
  LinkedList: "이중 연결 리스트 구현체로 큐/스택으로도 자주 씁니다.",
  TreeMap: "키를 정렬된 순서로 유지하는 맵입니다.",
  List: "순서가 있는 요소들의 컬렉션 인터페이스입니다.",
  Map: "키-값 매핑을 표현하는 컬렉션 인터페이스입니다.",
  Set: "중복을 허용하지 않는 컬렉션 인터페이스입니다.",
  Arrays: "배열을 다루는 유틸 메서드(정렬, 검색, 변환 등)를 모은 클래스입니다.",
  Collections: "컬렉션을 다루는 유틸 메서드를 모은 클래스입니다.",
  Object: "모든 클래스의 최상위 부모 클래스입니다.",
};

// 선언 패턴 인식용 자료형 집합
const C_TYPES = new Set([
  "int", "char", "float", "double", "void", "long", "short",
  "unsigned", "signed", "size_t", "FILE", "bool", "_Bool",
]);

const JAVA_TYPES = new Set([
  "int", "long", "short", "byte", "float", "double", "char", "boolean",
  "void", "String", "Object", "Integer", "Long", "Double", "Float",
  "Boolean", "Character", "Byte", "Short",
  "List", "Map", "Set", "ArrayList", "HashMap", "HashSet",
  "LinkedList", "TreeMap", "TreeSet", "Queue", "Deque", "Stack",
]);

const C_MODIFIER_PATTERN = /^(?:(?:static|inline|extern|const|register|auto|unsigned|signed|long|short|volatile)\s+)+/;
const JAVA_MODIFIER_PATTERN = /^(?:(?:public|private|protected|static|final|abstract|synchronized|native|volatile|transient)\s+)+/;

const LANGS = {
  python: { keywords: KEYWORDS_PYTHON, builtins: BUILTINS_PYTHON, profile: "python" },
  c: { keywords: KEYWORDS_C, builtins: BUILTINS_C, profile: "c" },
  java: { keywords: KEYWORDS_JAVA, builtins: BUILTINS_JAVA, profile: "java" },
};

function pickLang(language) {
  const key = String(language || "").toLowerCase().trim();
  if (key === "c++" || key === "cpp") return LANGS.c;
  return LANGS[key] || LANGS.python;
}

// 타입별 배지 색
const TYPE_STYLES = {
  변수: "bg-blue-100 text-blue-700",
  "변수(누적)": "bg-blue-100 text-blue-700",
  "식별자/변수": "bg-blue-100 text-blue-700",
  "반복 변수": "bg-emerald-100 text-emerald-700",
  "함수 호출": "bg-indigo-100 text-indigo-700",
  "내장 함수": "bg-indigo-100 text-indigo-700",
  "함수 정의": "bg-indigo-100 text-indigo-700",
  "익명 함수": "bg-indigo-100 text-indigo-700",
  조건문: "bg-amber-100 text-amber-700",
  반복문: "bg-emerald-100 text-emerald-700",
  반환문: "bg-rose-100 text-rose-700",
  "예외 처리": "bg-rose-100 text-rose-700",
  "예외 발생": "bg-rose-100 text-rose-700",
  "클래스 정의": "bg-purple-100 text-purple-700",
  객체: "bg-purple-100 text-purple-700",
  자료형: "bg-cyan-100 text-cyan-700",
  한정자: "bg-slate-200 text-slate-700",
  "접근 제어자": "bg-slate-200 text-slate-700",
  구조체: "bg-purple-100 text-purple-700",
  공용체: "bg-purple-100 text-purple-700",
  열거형: "bg-purple-100 text-purple-700",
  인터페이스: "bg-purple-100 text-purple-700",
  "객체 생성": "bg-purple-100 text-purple-700",
  상속: "bg-purple-100 text-purple-700",
  구현: "bg-purple-100 text-purple-700",
  참조: "bg-purple-100 text-purple-700",
  패키지: "bg-slate-200 text-slate-700",
  연산자: "bg-amber-100 text-amber-700",
  별칭: "bg-slate-200 text-slate-700",
  "모듈 가져오기": "bg-slate-200 text-slate-700",
  "흐름 제어": "bg-amber-100 text-amber-700",
  "불리언 값": "bg-amber-100 text-amber-700",
  "널 값": "bg-rose-100 text-rose-700",
  "동일성 연산자": "bg-amber-100 text-amber-700",
  "논리 연산자": "bg-amber-100 text-amber-700",
  "멤버십/반복": "bg-amber-100 text-amber-700",
  "범위 선언": "bg-slate-200 text-slate-700",
  "컨텍스트 관리": "bg-slate-200 text-slate-700",
  "빈 블록": "bg-slate-200 text-slate-700",
  "제너레이터": "bg-emerald-100 text-emerald-700",
};

const fallbackStyle = "bg-slate-200 text-slate-700";

function truncate(s, n = 36) {
  const t = String(s).trim();
  return t.length > n ? t.slice(0, n) + "…" : t;
}

// 한국어 조사 선택 (영어 식별자는 끝글자가 모음이면 받침 없음으로 간주)
function josa(word, withBatchim, withoutBatchim) {
  const w = String(word).trim();
  if (!w) return withBatchim;
  const ch = w[w.length - 1];
  const code = ch.charCodeAt(0);
  if (code >= 0xac00 && code <= 0xd7a3) {
    return (code - 0xac00) % 28 !== 0 ? withBatchim : withoutBatchim;
  }
  return /[aeiou]/i.test(ch) ? withoutBatchim : withBatchim;
}

function stripLineComment(raw, lang) {
  const s = String(raw || "");
  if (lang && (lang.profile === "c" || lang.profile === "java")) {
    return s.replace(/\/\/.*$/, "");
  }
  return s.replace(/#.*$/, "");
}

function describeValue(raw, lang) {
  const v = stripLineComment(raw, lang).trim().replace(/;\s*$/, "");
  if (!v) return null;

  if (v.startsWith("[")) return `리스트/배열 ${truncate(v)}`;
  if (v.startsWith("{")) {
    if (lang && (lang.profile === "c" || lang.profile === "java")) return `배열/초기화 목록 ${truncate(v)}`;
    return `딕셔너리/집합 ${truncate(v)}`;
  }
  if (v.startsWith("(")) return `튜플/괄호식 ${truncate(v)}`;
  if (v.startsWith('"') || v.startsWith("'")) return `문자열 ${truncate(v)}`;
  if (/^True\b/.test(v) || /^true\b/.test(v)) return "불리언 값 true";
  if (/^False\b/.test(v) || /^false\b/.test(v)) return "불리언 값 false";
  if (/^None\b/.test(v) || /^null\b/.test(v) || /^NULL\b/.test(v)) return "값 없음(null)";

  const ctor = v.match(/^new\s+([A-Za-z_]\w*(?:<[^>]+>)?)\s*\(/);
  if (ctor) return `새 ${ctor[1]} 객체`;

  const call = v.match(/^([A-Za-z_]\w*)\s*\(.*\)\s*$/);
  if (call && !/[+\-*/%]/.test(v.replace(/\([^()]*\)/g, ""))) {
    return `${call[1]}() 호출 결과`;
  }

  if (/[A-Za-z0-9_)\]]\s*[+\-*/%]\s*[A-Za-z0-9_(]/.test(v)) {
    return `계산식 (${truncate(v)})`;
  }

  if (/^-?\d+\.\d+[fFdD]?$/.test(v)) return `실수 ${v}`;
  if (/^-?\d+[lL]?$/.test(v)) return `정수 ${v}`;
  if (/^[A-Za-z_]\w*$/.test(v)) return `${v} 변수의 값`;

  return truncate(v);
}

function valueNoun(raw, lang) {
  const v = stripLineComment(raw, lang).trim().replace(/;\s*$/, "");
  if (!v) return "값";
  if (v.startsWith("[")) {
    if (/['"]/.test(v)) return "리스트";
    return /\d/.test(v) ? "숫자 리스트" : "리스트";
  }
  if (v.startsWith("{")) {
    if (lang && (lang.profile === "c" || lang.profile === "java")) return "배열";
    return v.includes(":") ? "딕셔너리" : "집합/딕셔너리";
  }
  if (v.startsWith("(")) return "튜플";
  if (/^(?:[frbu]{1,2})?["']/.test(v)) return "문자열";
  if (/^(?:True|False|true|false)\b/.test(v)) return "참/거짓 값";
  if (/^(?:None|null|NULL)\b/.test(v)) return "값 없음(null)";
  if (/^-?\d+\.\d+[fFdD]?$/.test(v)) return "실수";
  if (/^-?\d+[lL]?$/.test(v)) return "정수";
  const ctor = v.match(/^new\s+([A-Za-z_]\w*)/);
  if (ctor) return `${ctor[1]} 객체`;
  const call = v.match(/^([A-Za-z_]\w*)\s*\(.*\)\s*$/);
  if (call) return `${call[1]}() 결과`;
  if (/[+\-*/%]/.test(v)) return "계산 결과";
  return "값";
}

// ============================================================
// Python buildContext
// ============================================================
function buildContextPython(src) {
  const vars = {};
  const funcs = {};

  for (const raw of src.split("\n")) {
    const trimmed = raw.replace(/#.*$/, "").trim();
    if (!trimmed) continue;

    let m = trimmed.match(/^def\s+([A-Za-z_]\w*)\s*\(([^)]*)\)?/);
    if (m) {
      const name = m[1];
      const params = m[2]
        .split(",")
        .map((s) => s.trim().split(/[:=]/)[0].trim())
        .filter((s) => /^[A-Za-z_]\w*$/.test(s));
      funcs[name] = { params };
      params.forEach((p) => {
        vars[p] = { ...(vars[p] || {}), isParam: true, ownerFunc: name };
      });
      continue;
    }

    m = trimmed.match(/^for\s+(.+?)\s+in\s+(.+)$/);
    if (m) {
      const iterable = m[2].replace(/:\s*$/, "").trim();
      m[1]
        .split(/[,\s]+/)
        .filter((s) => /^[A-Za-z_]\w*$/.test(s))
        .forEach((v) => {
          vars[v] = { ...(vars[v] || {}), isLoopVar: true, iterable, forStyle: "foreach" };
        });
      continue;
    }

    m = trimmed.match(/^([A-Za-z_]\w*)\s*([+\-*/%])=\s*(.*)$/);
    if (m) {
      vars[m[1]] = { ...(vars[m[1]] || {}), isAccumulator: true, accOp: m[2] };
      continue;
    }

    m = trimmed.match(/^([A-Za-z_]\w*)\s*=\s*(.+)$/);
    if (m && !/^[<>=!+\-*/%]/.test(m[2])) {
      vars[m[1]] = {
        ...(vars[m[1]] || {}),
        initValue: m[2].trim(),
        valueNounStr: valueNoun(m[2], LANGS.python),
      };
      continue;
    }
  }

  return { vars, funcs, classes: {} };
}

// ============================================================
// C buildContext
// ============================================================
function buildContextC(src) {
  const vars = {};
  const funcs = {};

  for (const raw of src.split("\n")) {
    const line = raw.replace(/\/\/.*$/, "").trim();
    if (!line || line.startsWith("#") || line.startsWith("/*") || line === "{" || line === "}") continue;

    const lineNoBrace = line.replace(/\s*\{?\s*$/, "");
    const stripped = lineNoBrace.replace(C_MODIFIER_PATTERN, "");

    // 함수 정의: type[*] name(params)
    let m = stripped.match(/^([A-Za-z_]\w*)\s*\*?\s+([A-Za-z_]\w*)\s*\(([^)]*)\)\s*$/);
    if (m && C_TYPES.has(m[1])) {
      const name = m[2];
      const params = m[3]
        .split(",")
        .map((p) => {
          const cleaned = p.trim().replace(/\[\]+$/, "");
          if (!cleaned || cleaned === "void") return null;
          const tokens = cleaned.split(/\s+/);
          let last = tokens[tokens.length - 1] || "";
          last = last.replace(/^\*+/, "");
          return last;
        })
        .filter((s) => s && /^[A-Za-z_]\w*$/.test(s));
      funcs[name] = { params, returnType: m[1] };
      params.forEach((p) => {
        vars[p] = { ...(vars[p] || {}), isParam: true, ownerFunc: name };
      });
      continue;
    }

    // for-loop variable: for ((type)? var = init; ...)
    m = line.match(
      /for\s*\(\s*(?:(?:int|long|short|float|double|char|unsigned|signed|size_t)\s+)?([A-Za-z_]\w*)\s*=\s*([^;]+);/
    );
    if (m) {
      vars[m[1]] = {
        ...(vars[m[1]] || {}),
        isLoopVar: true,
        iterable: m[2].trim(),
        forStyle: "cstyle",
      };
      continue;
    }

    const strippedFull = line.replace(C_MODIFIER_PATTERN, "");

    // 누적 대입
    m = strippedFull.match(/^([A-Za-z_]\w*)\s*([+\-*/%])=\s*(.*?);?\s*$/);
    if (m) {
      vars[m[1]] = { ...(vars[m[1]] || {}), isAccumulator: true, accOp: m[2] };
      continue;
    }

    // 타입 있는 변수 선언: type[*] name (= value)?;
    m = strippedFull.match(
      /^([A-Za-z_]\w*)\s*\*?\s+([A-Za-z_]\w*)(?:\s*\[[^\]]*\])?\s*(?:=\s*(.+?))?\s*;?\s*$/
    );
    if (m && C_TYPES.has(m[1])) {
      const name = m[2];
      const val = m[3] ? m[3].trim().replace(/;\s*$/, "") : null;
      vars[name] = {
        ...(vars[name] || {}),
        initValue: val,
        valueNounStr: val ? valueNoun(val, LANGS.c) : "값",
      };
      continue;
    }

    // 재대입
    m = strippedFull.match(/^([A-Za-z_]\w*)\s*=\s*(.+?)\s*;?\s*$/);
    if (m && !/^[<>=!+\-*/%]/.test(m[2])) {
      vars[m[1]] = {
        ...(vars[m[1]] || {}),
        initValue: m[2].trim().replace(/;\s*$/, ""),
        valueNounStr: valueNoun(m[2], LANGS.c),
      };
      continue;
    }
  }

  return { vars, funcs, classes: {} };
}

// ============================================================
// Java buildContext
// ============================================================
function buildContextJava(src) {
  const vars = {};
  const funcs = {};
  const classes = {};

  for (const raw of src.split("\n")) {
    const line = raw.replace(/\/\/.*$/, "").trim();
    if (!line || line === "{" || line === "}") continue;

    const stripped = line.replace(JAVA_MODIFIER_PATTERN, "");
    const noBrace = stripped
      .replace(/\s*\{?\s*$/, "")
      .replace(/\s*throws\s+[\w,\s.]+$/, "");

    // 클래스 정의
    let m = stripped.match(/^class\s+([A-Za-z_]\w*)/);
    if (m) {
      classes[m[1]] = true;
      continue;
    }

    // 메서드 정의: ReturnType name(params)
    m = noBrace.match(
      /^([A-Za-z_]\w*(?:\s*<[^>]+>)?(?:\s*\[\])?)\s+([A-Za-z_]\w*)\s*\(([^)]*)\)\s*$/
    );
    if (m) {
      const typeName = m[1].replace(/\s*<[^>]+>/, "").replace(/\s*\[\]$/, "");
      if (JAVA_TYPES.has(typeName) || classes[typeName] || /^[A-Z]/.test(typeName)) {
        const name = m[2];
        const params = m[3]
          .split(",")
          .map((p) => {
            const t = p.trim().replace(/<[^>]+>/g, "");
            if (!t) return null;
            const tokens = t.split(/\s+/);
            let last = tokens[tokens.length - 1] || "";
            last = last.replace(/\[\]+$/, "");
            return last;
          })
          .filter((s) => s && /^[A-Za-z_]\w*$/.test(s));
        funcs[name] = { params, returnType: typeName };
        params.forEach((p) => {
          vars[p] = { ...(vars[p] || {}), isParam: true, ownerFunc: name };
        });
        continue;
      }
    }

    // for-each: for (Type x : collection)
    m = line.match(
      /for\s*\(\s*[A-Za-z_]\w*(?:\s*<[^>]+>)?(?:\s*\[\])?\s+([A-Za-z_]\w*)\s*:\s*(.+?)\)/
    );
    if (m) {
      vars[m[1]] = {
        ...(vars[m[1]] || {}),
        isLoopVar: true,
        iterable: m[2].trim(),
        forStyle: "foreach",
      };
      continue;
    }

    // for-c-style
    m = line.match(
      /for\s*\(\s*(?:[A-Za-z_]\w*(?:\s*<[^>]+>)?\s+)?([A-Za-z_]\w*)\s*=\s*([^;]+);/
    );
    if (m) {
      vars[m[1]] = {
        ...(vars[m[1]] || {}),
        isLoopVar: true,
        iterable: m[2].trim(),
        forStyle: "cstyle",
      };
      continue;
    }

    // 누적 대입
    m = stripped.match(/^([A-Za-z_]\w*)\s*([+\-*/%])=\s*(.*?);?\s*$/);
    if (m) {
      vars[m[1]] = { ...(vars[m[1]] || {}), isAccumulator: true, accOp: m[2] };
      continue;
    }

    // 타입 있는 변수 선언
    m = stripped.match(
      /^([A-Za-z_]\w*(?:\s*<[^>]+>)?(?:\s*\[\])?)\s+([A-Za-z_]\w*)(?:\s*\[[^\]]*\])?\s*(?:=\s*(.+?))?\s*;?\s*$/
    );
    if (m) {
      const typeName = m[1].replace(/\s*<[^>]+>/, "").replace(/\s*\[\]$/, "");
      if (JAVA_TYPES.has(typeName) || classes[typeName] || /^[A-Z]/.test(typeName)) {
        const name = m[2];
        const val = m[3] ? m[3].trim().replace(/;\s*$/, "") : null;
        vars[name] = {
          ...(vars[name] || {}),
          initValue: val,
          valueNounStr: val ? valueNoun(val, LANGS.java) : "값",
        };
        continue;
      }
    }

    // 재대입
    m = stripped.match(/^([A-Za-z_]\w*)\s*=\s*(.+?)\s*;?\s*$/);
    if (m && !/^[<>=!+\-*/%]/.test(m[2])) {
      vars[m[1]] = {
        ...(vars[m[1]] || {}),
        initValue: m[2].trim().replace(/;\s*$/, ""),
        valueNounStr: valueNoun(m[2], LANGS.java),
      };
      continue;
    }
  }

  return { vars, funcs, classes };
}

function buildContext(src, lang) {
  if (lang.profile === "c") return buildContextC(src);
  if (lang.profile === "java") return buildContextJava(src);
  return buildContextPython(src);
}

// 반복 대상(iterable)을 자연스럽게 가리키는 문구
function mentionIterable(iterable, vars) {
  const it = String(iterable || "").trim();
  if (/^range\s*\(/.test(it)) return "range로 만든 연속된 숫자";
  if (it.endsWith(".items()")) return "딕셔너리의 (키, 값) 항목들";
  if (it.endsWith(".keys()")) return "딕셔너리의 키들";
  if (it.endsWith(".values()")) return "딕셔너리의 값들";
  const bare = it.match(/^([A-Za-z_]\w*)$/);
  if (bare) {
    const info = vars[bare[1]];
    return info && info.initValue ? `${info.valueNounStr} ${bare[1]}` : bare[1];
  }
  return truncate(it);
}

// 직전의 자료형 토큰을 추출 (선언 vs 재대입 구분용)
function typeBeforeWord(beforeInLine, lang) {
  const stripped = beforeInLine
    .replace(/<[^>]*>/g, "")
    .replace(/\[\]/g, "")
    .replace(/\*+/g, "");
  const m = stripped.match(/([A-Za-z_]\w*)\s*$/);
  if (!m) return null;
  const tk = m[1];
  if (lang.profile === "c" && C_TYPES.has(tk)) return tk;
  if (lang.profile === "java" && (JAVA_TYPES.has(tk) || /^[A-Z]/.test(tk))) return tk;
  return null;
}

// ============================================================
// classify
// ============================================================
function classify(word, start, end, src, ctx, lang) {
  const { vars, funcs, classes } = ctx;
  const info = vars[word] || {};

  const lineStart = src.lastIndexOf("\n", start - 1) + 1;
  let lineEnd = src.indexOf("\n", start);
  if (lineEnd === -1) lineEnd = src.length;
  const line = src.slice(lineStart, lineEnd);
  const trimmedLine = line.trim();
  const beforeInLine = line.slice(0, start - lineStart);
  const afterInLine = line.slice(end - lineStart).replace(/^[ \t]*/, "");
  const nextChar = afterInLine[0] || "";

  // ----- 1) 언어별 함수/메서드/클래스 정의 인식 -----
  if (lang.profile === "python") {
    if (/^def\b/.test(trimmedLine) && word !== "def") {
      const dm = trimmedLine.match(/^def\s+([A-Za-z_]\w*)\s*\(([^)]*)\)?/);
      if (dm && dm[1] === word) {
        const params = dm[2].trim();
        return {
          word,
          type: "함수 정의",
          desc: params
            ? `${truncate(params)} 값을 받아 동작하는 함수 ${word}${josa(word, "을", "를")} 만들고 있어요. 아래 들여쓴 줄들이 이 함수가 실제로 하는 일이에요.`
            : `입력값 없이 동작하는 함수 ${word}${josa(word, "을", "를")} 만들고 있어요. 아래 들여쓴 줄들이 이 함수가 실제로 하는 일이에요.`,
        };
      }
    }
  } else if (lang.profile === "c") {
    const cleaned = trimmedLine.replace(/\s*\{?\s*$/, "").replace(C_MODIFIER_PATTERN, "");
    const cm = cleaned.match(/^([A-Za-z_]\w*)\s*\*?\s+([A-Za-z_]\w*)\s*\(([^)]*)\)\s*$/);
    if (cm && C_TYPES.has(cm[1]) && cm[2] === word) {
      const params = cm[3].trim();
      const pTxt = params && params !== "void" ? truncate(params) : "";
      return {
        word,
        type: "함수 정의",
        desc: pTxt
          ? `반환형 ${cm[1]}, 입력값 (${pTxt}) 자리에 값을 받아 동작하는 함수 ${word}${josa(word, "을", "를")} 정의하고 있어요.`
          : `반환형 ${cm[1]}, 입력값 없이 동작하는 함수 ${word}${josa(word, "을", "를")} 정의하고 있어요.`,
      };
    }
  } else if (lang.profile === "java") {
    const classMatch = trimmedLine
      .replace(JAVA_MODIFIER_PATTERN, "")
      .match(/^class\s+([A-Za-z_]\w*)/);
    if (classMatch && classMatch[1] === word) {
      return {
        word,
        type: "클래스 정의",
        desc: `새 클래스 ${word}${josa(word, "을", "를")} 정의하고 있어요. 아래 블록 안에 이 클래스의 필드와 메서드를 적어요.`,
      };
    }
    const cleaned = trimmedLine
      .replace(JAVA_MODIFIER_PATTERN, "")
      .replace(/\s*\{?\s*$/, "")
      .replace(/\s*throws\s+[\w,\s.]+$/, "");
    const jm = cleaned.match(
      /^([A-Za-z_]\w*(?:\s*<[^>]+>)?(?:\s*\[\])?)\s+([A-Za-z_]\w*)\s*\(([^)]*)\)\s*$/
    );
    if (jm && jm[2] === word) {
      const typeName = jm[1].replace(/\s*<[^>]+>/, "").replace(/\s*\[\]$/, "");
      if (JAVA_TYPES.has(typeName) || (classes && classes[typeName]) || /^[A-Z]/.test(typeName)) {
        const params = jm[3].trim();
        const pTxt = params ? truncate(params) : "";
        return {
          word,
          type: "함수 정의",
          desc: pTxt
            ? `반환형 ${typeName}, 입력값 (${pTxt}) 자리에 값을 받아 동작하는 메서드 ${word}${josa(word, "을", "를")} 정의하고 있어요.`
            : `반환형 ${typeName}, 입력값 없이 동작하는 메서드 ${word}${josa(word, "을", "를")} 정의하고 있어요.`,
        };
      }
    }
  }

  // ----- 2) 반복 변수 -----
  if (info.isLoopVar) {
    if (info.forStyle === "cstyle") {
      if (/^for\b/.test(trimmedLine)) {
        return {
          word,
          type: "반복 변수",
          desc: `for 반복문의 카운터 변수예요. 초기값 ${truncate(info.iterable || "0")}부터 시작해, 조건이 참인 동안 값을 바꿔가며 반복해요.`,
        };
      }
      let desc = `바로 위 for 반복문의 카운터 변수 ${word}예요. 반복이 한 번 돌 때마다 값이 바뀝니다.`;
      if (/print|printf|System\.out|puts/.test(trimmedLine)) desc += " 지금은 그 값을 화면에 출력하고 있어요.";
      else if (/^return\b/.test(trimmedLine)) desc += " 지금은 그 값을 함수의 결과로 돌려주고 있어요.";
      return { word, type: "반복 변수", desc };
    }
    const itMention = mentionIterable(info.iterable, vars);
    if (/^for\b/.test(trimmedLine)) {
      return {
        word,
        type: "반복 변수",
        desc: `${itMention}에서 값을 하나씩 꺼내 ${word}에 담아 반복해요. 반복이 한 번 돌 때마다 ${word}에 다음 값이 들어가요.`,
      };
    }
    let desc = `바로 위 for 반복문에서 ${itMention}의 값을 하나씩 받는 변수예요.`;
    if (/print|printf|System\.out|puts/.test(trimmedLine)) desc += " 지금은 그 값을 화면에 출력하고 있어요.";
    else if (/^return\b/.test(trimmedLine)) desc += " 지금은 그 값을 함수의 결과로 돌려주고 있어요.";
    return { word, type: "반복 변수", desc };
  }

  // ----- 3) 누적 대입 -----
  const aug = afterInLine.match(/^([+\-*/%])=\s*(.*)$/);
  if (aug) {
    const rhs = aug[2].trim().replace(/;\s*$/, "");
    let addWhat;
    if (vars[rhs] && vars[rhs].isLoopVar) addWhat = `꺼낸 ${rhs}`;
    else if (/^[A-Za-z_]\w*$/.test(rhs)) addWhat = rhs;
    else addWhat = describeValue(rhs, lang) || "값";
    const opVerb = {
      "+": "더해서 전체 합계를 점점 쌓는",
      "-": "빼나가는",
      "*": "곱해 누적하는",
      "/": "나눠 누적하는",
      "%": "나눈 나머지를 누적하는",
    }[aug[1]] || "누적하는";
    const initClause = info.initValue
      ? ` 맨 위에서 ${truncate(info.initValue)}부터 시작해요.`
      : "";
    return {
      word,
      type: "변수(누적)",
      desc: `${word}${josa(word, "은", "는")} 반복이 돌 때마다 ${addWhat}${josa(addWhat, "을", "를")} 계속 ${opVerb} '누적' 변수예요.${initClause}`,
    };
  }

  // ----- 4) 일반 대입 / 선언 -----
  if (nextChar === "=" && afterInLine[1] !== "=") {
    const rhs = afterInLine.slice(1).trim().replace(/;\s*$/, "");
    const declType = typeBeforeWord(beforeInLine, lang);
    const refs = [...new Set(rhs.match(/[A-Za-z_]\w*/g) || [])].filter(
      (t) => vars[t] && !lang.builtins[t] && !lang.keywords[t]
    );
    if (/[+\-*/%]/.test(rhs) && refs.length > 0) {
      return {
        word,
        type: "변수",
        desc: declType
          ? `${declType} 타입의 ${word} 변수를 새로 만들고, 위에서 만든 ${refs.join(", ")}${josa(refs[refs.length - 1], "을", "를")} 가지고 계산한 결과를 담고 있어요.`
          : `위에서 만든 ${refs.join(", ")}${josa(refs[refs.length - 1], "을", "를")} 가지고 계산한 결과를 ${word} 변수에 저장하고 있어요.`,
      };
    }
    const vd = describeValue(rhs, lang);
    return {
      word,
      type: "변수",
      desc: declType
        ? (vd
          ? `${declType} 타입의 ${word} 변수를 새로 만들고, ${vd}${josa(vd, "을", "를")} 담고 있어요.`
          : `${declType} 타입의 ${word} 변수를 새로 만들고 있어요.`)
        : (vd
          ? `${word} 변수에 ${vd}${josa(vd, "을", "를")} 저장하고 있어요.`
          : `${word} 변수에 값을 저장하고 있어요.`),
    };
  }

  // ----- 5) return -----
  if (word === "return") {
    const rhs = trimmedLine.replace(/^return\s*/, "").replace(/;\s*$/, "");
    const vd = describeValue(rhs, lang);
    return {
      word,
      type: "반환문",
      desc: vd
        ? `${vd}${josa(vd, "을", "를")} 계산해서 함수의 최종 결과로 돌려주고, 함수를 끝내요.`
        : "함수의 결과 값을 돌려주고 함수를 끝내요.",
    };
  }

  // ----- 6) 키워드 -----
  if (lang.keywords[word]) return { word, ...lang.keywords[word] };

  // ----- 7) 내장 함수/클래스 -----
  if (lang.builtins[word]) {
    const type = /^[A-Z]/.test(word) ? "객체" : "내장 함수";
    return { word, type, desc: lang.builtins[word] };
  }

  // ----- 8) new 직후의 클래스명 (Java) -----
  if (lang.profile === "java" && /\bnew\s*$/.test(beforeInLine)) {
    return { word, type: "객체 생성", desc: `클래스 ${word}로부터 새 객체(인스턴스)를 만들고 있어요.` };
  }

  // ----- 9) 함수/메서드 호출 (또는 정의 시작) -----
  if (nextChar === "(") {
    // 앞에 자료형이 붙어있으면 '정의 중'으로 해석 (예: int main(, public int add()
    const declTypeBefore = typeBeforeWord(beforeInLine, lang);
    if (declTypeBefore) {
      const what = lang.profile === "java" ? "메서드" : "함수";
      return {
        word,
        type: "함수 정의",
        desc: `반환형 ${declTypeBefore}로 동작하는 새 ${what} ${word}${josa(word, "을", "를")} 정의하고 있어요.`,
      };
    }
    if (funcs[word]) {
      const params = funcs[word].params;
      const pTxt = params.length ? ` (${params.join(", ")}) 자리에 값을 넣어` : "";
      const what = lang.profile === "java" ? "메서드" : "함수";
      return {
        word,
        type: "함수 호출",
        desc: `위에서 직접 정의한 ${what} ${word}${josa(word, "을", "를")}${pTxt} 호출해서 그 결과를 받아와요.`,
      };
    }
    const what = lang.profile === "java" ? "메서드" : "함수";
    return { word, type: "함수 호출", desc: `${word}() ${what}를 호출해 그 기능을 실행해요.` };
  }

  // ----- 10) Python for 줄의 반복 대상 -----
  if (lang.profile === "python" && /^for\b/.test(trimmedLine)) {
    const fm = trimmedLine.match(/^for\s+(.+?)\s+in\s+/);
    const loopVarName = fm ? fm[1].trim() : "변수";
    if (info.initValue) {
      return {
        word,
        type: "식별자/변수",
        desc: `맨 위에서 만든 ${info.valueNounStr} ${word}${josa(word, "이에요", "예요")}. for 반복문이 여기서 값을 하나씩 꺼내 ${loopVarName}에 담아요.`,
      };
    }
    return {
      word,
      type: "식별자/변수",
      desc: `${word}의 값들을 하나씩 꺼내 ${loopVarName}에 담아 반복해요.`,
    };
  }

  // ----- 11) 객체 속성/메서드 접근 -----
  if (nextChar === ".") {
    return {
      word,
      type: "객체",
      desc: `${word}${josa(word, "이", "가")} 가진 기능(메서드)이나 정보(속성)에 접근하고 있어요.`,
    };
  }

  // ----- 12) 인덱싱 -----
  if (nextChar === "[") {
    return {
      word,
      type: "식별자/변수",
      desc: `${word}에서 특정 위치(인덱스)의 값 하나를 꺼내고 있어요.`,
    };
  }

  // ----- 13) 함수 파라미터 -----
  if (info.isParam) {
    const what = lang.profile === "java" ? "메서드" : "함수";
    return {
      word,
      type: "식별자/변수",
      desc: `${what} ${info.ownerFunc}${josa(info.ownerFunc, "이", "가")} 호출될 때 전달받는 입력값 ${word}${josa(word, "이에요", "예요")}. ${what} 안에서 이 값을 가져다 써요.`,
    };
  }

  // ----- 14) 누적 변수를 값으로 사용 -----
  if (info.isAccumulator) {
    return {
      word,
      type: "식별자/변수",
      desc: `반복문에서 값을 쌓아 만든 ${word}의 지금 값을 가져다 쓰고 있어요.`,
    };
  }

  // ----- 15a) 이 줄에서 새로 선언 중 (= 아직 안 친 단계) -----
  const declTypeHere = typeBeforeWord(beforeInLine, lang);
  if (declTypeHere) {
    const isArray = /\[\s*\]/.test(beforeInLine);
    return {
      word,
      type: "변수",
      desc: isArray
        ? `${declTypeHere}[] 타입의 ${word} 배열을 새로 만들고 있어요.`
        : `${declTypeHere} 타입의 ${word} 변수를 새로 만들고 있어요.`,
    };
  }

  // ----- 15b) 위에서 선언한 변수를 값으로 사용 -----
  if (info.initValue) {
    return {
      word,
      type: "식별자/변수",
      desc: `맨 위에서 ${info.valueNounStr}로 만든 ${word}의 값을 가져다 쓰고 있어요.`,
    };
  }
  if ("initValue" in info) {
    return {
      word,
      type: "식별자/변수",
      desc: `위에서 선언한 변수 ${word}의 값을 가져다 쓰고 있어요.`,
    };
  }

  // ----- 16) 사용자 정의 클래스 참조 (Java) -----
  if (classes && classes[word]) {
    return {
      word,
      type: "클래스 정의",
      desc: `위에서 정의한 클래스 ${word}${josa(word, "을", "를")} 가리키고 있어요.`,
    };
  }

  return { word, type: "식별자/변수", desc: `변수 ${word}의 값을 참조해 쓰고 있어요.` };
}

// 문자열 리터럴 내부 문자를 공백으로 치환(길이 보존) — 식별자 오인식 방지
function maskStringsAndComments(src, lang) {
  let s = String(src || "");
  // 블록 주석 /* ... */ (C/Java)
  if (lang.profile === "c" || lang.profile === "java") {
    s = s.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));
    s = s.replace(/\/\/[^\n]*/g, (m) => " ".repeat(m.length));
  } else {
    s = s.replace(/#[^\n]*/g, (m) => " ".repeat(m.length));
  }
  // 문자열/문자 리터럴 (이스케이프 포함)
  s = s.replace(/"(?:[^"\\\n]|\\.)*"/g, (m) => `"${" ".repeat(m.length - 2)}"`);
  s = s.replace(/'(?:[^'\\\n]|\\.)*'/g, (m) => `'${" ".repeat(m.length - 2)}'`);
  return s;
}

function analyzeLastToken(prefix, language) {
  if (!prefix) return null;

  const lang = pickLang(language);
  const masked = maskStringsAndComments(prefix, lang);
  const matches = [...masked.matchAll(/[A-Za-z_][A-Za-z0-9_]*/g)];
  if (matches.length === 0) return null;

  const last = matches[matches.length - 1];
  const lastTouchesCursor = last.index + last[0].length === masked.length;
  const completed = lastTouchesCursor ? matches.slice(0, -1) : matches;
  if (completed.length === 0) return null;

  const m = completed[completed.length - 1];
  const word = m[0];
  const start = m.index;
  const end = m.index + word.length;

  const ctx = buildContext(masked, lang);
  return classify(word, start, end, masked, ctx, lang);
}

const LiveTokenExplainer = ({ text = "", typedText = "", language = "" }) => {
  const info = useMemo(() => {
    const cursor = typedText.length;
    const correctPrefix = text.slice(0, cursor);
    return analyzeLastToken(correctPrefix, language);
  }, [text, typedText, language]);

  return (
    <section className="mt-8">
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-blue-700">
            Live Analysis
          </span>
          <span className="text-sm font-bold text-slate-900">
            방금 완성한 코드 분석
          </span>
        </div>

        {info ? (
          <div
            key={`${info.word}-${info.type}-${info.desc}`}
            className="flex flex-col gap-3 transition-all duration-200 sm:flex-row sm:items-center"
          >
            <div className="flex shrink-0 items-center gap-3">
              <code className="rounded-xl bg-slate-900 px-4 py-2 font-mono text-lg font-bold text-white">
                {info.word}
              </code>
              <span
                className={`rounded-full px-3 py-1 text-xs font-black ${
                  TYPE_STYLES[info.type] || fallbackStyle
                }`}
              >
                {info.type}
              </span>
            </div>
            <p className="leading-relaxed text-slate-600">{info.desc}</p>
          </div>
        ) : (
          <p className="text-slate-400">
            타이핑을 시작하면, 입력한 만큼에 맞춰 방금 완성한 단어가
            변수·함수·조건문 중 무엇인지 한 줄 설명과 함께 여기에 표시됩니다.
          </p>
        )}
      </div>
    </section>
  );
};

export default LiveTokenExplainer;
