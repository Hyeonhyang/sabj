'use client';

import { useState, useEffect } from 'react';
import { Player, TIER_OPTIONS, POSITION_OPTIONS } from '@/lib/tiers';

export default function Home() {
  const [rules, setRules] = useState('');
  const [playerInput, setPlayerInput] = useState('');
  const [players, setPlayers] = useState<Player[]>([]);
  const [manualOrder, setManualOrder] = useState<string[]>([]);
  const [team1, setTeam1] = useState<(Player | null)[]>(Array(6).fill(null));
  const [team2, setTeam2] = useState<(Player | null)[]>(Array(6).fill(null));
  const [team1Leader, setTeam1Leader] = useState<Player | null>(null);
  const [team2Leader, setTeam2Leader] = useState<Player | null>(null);
  const [team1Name, setTeam1Name] = useState('드곤');
  const [team2Name, setTeam2Name] = useState('프방');
  const [serverSelect, setServerSelect] = useState('클랜');
  const [isAssigning, setIsAssigning] = useState(false);
  const [availablePlayers, setAvailablePlayers] = useState<Player[]>([]);
  const [waitingInput, setWaitingInput] = useState('');
  const [waitingPlayers, setWaitingPlayers] = useState<Player[]>([]);
  const [swapMode, setSwapMode] = useState(false);
  const [firstSwapId, setFirstSwapId] = useState<string | null>(null);
  const [selectedPlayerId, setSelectedPlayerId] = useState<string | null>(null);

  useEffect(() => {
    const savedRules = localStorage.getItem('sabjRules');
    if (savedRules) {
      setRules(savedRules);
    }
  }, []);

  useEffect(() => {
    if (rules) {
      localStorage.setItem('sabjRules', rules);
    }
  }, [rules]);

  useEffect(() => {
    const names = playerInput.trim().split(/\s+/).filter(Boolean);
    const limitedNames = names.slice(0, 12);
    const newPlayers: Player[] = limitedNames.map((name, index) => ({
      id: `${name}-${index}`,
      name,
      tier: '',
      position: '라플',
    }));
    setPlayers(newPlayers);
    setManualOrder(newPlayers.map((p) => p.id));
  }, [playerInput]);

  useEffect(() => {
    const names = waitingInput.trim().split(/\s+/).filter(Boolean);
    const newWaiting: Player[] = names.map((name, index) => ({
      id: `waiting-${name}-${index}`,
      name,
      tier: '',
      position: '라플',
    }));
    setWaitingPlayers(newWaiting);
  }, [waitingInput]);

  const getTierScore = (tier: string): number => {
    if (!tier) return 999;
    const tierNum = parseFloat(tier.replace(/[^0-9.]/g, ''));
    const tierSub = tier.includes('상') ? 0 : tier.includes('중') ? 0.33 : tier.includes('하') ? 0.66 : 0;
    return tierNum + tierSub;
  };

  const sortByTier = () => {
    const sorted = [...players].sort((a, b) => {
      const scoreA = getTierScore(a.tier);
      const scoreB = getTierScore(b.tier);
      return scoreA - scoreB;
    });
    setManualOrder(sorted.map((p) => p.id));
  };

  const handleSwapClick = (playerId: string) => {
    if (!swapMode) {
      setSwapMode(true);
      setFirstSwapId(playerId);
    } else {
      if (firstSwapId && firstSwapId !== playerId) {
        setManualOrder((items) => {
          const index1 = items.indexOf(firstSwapId);
          const index2 = items.indexOf(playerId);
          if (index1 === -1 || index2 === -1) return items;
          const newItems = [...items];
          [newItems[index1], newItems[index2]] = [newItems[index2], newItems[index1]];
          return newItems;
        });
      }
      setSwapMode(false);
      setFirstSwapId(null);
    }
  };

  const orderedPlayers = manualOrder
    .map((id) => players.find((p) => p.id === id))
    .filter((p): p is Player => p !== undefined);

  const sniperPlayers = orderedPlayers.filter((p) => p.position === '스나');
  const riflePlayers = orderedPlayers.filter((p) => p.position === '라플');

  const sortedAvailablePlayers = [...availablePlayers].sort((a, b) => {
    const scoreA = getTierScore(a.tier);
    const scoreB = getTierScore(b.tier);
    return scoreA - scoreB;
  });
  const availableSnipers = sortedAvailablePlayers.filter((p) => p.position === '스나');
  const availableRifles = sortedAvailablePlayers.filter((p) => p.position === '라플');

  const handleTierChange = (playerId: string, tier: string) => {
    setPlayers((prev) => prev.map((p) => (p.id === playerId ? { ...p, tier } : p)));
  };

  const handlePositionChange = (playerId: string, position: string) => {
    setPlayers((prev) => prev.map((p) => (p.id === playerId ? { ...p, position } : p)));
  };

  const handleLeaderSelect = (player: Player) => {
    if (team1Leader?.id === player.id) {
      setTeam1Leader(null);
      return;
    }
    if (team2Leader?.id === player.id) {
      setTeam2Leader(null);
      return;
    }
    if (!team1Leader) {
      setTeam1Leader(player);
    } else if (!team2Leader) {
      setTeam2Leader(player);
    }
  };

  const handleTeamAssign = () => {
    if (players.length !== 12) {
      alert('12명을 모두 입력해주세요!');
      return;
    }
    if (!team1Leader || !team2Leader) {
      alert('팀장 2명을 선택해주세요!');
      return;
    }
    const sniperCount = players.filter((p) => p.position === '스나').length;
    if (sniperCount > 4) {
      alert('스나는 최대 4명까지만 가능합니다!');
      return;
    }
    setTeam1([team1Leader, null, null, null, null, null]);
    setTeam2([team2Leader, null, null, null, null, null]);
    const otherPlayers = players.filter((p) => p.id !== team1Leader.id && p.id !== team2Leader.id);
    setAvailablePlayers(otherPlayers);
    setIsAssigning(true);
  };

  const addPlayerToTeam = (player: Player, teamNum: 1 | 2) => {
    if (teamNum === 1) {
      const emptyIndex = team1.findIndex((p) => p === null);
      if (emptyIndex !== -1) {
        const newTeam = [...team1];
        newTeam[emptyIndex] = player;
        setTeam1(newTeam);
        setAvailablePlayers((prev) => prev.filter((p) => p.id !== player.id));
        setSelectedPlayerId(null); // 선택 해제
      }
    } else {
      const emptyIndex = team2.findIndex((p) => p === null);
      if (emptyIndex !== -1) {
        const newTeam = [...team2];
        newTeam[emptyIndex] = player;
        setTeam2(newTeam);
        setAvailablePlayers((prev) => prev.filter((p) => p.id !== player.id));
        setSelectedPlayerId(null); // 선택 해제
      }
    }
  };

  const handleResetTeams = () => {
    setTeam1(Array(6).fill(null));
    setTeam2(Array(6).fill(null));
    setTeam1Leader(null);
    setTeam2Leader(null);
    setIsAssigning(false);
    setAvailablePlayers([]);
  };

  const removeFromTeam = (teamNum: 1 | 2, index: number) => {
    if (teamNum === 1) {
      const player = team1[index];
      if (player && index !== 0) {
        setTeam1((prev) => {
          const newTeam = [...prev];
          newTeam[index] = null;
          return newTeam;
        });
        setAvailablePlayers((prev) => [...prev, player]);
      }
    } else {
      const player = team2[index];
      if (player && index !== 0) {
        setTeam2((prev) => {
          const newTeam = [...prev];
          newTeam[index] = null;
          return newTeam;
        });
        setAvailablePlayers((prev) => [...prev, player]);
      }
    }
  };

  return (
    <div className="min-h-screen bg-pink-50 p-4 sm:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-pink-900">시참대내</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-6">
            <div className="bg-white rounded-lg border-2 border-pink-200 p-4">
              <h2 className="text-lg font-bold text-pink-900 mb-3">내전 룰</h2>
              <textarea
                className="w-full h-32 p-3 border-2 border-pink-100 rounded-lg resize-none focus:outline-none focus:border-pink-300"
                placeholder="내전 규칙을 입력하세요..."
                value={rules}
                onChange={(e) => setRules(e.target.value)}
                maxLength={300}
              />
              <div className="text-right text-sm text-pink-600 mt-1">{rules.length} / 300자</div>
            </div>

            <div className="bg-white rounded-lg border-2 border-pink-200 p-4">
              <div className="flex justify-between items-center mb-3">
                <h2 className="text-lg font-bold text-pink-900">참가자 명단</h2>
                <div className="text-sm text-pink-700">
                  {players.length} / 12명
                  {players.filter((p) => p.position === '스나').length > 0 && (
                    <span className="ml-2">(스나: {players.filter((p) => p.position === '스나').length}/4)</span>
                  )}
                </div>
              </div>

              <div className="mb-4">
                <input
                  type="text"
                  className="w-full p-2 border-2 border-pink-100 rounded-lg focus:outline-none focus:border-pink-300"
                  placeholder="띄어쓰기로 구분해서 이름 입력"
                  value={playerInput}
                  onChange={(e) => setPlayerInput(e.target.value)}
                />
                {players.length >= 12 && (
                  <div className="text-xs text-pink-600 mt-1">12명이 모두 입력되었습니다 (수정은 가능합니다)</div>
                )}
              </div>

              <div className="space-y-3">
                <div className="flex justify-end gap-2">
                  <button
                    onClick={() => {
                      setSwapMode(!swapMode);
                      setFirstSwapId(null);
                    }}
                    disabled={isAssigning}
                    className={`px-3 py-1 rounded text-xs font-medium ${
                      swapMode
                        ? 'bg-orange-500 text-white'
                        : 'bg-pink-400 text-white hover:bg-pink-500'
                    } disabled:bg-gray-300`}
                  >
                    {swapMode ? '교환 모드 (취소)' : '순서 교환'}
                  </button>
                  <button
                    onClick={sortByTier}
                    disabled={isAssigning}
                    className="px-3 py-1 bg-pink-400 text-white rounded text-xs hover:bg-pink-500 disabled:bg-gray-300"
                  >
                    티어순 정렬
                  </button>
                </div>

                {swapMode && (
                  <div className="text-xs text-orange-600 text-center p-2 bg-orange-50 rounded">
                    교환할 두 선수를 차례대로 클릭하세요
                    {firstSwapId && ' (첫 번째 선택 완료)'}
                  </div>
                )}

                {sniperPlayers.length > 0 && (
                  <div>
                    <div className="text-xs font-bold text-pink-700 mb-2 pb-1 border-b border-pink-300">
                      스나 ({sniperPlayers.length}명)
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {sniperPlayers.map((player) => {
                        const isTeam1Leader = team1Leader?.id === player.id;
                        const isTeam2Leader = team2Leader?.id === player.id;
                        const isFirstSwap = firstSwapId === player.id;

                        return (
                          <div
                            key={player.id}
                            onClick={() => swapMode && handleSwapClick(player.id)}
                            className={`flex items-center gap-2 p-2 rounded-lg ${
                              isFirstSwap
                                ? 'bg-orange-200 border-2 border-orange-400'
                                : isTeam1Leader
                                ? 'bg-blue-100 border-2 border-blue-400'
                                : isTeam2Leader
                                ? 'bg-red-100 border-2 border-red-400'
                                : 'bg-pink-50'
                            } ${swapMode ? 'cursor-pointer hover:bg-pink-100' : ''}`}
                          >
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleLeaderSelect(player);
                              }}
                              disabled={isAssigning}
                              className={`px-2 py-1 rounded text-xs font-medium whitespace-nowrap ${
                                isTeam1Leader
                                  ? 'bg-blue-500 text-white'
                                  : isTeam2Leader
                                  ? 'bg-red-500 text-white'
                                  : isAssigning
                                  ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                  : 'bg-pink-200 text-pink-700 hover:bg-pink-300'
                              }`}
                            >
                              {isTeam1Leader ? '1팀장' : isTeam2Leader ? '2팀장' : '팀장'}
                            </button>
                            <select
                              value={player.position}
                              onChange={(e) => {
                                e.stopPropagation();
                                handlePositionChange(player.id, e.target.value);
                              }}
                              disabled={isAssigning}
                              className="px-1 py-1 border-2 border-pink-200 rounded text-xs focus:outline-none focus:border-pink-400 disabled:bg-gray-100"
                            >
                              {POSITION_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>{opt.label}</option>
                              ))}
                            </select>
                            <div className="flex-1 font-medium text-pink-900 text-sm truncate">{player.name}</div>
                            <select
                              value={player.tier}
                              onChange={(e) => {
                                e.stopPropagation();
                                handleTierChange(player.id, e.target.value);
                              }}
                              disabled={isAssigning}
                              className="px-1 py-1 border-2 border-pink-200 rounded text-xs focus:outline-none focus:border-pink-400 disabled:bg-gray-100"
                            >
                              {TIER_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>{opt.label}</option>
                              ))}
                            </select>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {riflePlayers.length > 0 && (
                  <div>
                    <div className="text-xs font-bold text-pink-700 mb-2 pb-1 border-b border-pink-300">
                      라플 ({riflePlayers.length}명)
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {riflePlayers.map((player) => {
                        const isTeam1Leader = team1Leader?.id === player.id;
                        const isTeam2Leader = team2Leader?.id === player.id;
                        const isFirstSwap = firstSwapId === player.id;

                        return (
                          <div
                            key={player.id}
                            onClick={() => swapMode && handleSwapClick(player.id)}
                            className={`flex items-center gap-2 p-2 rounded-lg ${
                              isFirstSwap
                                ? 'bg-orange-200 border-2 border-orange-400'
                                : isTeam1Leader
                                ? 'bg-blue-100 border-2 border-blue-400'
                                : isTeam2Leader
                                ? 'bg-red-100 border-2 border-red-400'
                                : 'bg-pink-50'
                            } ${swapMode ? 'cursor-pointer hover:bg-pink-100' : ''}`}
                          >
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleLeaderSelect(player);
                              }}
                              disabled={isAssigning}
                              className={`px-2 py-1 rounded text-xs font-medium whitespace-nowrap ${
                                isTeam1Leader
                                  ? 'bg-blue-500 text-white'
                                  : isTeam2Leader
                                  ? 'bg-red-500 text-white'
                                  : isAssigning
                                  ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                                  : 'bg-pink-200 text-pink-700 hover:bg-pink-300'
                              }`}
                            >
                              {isTeam1Leader ? '1팀장' : isTeam2Leader ? '2팀장' : '팀장'}
                            </button>
                            <select
                              value={player.position}
                              onChange={(e) => {
                                e.stopPropagation();
                                handlePositionChange(player.id, e.target.value);
                              }}
                              disabled={isAssigning}
                              className="px-1 py-1 border-2 border-pink-200 rounded text-xs focus:outline-none focus:border-pink-400 disabled:bg-gray-100"
                            >
                              {POSITION_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>{opt.label}</option>
                              ))}
                            </select>
                            <div className="flex-1 font-medium text-pink-900 text-sm truncate">{player.name}</div>
                            <select
                              value={player.tier}
                              onChange={(e) => {
                                e.stopPropagation();
                                handleTierChange(player.id, e.target.value);
                              }}
                              disabled={isAssigning}
                              className="px-1 py-1 border-2 border-pink-200 rounded text-xs focus:outline-none focus:border-pink-400 disabled:bg-gray-100"
                            >
                              {TIER_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>{opt.label}</option>
                              ))}
                            </select>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-4 flex gap-2">
                <button
                  onClick={handleTeamAssign}
                  className={`flex-1 py-2 rounded-lg font-medium ${
                    players.length === 12 && team1Leader && team2Leader && !isAssigning
                      ? 'bg-pink-500 text-white hover:bg-pink-600'
                      : 'bg-pink-200 text-pink-400 cursor-not-allowed'
                  }`}
                  disabled={players.length !== 12 || !team1Leader || !team2Leader || isAssigning}
                >
                  팀 배정
                </button>
                <button
                  onClick={handleResetTeams}
                  className="px-4 py-2 bg-pink-300 text-pink-900 rounded-lg hover:bg-pink-400 font-medium"
                >
                  초기화
                </button>
              </div>
            </div>

            {isAssigning && availablePlayers.length > 0 && (
              <div className="bg-white rounded-lg border-2 border-pink-200 p-4">
                <h2 className="text-lg font-bold text-pink-900 mb-3">
                  선수 선택 ({availablePlayers.length}명 남음)
                </h2>
                <div className="space-y-3">
                  {availableSnipers.length > 0 && (
                    <div>
                      <div className="text-xs font-bold text-pink-700 mb-2">스나 ({availableSnipers.length}명)</div>
                      <div className="grid grid-cols-2 gap-2">
                        {availableSnipers.map((player) => (
                          <div key={player.id} className="bg-pink-50 rounded-lg p-2">
                            <div className="text-sm font-medium text-pink-900 mb-2">
                              {player.position} {player.name} {player.tier && `(${player.tier})`}
                            </div>
                            <div className="flex gap-2">
                              <button
                                onClick={() => addPlayerToTeam(player, 1)}
                                className="flex-1 py-1 bg-blue-500 text-white rounded text-xs hover:bg-blue-600"
                                disabled={team1.filter((p) => p !== null).length >= 6}
                              >
                                1팀
                              </button>
                              <button
                                onClick={() => addPlayerToTeam(player, 2)}
                                className="flex-1 py-1 bg-red-500 text-white rounded text-xs hover:bg-red-600"
                                disabled={team2.filter((p) => p !== null).length >= 6}
                              >
                                2팀
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {availableRifles.length > 0 && (
                    <div>
                      <div className="text-xs font-bold text-pink-700 mb-2">라플 ({availableRifles.length}명)</div>
                      <div className="grid grid-cols-2 gap-2">
                        {availableRifles.map((player) => (
                          <div key={player.id} className="bg-pink-50 rounded-lg p-2">
                            <div className="text-sm font-medium text-pink-900 mb-2">
                              {player.position} {player.name} {player.tier && `(${player.tier})`}
                            </div>
                            <div className="flex gap-2">
                              <button
                                onClick={() => addPlayerToTeam(player, 1)}
                                className="flex-1 py-1 bg-blue-500 text-white rounded text-xs hover:bg-blue-600"
                                disabled={team1.filter((p) => p !== null).length >= 6}
                              >
                                1팀
                              </button>
                              <button
                                onClick={() => addPlayerToTeam(player, 2)}
                                className="flex-1 py-1 bg-red-500 text-white rounded text-xs hover:bg-red-600"
                                disabled={team2.filter((p) => p !== null).length >= 6}
                              >
                                2팀
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="bg-white rounded-lg border-2 border-pink-200 p-4">
              <h2 className="text-lg font-bold text-pink-900 mb-3">대기 명단</h2>
              <input
                type="text"
                className="w-full p-2 border-2 border-pink-100 rounded-lg focus:outline-none focus:border-pink-300 mb-3"
                placeholder="대기 인원 입력 (띄어쓰기로 구분)"
                value={waitingInput}
                onChange={(e) => setWaitingInput(e.target.value)}
              />
              {waitingPlayers.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {waitingPlayers.map((player) => (
                    <div key={player.id} className="px-3 py-1 bg-pink-100 text-pink-900 rounded-full text-sm">
                      {player.name}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-lg border-2 border-pink-200 p-4">
              <div className="flex items-center gap-4 mb-4">
                <h2 className="text-lg font-bold text-pink-900">팀 배정</h2>
                <select
                  value={serverSelect}
                  onChange={(e) => setServerSelect(e.target.value)}
                  className="px-3 py-1 border-2 border-pink-200 rounded-lg text-sm focus:outline-none focus:border-pink-400"
                >
                  <option value="클랜">클랜</option>
                  <option value="1섭">1섭</option>
                  <option value="2섭">2섭</option>
                  <option value="3섭">3섭</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="mb-2">
                    <input
                      type="text"
                      value={team1Name}
                      onChange={(e) => setTeam1Name(e.target.value)}
                      className="w-full text-center font-bold text-pink-900 pb-2 border-b-2 border-pink-200 focus:outline-none focus:border-pink-400"
                      placeholder="팀 이름"
                    />
                    <div className="text-xs text-pink-600 font-normal mt-1 text-center">
                      {team1.filter((p) => p !== null).length} / 6명
                    </div>
                  </div>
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
                                {player.position} {player.name}
                              </div>
                              {player.tier && <div className="text-xs text-pink-600">{player.tier}</div>}
                            </div>
                            <button
                              onClick={() => removeFromTeam(1, idx)}
                              className="text-pink-400 hover:text-pink-600"
                              disabled={idx === 0}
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

                <div>
                  <div className="mb-2">
                    <input
                      type="text"
                      value={team2Name}
                      onChange={(e) => setTeam2Name(e.target.value)}
                      className="w-full text-center font-bold text-pink-900 pb-2 border-b-2 border-pink-200 focus:outline-none focus:border-pink-400"
                      placeholder="팀 이름"
                    />
                    <div className="text-xs text-pink-600 font-normal mt-1 text-center">
                      {team2.filter((p) => p !== null).length} / 6명
                    </div>
                  </div>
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
                                {player.position} {player.name}
                              </div>
                              {player.tier && <div className="text-xs text-pink-600">{player.tier}</div>}
                            </div>
                            <button
                              onClick={() => removeFromTeam(2, idx)}
                              className="text-pink-400 hover:text-pink-600"
                              disabled={idx === 0}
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
                * 팀장 2명을 선택하고 팀 배정 버튼을 눌러주세요. 스나는 최대 4명까지 가능합니다.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
