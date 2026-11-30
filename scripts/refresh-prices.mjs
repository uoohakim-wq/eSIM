// ── 국내 eSIM 판매처 가격 자동 수집 (GitHub Actions에서 3시간마다 실행) ──────────
// 대상: 로밍도깨비(공개 상품 JSON), 도시락eSIM(상품 목록 페이지에 포함된 상품 데이터), 말톡(상품 옵션 가격)
// 원칙: 공개된 일본 상품 페이지·데이터만, 판매처당 실행 1회. 수집 실패·이상값이면 이전 값을 그대로 유지.
// 결과: src/data/auto/esim-prices.json (사이트가 빌드 시 읽음)
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = resolve(ROOT, "src/data/auto/esim-prices.json");
const UA = "Mozilla/5.0 (compatible; SerotravelPriceBot/1.0; +https://serotravel.co.kr)";
const MAX_DAYS = 30;

const nowKst = () => {
  const d = new Date(Date.now() + 9 * 3600 * 1000);
  return d.toISOString().slice(0, 16).replace("T", " "); // "YYYY-MM-DD HH:MM" (KST)
};

async function fetchText(url, init = {}) {
  const res = await fetch(url, { ...init, headers: { "User-Agent": UA, ...(init.headers ?? {}) }, signal: AbortSignal.timeout(30000) });
  if (!res.ok) throw new Error(`${url} → HTTP ${res.status}`);
  return res.text();
}

const gbFromMb = (mb) => Math.round((mb / 1024) * 10) / 10;

function networksFrom(text) {
  const t = text.toLowerCase();
  const n = [];
  if (/docomo|도코모/.test(t)) n.push("docomo");
  if (/softbank|softbnak|소프트뱅크/.test(t)) n.push("softbank");
  if (/kddi/.test(t)) n.push("kddi");
  return n;
}

function dataLabel(data) {
  if (data.kind === "unlimited") return "완전 무제한";
  if (data.kind === "daily") return `매일 ${data.gb}GB`;
  return `총 ${data.gb}GB`;
}

// ── 로밍도깨비 ──
async function collectRokebi() {
  const json = JSON.parse(await fetchText("https://www.rokebi.com/kr/api/rokebi/config/allprod?_format=json"));
  const plans = [];
  for (const p of json) {
    if (!/^JP-/.test(p.sku) || p.tpe !== "esim_product") continue;
    if (/test|-te\d/i.test(p.sku) || /증정/.test(p.tt)) continue; // 테스트·증정 상품 제외
    const days = Number(p.dys);
    const price = Number(String(p.pr).replace(/\D/g, ""));
    const list = Number(String(p.lpr).replace(/\D/g, "")) || price;
    const vol = Number(p.vol);
    if (!days || days > MAX_DAYS || !price) continue;
    const unlimited = /완전 무제한/.test(p.dsc ?? "") || vol >= 1024000;
    const data = unlimited
      ? { kind: "unlimited", note: null }
      : p.da === "total"
        ? { kind: "total", gb: gbFromMb(vol) }
        : { kind: "daily", gb: gbFromMb(vol), afterCap: Number(p.fup) > 0 ? `${p.fup}kbps` : null };
    const local = /로컬/.test(p.tt);
    const networks = networksFrom(p.tt + (p.sku.startsWith("JP-MJ") ? " kddi" : ""));
    const label = `${local ? "로컬 " : ""}${networks.length === 1 ? { docomo: "도코모 ", softbank: "소프트뱅크 ", kddi: "KDDI " }[networks[0]] : ""}${dataLabel(data)}`;
    plans.push({
      provider: "로밍도깨비",
      seriesKey: `rokebi-${label}`,
      label,
      days,
      data,
      networks,
      hotspot: null,
      priceKRW: price,
      listKRW: list,
      url: "https://www.rokebi.com/store", // 상품별 주소가 없는 앱형 스토어
      sourceName: p.tt,
    });
  }
  return plans;
}

// ── 도시락eSIM ──
const DOSIRAK_TYPE = { 4301001: "daily", 4301002: "total", 4301003: "unlimited" };
async function collectDosirak() {
  const html = (await fetchText("https://dosirakesim.com/Product/List?cId=JPN")).replace(/\\"/g, '"');
  const re = /\{"seq":"[^"]*","code":"(\d+)","name":"([^"]+)","basePrice":(\d+),"price":(\d+),"discountRate":\d+,"dataType":"(\d+)","useDay":(\d+),"dataProvideRealValue":(\d+)[^{}]*?"networkType":"(\d+)","hotSpotTethering":"([YN])"[^{}]*?"agencyInfo":\[([^\]]*)\]\}/g;
  const plans = [];
  const seen = new Set();
  for (const m of html.matchAll(re)) {
    const [, code, name, base, price, type, day, value, net, hs, agencies] = m;
    if (seen.has(code)) continue;
    seen.add(code);
    const days = Number(day);
    if (!days || days > MAX_DAYS) continue;
    const kind = DOSIRAK_TYPE[type];
    if (!kind) continue;
    const data =
      kind === "unlimited"
        ? { kind, note: null }
        : kind === "total"
          ? { kind, gb: gbFromMb(Number(value)) }
          : { kind, gb: gbFromMb(Number(value)), afterCap: null };
    const networks = networksFrom(agencies);
    const local = net === "4601002";
    const label = `${local ? "로컬 " : ""}${networks.length === 1 ? { docomo: "도코모 ", softbank: "소프트뱅크 ", kddi: "KDDI " }[networks[0]] : ""}${dataLabel(data)}`;
    plans.push({
      provider: "도시락eSIM",
      seriesKey: `dosirak-${label}`,
      label,
      days,
      data,
      networks,
      hotspot: hs === "Y",
      priceKRW: Number(price),
      listKRW: Number(base),
      url: `https://dosirakesim.com/Product/Detail/1/${code}`, // 해당 상품 상세로 바로 연결
      sourceName: name,
    });
  }
  return plans;
}

// ── 말톡 (상품 옵션: 데이터 종류 → 일수별 추가 금액) ──
const MAALTALK_GOODS = "1000000265";
async function collectMaaltalk() {
  const view = await fetchText(`https://store.maaltalk.com/goods/goods_view.php?goodsNo=${MAALTALK_GOODS}`);
  const base = Number(view.match(/name="set_goods_price" value="(\d+)"/)?.[1]);
  if (!base) throw new Error("말톡 기본가를 찾지 못함");
  const post = async (values, key) => {
    const body = new URLSearchParams({ mode: "option_select", optionKey: String(key), goodsNo: MAALTALK_GOODS });
    for (const v of values) body.append("optionVal[]", v);
    const text = await fetchText("https://store.maaltalk.com/goods/goods_ps.php", {
      method: "POST",
      body,
      headers: { "X-Requested-With": "XMLHttpRequest", "Content-Type": "application/x-www-form-urlencoded" },
    });
    return JSON.parse(text);
  };
  const types = (await post([""], 0)).nextOption ?? [];
  const plans = [];
  for (const type of types) {
    const res = await post(["", type], 1);
    const names = res.nextOption ?? [];
    const adds = res.optionPrice ?? [];
    const sellable = res.optionSellFl ?? [];
    const unlimited = /무제한/.test(type);
    const gbMatch = type.match(/(\d+)\s*(GB|MB)/i);
    const gb = gbMatch ? (gbMatch[2].toUpperCase() === "MB" ? Number(gbMatch[1]) / 1024 : Number(gbMatch[1])) : null;
    if (!unlimited && gb === null) continue;
    const data = unlimited ? { kind: "unlimited", note: null } : { kind: "daily", gb: Math.round(gb * 10) / 10, afterCap: null };
    const networks = networksFrom(type);
    const label = `${/5G/i.test(type) ? "5G " : ""}${networks.length === 1 ? { docomo: "도코모 ", softbank: "소프트뱅크 ", kddi: "KDDI " }[networks[0]] : ""}${dataLabel(data)}`;
    names.forEach((n, i) => {
      if (sellable[i] && sellable[i] !== "y") return;
      // 일수 표기가 옵션마다 다름: "_01일", "1일무제한", "01일1GB" → 코드(점 앞) 제외 후 첫 "N일"
      const days = Number(n.split(".").pop()?.match(/(\d+)일/)?.[1]);
      if (!days || days > MAX_DAYS) return;
      const price = base + Math.round(Number(adds[i] ?? 0));
      plans.push({
        provider: "말톡",
        seriesKey: `maaltalk-${label}`,
        label,
        days,
        data,
        networks,
        hotspot: null,
        priceKRW: price,
        listKRW: price,
        url: `https://store.maaltalk.com/goods/goods_view.php?goodsNo=${MAALTALK_GOODS}`,
        sourceName: `${type} ${days}일 (옵션 선택)`,
      });
    });
  }
  return plans;
}

// 같은 시리즈·같은 일수는 가장 싼 1개만
function dedupe(plans) {
  const best = new Map();
  for (const p of plans) {
    const key = `${p.seriesKey}|${p.days}`;
    const cur = best.get(key);
    if (!cur || p.priceKRW < cur.priceKRW) best.set(key, p);
  }
  // 실행 환경(로케일)과 무관하게 같은 순서 → 가격이 그대로면 파일 변경 최소화
  const byCodePoint = (x, y) => (x < y ? -1 : x > y ? 1 : 0);
  return [...best.values()].sort((a, b) => byCodePoint(a.seriesKey, b.seriesKey) || a.days - b.days);
}

// 이상값 방어: 요금제 수가 이전의 절반 미만으로 줄거나, 겹치는 요금제 중 30% 이상이 50% 넘게 변하면 수집 결과를 버림
function looksSane(prev, next) {
  if (!next.length) return "요금제 0개";
  if (prev?.length && next.length < prev.length * 0.5) return `요금제 수 급감 (${prev.length} → ${next.length})`;
  if (prev?.length) {
    const prevMap = new Map(prev.map((p) => [`${p.seriesKey}|${p.days}`, p.priceKRW]));
    const both = next.filter((p) => prevMap.has(`${p.seriesKey}|${p.days}`));
    const jumps = both.filter((p) => Math.abs(p.priceKRW - prevMap.get(`${p.seriesKey}|${p.days}`)) / prevMap.get(`${p.seriesKey}|${p.days}`) > 0.5);
    if (both.length >= 10 && jumps.length / both.length > 0.3) return `가격 급변 ${jumps.length}/${both.length}`;
  }
  return null;
}

const SOURCES = { rokebi: collectRokebi, dosirak: collectDosirak, maaltalk: collectMaaltalk };

let previous = { sources: {} };
try {
  previous = JSON.parse(readFileSync(OUT, "utf8"));
} catch {
  // 첫 실행
}

const result = { generatedAt: nowKst(), sources: {} };
let failures = 0;
for (const [name, collect] of Object.entries(SOURCES)) {
  const prev = previous.sources?.[name];
  try {
    const plans = dedupe(await collect());
    const problem = looksSane(prev?.plans, plans);
    if (problem) throw new Error(problem);
    result.sources[name] = { status: "ok", fetchedAt: nowKst(), plans };
    console.log(`[${name}] ok · 요금제 ${plans.length}개`);
  } catch (err) {
    failures++;
    console.error(`[${name}] 실패: ${err.message} → 이전 값 유지`);
    result.sources[name] = prev ? { ...prev, status: "stale", lastError: err.message } : { status: "failed", fetchedAt: null, plans: [], lastError: err.message };
  }
}

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, JSON.stringify(result, null, 1) + "\n");
console.log(`저장: ${OUT}`);
if (failures === Object.keys(SOURCES).length) process.exitCode = 1;
