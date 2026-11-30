"use client";

import { useState } from "react";
import { CityData, TELECOM_RATES, AFFILIATE_LINKS } from "@/data/japanData";

interface Props {
  city: CityData;
  initialDays: number;
}

export default function TravelCalculator({ city, initialDays }: Props) {
  const [days, setDays] = useState(initialDays);
  const [people, setPeople] = useState(2);
  const [noEsimSupport, setNoEsimSupport] = useState(false);

  // 1. 통신비 3자 비교 계산
  const roamingTotal = TELECOM_RATES.roamingDailyPerPerson * days * people;
  const esimTotal = TELECOM_RATES.esimDailyPerPerson * days * people;
  const wifiTotal = TELECOM_RATES.pocketWifiDailyTotal * days;

  const bestTelecom = noEsimSupport
    ? wifiTotal < roamingTotal
      ? { name: "포켓 와이파이", cost: wifiTotal, link: AFFILIATE_LINKS.pocketWifi }
      : { name: "통신사 로밍", cost: roamingTotal, link: "#" }
    : wifiTotal < esimTotal
      ? { name: "포켓 와이파이 (인원 분할 최저가)", cost: wifiTotal, link: AFFILIATE_LINKS.pocketWifi }
      : { name: "일본 eSIM (최저가)", cost: esimTotal, link: AFFILIATE_LINKS.esimGlobal };

  const telecomSaved = Math.max(0, roamingTotal - bestTelecom.cost);

  // 2. 이동비 2자 비교 계산 (대중교통 vs 렌터카)
  const transitTotal = city.transitDailyPerPerson * days * people;
  const rentalTotal = city.rentalCarDailyTotal * days;
  const isRentalCheaper = rentalTotal < transitTotal;

  const bestTransport = isRentalCheaper
    ? { name: "렌터카 (인원 분할 유리)", cost: rentalTotal, link: AFFILIATE_LINKS.rentalCar }
    : { name: "공항철도 · 교통패스", cost: transitTotal, link: AFFILIATE_LINKS.transitPass };

  const transportSaved = Math.abs(transitTotal - rentalTotal);
  const totalSaved = telecomSaved + transportSaved;

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 border border-gray-100 space-y-6">
      {/* 입력 컨트롤 */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            여행 기간: <span className="text-blue-600">{days}일 ({days - 1}박 {days}일)</span>
          </label>
          <input
            type="range"
            min={2}
            max={14}
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            className="w-full accent-blue-600"
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            여행 인원: <span className="text-blue-600">{people}명</span>
          </label>
          <input
            type="range"
            min={1}
            max={6}
            value={people}
            onChange={(e) => setPeople(Number(e.target.value))}
            className="w-full accent-blue-600"
          />
        </div>
      </div>

      <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
        <input
          type="checkbox"
          checked={noEsimSupport}
          onChange={(e) => setNoEsimSupport(e.target.checked)}
          className="rounded"
        />
        eSIM 미지원 구형 휴대폰이 포함되어 있습니다
      </label>

      {/* 총 절약 금액 배너 */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-center">
        <p className="text-sm text-blue-800 font-medium">
          {city.name} {days}일 · {people}명 기준 최적 조합 선택 시
        </p>
        <p className="text-2xl font-extrabold text-blue-700 mt-1">
          약 {totalSaved.toLocaleString()}원 절약
        </p>
      </div>

      {/* 1. 통신비 비교 카드 */}
      <div className="space-y-3">
        <h2 className="text-lg font-bold text-gray-900">1. 통신비 비교 (로밍 vs eSIM vs 포켓와이파이)</h2>
        <div className="grid grid-cols-3 gap-2 text-center text-sm">
          <div className="p-3 rounded-lg bg-gray-50">
            <div className="text-gray-500">통신사 로밍</div>
            <div className="font-bold line-through text-gray-400">{roamingTotal.toLocaleString()}원</div>
          </div>
          <div className={`p-3 rounded-lg ${!noEsimSupport && esimTotal <= wifiTotal ? "bg-green-50 border-2 border-green-500" : "bg-gray-50"}`}>
            <div className="text-gray-700 font-medium">일본 eSIM</div>
            <div className="font-bold text-gray-900">{noEsimSupport ? "미지원" : `${esimTotal.toLocaleString()}원`}</div>
          </div>
          <div className={`p-3 rounded-lg ${wifiTotal < esimTotal || noEsimSupport ? "bg-green-50 border-2 border-green-500" : "bg-gray-50"}`}>
            <div className="text-gray-700 font-medium">포켓 와이파이</div>
            <div className="font-bold text-gray-900">{wifiTotal.toLocaleString()}원</div>
          </div>
        </div>
        <a
          href={bestTelecom.link}
          target="_blank"
          rel="noopener noreferrer nofollow sponsored"
          className="block w-full text-center bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition"
        >
          {bestTelecom.name} 최저가 확인하기 →
        </a>
      </div>

      {/* 2. 이동비 비교 카드 */}
      <div className="space-y-3 pt-4 border-t border-gray-200">
        <h2 className="text-lg font-bold text-gray-900">2. 현지 이동비 비교 (교통패스 vs 렌터카)</h2>
        <div className="grid grid-cols-2 gap-3 text-center text-sm">
          <div className={`p-3 rounded-lg ${!isRentalCheaper ? "bg-green-50 border-2 border-green-500" : "bg-gray-50"}`}>
            <div className="text-gray-700 font-medium">대중교통 · 공항철도</div>
            <div className="font-bold text-gray-900">약 {transitTotal.toLocaleString()}원</div>
          </div>
          <div className={`p-3 rounded-lg ${isRentalCheaper ? "bg-green-50 border-2 border-green-500" : "bg-gray-50"}`}>
            <div className="text-gray-700 font-medium">렌터카 ({people}인 분할)</div>
            <div className="font-bold text-gray-900">약 {rentalTotal.toLocaleString()}원</div>
          </div>
        </div>
        <a
          href={bestTransport.link}
          target="_blank"
          rel="noopener noreferrer nofollow sponsored"
          className="block w-full text-center bg-gray-900 hover:bg-black text-white font-bold py-3 rounded-xl transition"
        >
          {city.name} {bestTransport.name} 최저가 보기 →
        </a>
      </div>

      <p className="text-xs text-gray-400 text-center">
        ※ 평균 시세 기반 추정치이며 최종 결제 금액은 예약 시점 판매처 기준입니다. 제휴 링크를 통해 소정의 수수료를 받을 수 있습니다.
      </p>
    </div>
  );
}
