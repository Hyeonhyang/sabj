'use client';

import { useState } from 'react';
import { Player, TIER_OPTIONS } from '@/lib/tiers';

export default function Home() {
  const [rules, setRules] = useState('');
  const [playerInput, setPlayerInput] = useState('');
  const [players, setPlayers] = useState<Player[]>([]);
  const [team1, setTeam1] = useState<Player[]>(Array(6).fill(null));
  const [team2, setTeam2] = useState<Player[]>(Array(6).fill(null));
  const [waitingList, setWaitingList] = useState<Player[]>([]);

  // 텍스트 입력에서 선수 파싱
  const handleParseInput = () => {
    const names = playerInput.trim().split(/\s+/).filter(Boolean);
    const newPlayers: Player[] = names.map((name) => ({
      id: `${Date.now()}-${Math.random()}`,
      name,
      tier: '',
    }));
    setPlayers(newPlayers);
  };

  // 티어 변경
  const handleTierChange = (playerId: string, tier: string) => {
    setPlayers((prev) =>
      prev.map((p) => (p.id === playerId ? { ...p, tier } : p))
    );
  };

  // 선수 체크/체크해제
  const togglePlayerSelection = (playerId: string) => {
    const player = players.find((p) => p.id === playerId);
    if (!player) return;

    // 이미 웨이팅 리스트에 있으면 제거
    const inWaiting = waitingList.find((p) => p.id === playerId);
    if (inWaiting) {
      setWaitingList((prev) => prev.filter((p) => p.id !== playerId));
    } else {
      setWaitingList((prev) => [...prev, player]);
    }
  };

  // 단순 배정 (자동으로 1팀, 2팀에 균등하게 배치)
  const handleSimpleAssign = () => {
    const selected = [...waitingList];
    const newTeam1 = [...team1];
    const newTeam2 = [...team2];

    let team1Index = 0;
    let team2Index = 0;
    let currentTeam = 1;

    for (const player of selected) {
      if (currentTeam === 1) {
        // 1팀에 빈 자리 찾기
        while (team1Index < 6 && newTeam1[team1Index] !== null) team1Index++;
        if (team1Index < 6) {
          newTeam1[team1Index] = player;
          team1Index++;
        }
        currentTeam = 2;
      } else {
        // 2팀에 빈 자리 찾기
        while (team2Index < 6 && newTeam2[team2Index] !== null) team2Index++;
        if (team2Index < 6) {
          newTeam2[team2Index] = player;
          team2Index++;
        }
        currentTeam = 1;
      }
    }

    setTeam1(newTeam1);
    setTeam2(newTeam2);
    setWaitingList([]);
  };

  // 팀 초기화
  const handleResetTeams = () => {
    setTeam1(Array(6).fill(null));
    setTeam2(Array(6).fill(null));
    setWaitingList([]);
  };

  // 선수 제거
  const removeFromTeam = (teamNum: 1 | 2, index: number) => {
    if (teamNum === 1) {
      setTeam1((prev) => {
        const newTeam = [...prev];
        newTeam[index] = null;
        return newTeam;
      });
    } else {
      setTeam2((prev) => {
        const newTeam = [...prev];
        newTeam[index] = null;
        return newTeam;
      });
    }
  };

  return (
    <div className="min-h-screen bg-pink-50 p-4 sm:p-8">
      <div className="max-w-7xl mx-auto">
        {/* 헤더 */}
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-pink-900">시참대내</h1>
          <div className="text-sm text-pink-700">제작자 - Hanayuki</div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 왼쪽: 내전 룰 + 참가자 명단 */}
          <div className="space-y-6">
            {/* 내전 룰 */}
            <div className="bg-white rounded-lg border-2 border-pink-200 p-4">
              <h2 className="text-lg font-bold text-pink-900 mb-3">내전 룰</h2>
              <textarea
                className="w-full h-32 p-3 border-2 border-pink-100 rounded-lg resize-none focus:outline-none focus:border-pink-300"
                placeholder="내전 규칙을 입력하세요..."
                value={rules}
                onChange={(e) => setRules(e.target.value)}
                maxLength={300}
              />
              <div className="text-right text-sm text-pink-600 mt-1">
                {rules.length} / 300자
              </div>
            </div>

            {/* 참가자 명단 */}
            <div className="bg-white rounded-lg border-2 border-pink-200 p-4">
              <div className="flex justify-between items-center mb-3">
                <h2 className="text-lg font-bold text-pink-900">참가자 명단</h2>
                <div className="text-sm text-pink-700">
                  선택 인원 {waitingList.length} / 12명
                </div>
              </div>

              {/* 선수 입력 */}
              <div className="mb-4">
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    className="flex-1 p-2 border-2 border-pink-100 rounded-lg focus:outline-none focus:border-pink-300"
                    placeholder="띄어쓰기로 구분해서 이름 입력 (예: 한승 이삼)"
                    value={playerInput}
                    onChange={(e) => setPlayerInput(e.target.value)}
                  />
                  <button
                    onClick={handleParseInput}
                    className="px-4 py-2 bg-pink-500 text-white rounded-lg hover:bg-pink-600 font-medium"
                  >
                    추가
                  </button>
                </div>
              </div>

              {/* 선수 목록 */}
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {players.map((player) => {
                  const isSelected = waitingList.some((p) => p.id === player.id);
                  return (
                    <div
                      key={player.id}
                      className="flex items-center gap-3 p-2 bg-pink-50 rounded-lg"
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => togglePlayerSelection(player.id)}
                        className="w-5 h-5 accent-pink-500"
                      />
                      <div className="flex-1 font-medium text-pink-900">
                        {player.name}
                      </div>
                      <select
                        value={player.tier}
                        onChange={(e) =>
                          handleTierChange(player.id, e.target.value)
                        }
                        className="px-3 py-1 border-2 border-pink-200 rounded-lg text-sm focus:outline-none focus:border-pink-400"
                      >
                        {TIER_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                })}
              </div>

              {/* 배정 버튼 */}
              <div className="mt-4 flex gap-2">
                <button
                  onClick={handleSimpleAssign}
                  className="flex-1 py-2 bg-pink-500 text-white rounded-lg hover:bg-pink-600 font-medium"
                  disabled={waitingList.length === 0}
                >
                  단순 배정
                </button>
                <button
                  onClick={handleResetTeams}
                  className="px-4 py-2 bg-pink-300 text-pink-900 rounded-lg hover:bg-pink-400 font-medium"
                >
                  초기화
                </button>
              </div>
            </div>
          </div>

          {/* 오른쪽: 팀 배정 */}
          <div className="space-y-6">
            <div className="bg-white rounded-lg border-2 border-pink-200 p-4">
              <div className="flex items-center gap-4 mb-4">
                <h2 className="text-lg font-bold text-pink-900">팀 배정</h2>
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2">
                    <input type="radio" name="mode" value="simple" defaultChecked className="accent-pink-500" />
                    <span className="text-sm text-pink-900">단순 배정</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input type="radio" name="mode" value="manual" className="accent-pink-500" />
                    <span className="text-sm text-pink-900">작업 안함</span>
                  </label>
                </div>
              </div>

              {/* 팀 그리드 */}
              <div className="grid grid-cols-2 gap-4">
                {/* 1팀 (드군) */}
                <div>
                  <h3 className="text-center font-bold text-pink-900 mb-2 pb-2 border-b-2 border-pink-200">
                    1팀 (드군)
                    <div className="text-xs text-pink-600 font-normal mt-1">
                      {team1.filter((p) => p !== null).length} / 6명
                    </div>
                  </h3>
                  <div className="space-y-2">
                    {team1.map((player, idx) => (
                      <div
                        key={idx}
                        className="p-3 bg-pink-50 rounded-lg border border-pink-200 min-h-[60px] flex items-center justify-between"
                      >
                        {player ? (
                          <>
                            <div>
                              <div className="font-medium text-pink-900">
                                {player.name}
                              </div>
                              {player.tier && (
                                <div className="text-xs text-pink-600">
                                  {player.tier}
                                </div>
                              )}
                            </div>
                            <button
                              onClick={() => removeFromTeam(1, idx)}
                              className="text-pink-400 hover:text-pink-600"
                            >
                              ✕
                            </button>
                          </>
                        ) : (
                          <div className="text-pink-300 text-sm">빈 자리</div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* 2팀 (므방) */}
                <div>
                  <h3 className="text-center font-bold text-pink-900 mb-2 pb-2 border-b-2 border-pink-200">
                    2팀 (므방)
                    <div className="text-xs text-pink-600 font-normal mt-1">
                      {team2.filter((p) => p !== null).length} / 6명
                    </div>
                  </h3>
                  <div className="space-y-2">
                    {team2.map((player, idx) => (
                      <div
                        key={idx}
                        className="p-3 bg-pink-50 rounded-lg border border-pink-200 min-h-[60px] flex items-center justify-between"
                      >
                        {player ? (
                          <>
                            <div>
                              <div className="font-medium text-pink-900">
                                {player.name}
                              </div>
                              {player.tier && (
                                <div className="text-xs text-pink-600">
                                  {player.tier}
                                </div>
                              )}
                            </div>
                            <button
                              onClick={() => removeFromTeam(2, idx)}
                              className="text-pink-400 hover:text-pink-600"
                            >
                              ✕
                            </button>
                          </>
                        ) : (
                          <div className="text-pink-300 text-sm">빈 자리</div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-4 text-xs text-pink-600 text-center">
                * 선수 4명 이상 6명 이하만 라운드 배정이 가능합니다. 선수 2명, 라운드 6명입니다.
              </div>
            </div>

            {/* 대기 명단 */}
            <div className="bg-white rounded-lg border-2 border-pink-200 p-4">
              <div className="flex justify-between items-center mb-3">
                <h2 className="text-lg font-bold text-pink-900">대기 명단</h2>
                <div className="text-sm text-pink-700">0명</div>
              </div>
              <div className="text-pink-400 text-sm text-center py-4">
                대기 중인 선수가 없습니다
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
