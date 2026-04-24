import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowLeft,
  CalendarClock,
  CalendarX2,
  CheckCircle2,
  ChevronRight,
  CircleHelp,
  Coins,
  FileText,
  GraduationCap,
  HeartHandshake,
  MessageSquareHeart,
  OctagonAlert,
  ShieldAlert,
  Siren,
  Sparkles,
  TriangleAlert,
  UserRoundSearch,
  Wallet,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

type Screen = 1 | 2 | 3;
type RiskLevel = "low" | "mid" | "high" | "critical";

type Signal = {
  id: string;
  label: string;
  desc: string;
  icon: React.ComponentType<{ className?: string }>;
  weight: number;
  tags: string[];
};

type ActionItem = {
  title: string;
  body: string;
  badge: string;
  icon: React.ComponentType<{ className?: string }>;
};

const signals: Signal[] = [
  {
    id: "absence",
    label: "결석이 생겼어요",
    desc: "병원 동행이나 돌봄 때문에 수업을 빠졌어요.",
    icon: CalendarX2,
    weight: 2,
    tags: ["출석", "학사"],
  },
  {
    id: "lateness",
    label: "지각·조퇴가 반복돼요",
    desc: "예측하기 어려운 돌봄 일정 때문에 수업 시간을 맞추기 어려워요.",
    icon: CalendarClock,
    weight: 2,
    tags: ["출석", "일상"],
  },
  {
    id: "missed_exam",
    label: "시험을 놓쳤어요",
    desc: "준비를 못 했거나 시험 일정 자체를 맞추기 어려웠어요.",
    icon: AlertTriangle,
    weight: 3,
    tags: ["시험", "학사"],
  },
  {
    id: "missed_assignment",
    label: "과제를 제때 못 냈어요",
    desc: "집중이 끊기거나 돌봄 시간이 길어져 제출 기한을 넘겼어요.",
    icon: FileText,
    weight: 2,
    tags: ["과제", "성적"],
  },
  {
    id: "scholarship",
    label: "장학금이 불안해요",
    desc: "성적이나 등록금 문제 때문에 걱정돼요.",
    icon: Wallet,
    weight: 2,
    tags: ["장학", "재정"],
  },
  {
    id: "tuition",
    label: "등록금·생활비가 버거워요",
    desc: "돌봄과 생계를 함께 감당하면서 지출 부담이 커졌어요.",
    icon: Coins,
    weight: 2,
    tags: ["재정", "생계"],
  },
  {
    id: "leave",
    label: "휴학을 고민 중이에요",
    desc: "당장 쉬는 게 답인지 헷갈려요.",
    icon: GraduationCap,
    weight: 3,
    tags: ["휴학", "학사"],
  },
  {
    id: "burnout",
    label: "지치고 멍해서 공부가 안 돼요",
    desc: "계속 긴장하고 있어서 집중이나 회복이 잘 안 돼요.",
    icon: MessageSquareHeart,
    weight: 2,
    tags: ["정서", "집중"],
  },
  {
    id: "alone",
    label: "혼자 감당하는 느낌이 커요",
    desc: "가족, 학교, 기관 중 누구에게 먼저 말해야 할지 모르겠어요.",
    icon: UserRoundSearch,
    weight: 1,
    tags: ["연결", "지원"],
  },
  {
    id: "dropout_thought",
    label: "그만두고 싶다는 생각이 들어요",
    desc: "휴학을 넘어 자퇴까지 떠올릴 만큼 압박이 커졌어요.",
    icon: OctagonAlert,
    weight: 4,
    tags: ["중단위험", "긴급"],
  },
];

const riskStyles: Record<
  RiskLevel,
  { label: string; chip: string; headline: string; desc: string; accent: string }
> = {
  low: {
    label: "관찰 단계",
    chip: "안정에 가까움",
    headline: "아직은 대응 여력이 있어요",
    desc: "상황이 막 시작된 단계예요. 지금 대응 순서를 잡아두면 결석, 시험, 등록금 문제로 번지는 걸 줄일 수 있어요.",
    accent: "from-emerald-50 to-sky-50",
  },
  mid: {
    label: "주의 단계",
    chip: "초기 위험",
    headline: "초기 학업위기 신호가 보여요",
    desc: "혼자 버티면 출석과 과제, 장학 불안이 연결될 가능성이 커요. 이번 주 안에 학사 설명과 지원 연결을 시작하는 편이 좋아요.",
    accent: "from-amber-50 to-orange-50",
  },
  high: {
    label: "집중 개입 단계",
    chip: "높은 위험",
    headline: "학업 지속에 직접적인 영향이 커졌어요",
    desc: "지금은 휴학 여부를 바로 결정하기보다 출석, 시험, 장학, 상담 창구를 동시에 확인해야 해요. 대응이 늦어질수록 선택지가 줄 수 있어요.",
    accent: "from-rose-50 to-amber-50",
  },
  critical: {
    label: "긴급 보호 단계",
    chip: "매우 높은 위험",
    headline: "혼자 판단하지 말고 바로 연결이 필요한 상태예요",
    desc: "학업 중단이나 급격한 악화를 막으려면 오늘 안에 학교와 지원 인력에게 상황을 알리고 실제 도움 연결을 받는 게 중요해요.",
    accent: "from-rose-100 to-red-50",
  },
};

function getRiskLevel(score: number): RiskLevel {
  if (score >= 10) return "critical";
  if (score >= 7) return "high";
  if (score >= 3) return "mid";
  return "low";
}

function getUrgentActions(level: RiskLevel, ids: string[]): ActionItem[] {
  const hasLeave = ids.includes("leave");
  const hasMoney = ids.includes("scholarship") || ids.includes("tuition");
  const hasAcademic = ["absence", "lateness", "missed_exam", "missed_assignment"].some((id) =>
    ids.includes(id)
  );

  const items: ActionItem[] = [];

  if (hasAcademic || level !== "low") {
    items.push({
      title: "학교에 바로 설명하기",
      body: "학과 사무실, 지도교수, 학생지원부서에 결석·시험·과제 상황을 먼저 알리고 가능한 학사 조정 범위를 확인해요.",
      badge: "오늘 바로",
      icon: Siren,
    });
  }

  if (hasLeave || level === "high" || level === "critical") {
    items.push({
      title: "휴학 전 영향 먼저 점검하기",
      body: "휴학이 장학금, 복학 시점, 등록 상태, 수강 계획에 미치는 영향을 확인한 뒤 결정해야 선택지를 덜 잃어요.",
      badge: "중요",
      icon: ShieldAlert,
    });
  }

  if (hasMoney) {
    items.push({
      title: "재정 지원 루트 확인하기",
      body: "장학 담당 부서, 국가장학/교내 긴급지원, 생활비 지원 가능 여부를 함께 물어봐야 부담이 줄어요.",
      badge: "재정",
      icon: Wallet,
    });
  }

  items.push({
    title: "도움 연결받기",
    body: "상담센터, 지역 돌봄기관, 신뢰할 수 있는 실무자 중 한 곳과 연결해서 현재 상황을 혼자 정리하지 않도록 해요.",
    badge: "연결",
    icon: HeartHandshake,
  });

  return items.slice(0, 4);
}

function MobileShell({
  title,
  step,
  children,
  onBack,
}: {
  title: string;
  step: number;
  children: React.ReactNode;
  onBack?: () => void;
}) {
  return (
    <div className="mx-auto w-full max-w-sm overflow-hidden rounded-[2rem] border border-white/70 bg-white shadow-2xl shadow-sky-950/20">
      <div className="bg-slate-950 px-5 pb-4 pt-3 text-white">
        <div className="mb-3 flex items-center justify-between text-xs opacity-80">
          <span>9:41</span>
          <span>● ● ●</span>
        </div>
        <div className="flex items-center justify-between">
          <button
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 transition hover:bg-white/15 disabled:cursor-not-allowed"
            onClick={onBack}
            disabled={!onBack}
            aria-label="이전 단계로 이동"
          >
            <ArrowLeft className={`h-4 w-4 ${onBack ? "opacity-100" : "opacity-30"}`} />
          </button>
          <div className="text-center">
            <p className="text-sm font-medium opacity-80">첫 흔들림 대응 체크</p>
            <h2 className="text-lg font-bold">{title}</h2>
          </div>
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10">
            <CircleHelp className="h-4 w-4" />
          </div>
        </div>
        <div className="mt-4">
          <div className="mb-2 flex items-center justify-between text-xs opacity-80">
            <span>진행 단계</span>
            <span>{step}/3</span>
          </div>
          <Progress value={(step / 3) * 100} className="h-2 bg-white/15" />
        </div>
      </div>
      <div className="p-4 sm:p-5">{children}</div>
    </div>
  );
}

export default function FirstWobblePrototype() {
  const [screen, setScreen] = useState<Screen>(1);
  const [selected, setSelected] = useState<string[]>([]);

  const toggle = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((value) => value !== id) : [...prev, id]));
  };

  const selectedSignals = useMemo(
    () => signals.filter((signal) => selected.includes(signal.id)),
    [selected]
  );

  const score = useMemo(
    () => selectedSignals.reduce((sum, signal) => sum + signal.weight, 0),
    [selectedSignals]
  );

  const riskLevel = useMemo(() => getRiskLevel(score), [score]);
  const risk = riskStyles[riskLevel];

  const topTags = useMemo(() => {
    const frequency = new Map<string, number>();

    selectedSignals.forEach((signal) => {
      signal.tags.forEach((tag) => {
        frequency.set(tag, (frequency.get(tag) ?? 0) + 1);
      });
    });

    return [...frequency.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([tag]) => tag);
  }, [selectedSignals]);

  const urgentActions = useMemo(
    () => getUrgentActions(riskLevel, selected),
    [riskLevel, selected]
  );

  const keyMessage = useMemo(() => {
    if (riskLevel === "critical") {
      return "휴학이나 자퇴를 혼자 결정하기보다 오늘 안에 학교와 지원 인력에게 현재 상황을 알리는 것이 가장 먼저예요.";
    }
    if (riskLevel === "high") {
      return "출석, 시험, 재정 문제를 따로 보지 말고 한 번에 설명해야 실제로 조정 가능한 선택지를 더 확보할 수 있어요.";
    }
    if (riskLevel === "mid") {
      return "아직 완전히 무너진 단계는 아니지만, 이번 주에 설명과 연결을 시작하지 않으면 학업 부담이 빠르게 커질 수 있어요.";
    }
    return "지금처럼 초기 단계에서 체크해두면 급한 순간에도 덜 흔들리고 필요한 곳에 더 빨리 도움을 요청할 수 있어요.";
  }, [riskLevel]);

  const next48Hours = useMemo(() => {
    const items = [
      "오늘: 결석·시험·과제 중 가장 급한 한 가지를 학교에 먼저 설명하기",
      "오늘: 나를 대신해 상황을 설명해줄 수 있는 사람이나 기관 한 곳 정하기",
      "내일: 장학금, 등록금, 출석 인정, 대체 과제 가능 여부 확인하기",
      "48시간 안: 휴학이 정말 필요한지, 다른 조정 수단이 있는지 비교하기",
    ];

    if (riskLevel === "critical") {
      items[1] = "오늘: 상담센터·학생지원부서·신뢰할 수 있는 실무자 중 한 곳과 바로 연결하기";
    }

    return items;
  }, [riskLevel]);

  const messageTemplate = useMemo(() => {
    const firstLine =
      selectedSignals.length > 0
        ? `현재 ${selectedSignals.slice(0, 3).map((signal) => signal.label).join(", ")} 상황이 있습니다.`
        : "최근 보호자 돌봄 상황으로 학업 유지에 어려움이 생기고 있습니다.";

    return `안녕하세요. 최근 보호자 돌봄 상황으로 인해 학업 대응이 필요한 상태입니다.
${firstLine}
지금 바로 확인 가능한 출석/시험/과제/장학 관련 대응과 상담 창구가 있을지 문의드리고 싶습니다.
가능하다면 빠르게 상담 가능한 시간도 함께 안내 부탁드립니다.`;
  }, [selectedSignals]);

  const resetCheck = () => {
    setSelected([]);
    setScreen(1);
  };

  return (
    <main className="relative min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top_left,_#bae6fd,_transparent_34%),linear-gradient(180deg,_#f0f9ff_0%,_#ffffff_48%,_#eef2ff_100%)] px-5 py-8">
      <div className="pointer-events-none absolute left-1/2 top-10 h-72 w-72 -translate-x-1/2 rounded-full bg-sky-300/30 blur-3xl" />
      <div className="relative mx-auto flex min-h-[calc(100vh-4rem)] w-full max-w-md flex-col items-center justify-center gap-5">
        <div className="text-center">
          <Badge className="mb-3 rounded-full px-4 py-1 text-sm shadow-sm">Sunny Scholar 프로토타입</Badge>
          <h1 className="text-balance text-3xl font-black tracking-tight text-slate-950">
            돌봄 위기 뒤 첫 학업 흔들림을 놓치지 않도록
          </h1>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            더 촘촘한 체크와 상세한 결과로 지금 필요한 학사 대응 순서를 빠르게 정리해요.
          </p>
        </div>

        <AnimatePresence mode="wait">
          {screen === 1 && (
            <motion.div
              key="screen1"
              className="w-full"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.25 }}
            >
              <MobileShell title="지금 어떤 일이 겹치고 있나요?" step={1}>
                <div className="space-y-3">
                  <div className="rounded-2xl border border-sky-100 bg-sky-50 p-4">
                    <div className="flex items-start gap-3">
                      <Sparkles className="mt-0.5 h-5 w-5 text-sky-600" />
                      <p className="text-sm leading-6 text-slate-600">
                        해당되는 항목을 모두 눌러보세요. 여러 신호가 동시에 나타날수록 결과가 더 구체적으로 정리돼요.
                      </p>
                    </div>
                  </div>

                  <div className="grid gap-3">
                    {signals.map((item) => {
                      const Icon = item.icon;
                      const active = selected.includes(item.id);
                      return (
                        <button
                          key={item.id}
                          onClick={() => toggle(item.id)}
                          className={`w-full rounded-2xl border p-4 text-left transition ${
                            active
                              ? "border-sky-500 bg-sky-50 shadow-sm"
                              : "border-slate-200 bg-white hover:border-slate-300"
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div
                              className={`rounded-xl p-2 ${
                                active ? "bg-sky-600 text-white" : "bg-slate-100 text-slate-600"
                              }`}
                            >
                              <Icon className="h-5 w-5" />
                            </div>
                            <div className="flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="font-semibold text-slate-900">{item.label}</p>
                                {item.tags.map((tag) => (
                                  <span
                                    key={tag}
                                    className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] text-slate-500"
                                  >
                                    {tag}
                                  </span>
                                ))}
                              </div>
                              <p className="mt-1 text-sm leading-5 text-slate-500">{item.desc}</p>
                            </div>
                            {active && <CheckCircle2 className="mt-1 h-5 w-5 text-sky-600" />}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-4">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-slate-800">선택한 신호</p>
                    <Badge variant="secondary" className="rounded-full px-3 py-1">
                      {selected.length}개 선택
                    </Badge>
                  </div>
                  <p className="mt-2 text-sm leading-6 text-slate-500">
                    아무 항목도 선택하지 않아도 결과를 볼 수 있지만, 더 정확한 대응 제안은 체크가 많을수록 좋아요.
                  </p>
                </div>

                <Button className="mt-5 h-12 w-full rounded-2xl text-base" onClick={() => setScreen(2)}>
                  결과 보기
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
              </MobileShell>
            </motion.div>
          )}

          {screen === 2 && (
            <motion.div
              key="screen2"
              className="w-full"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.25 }}
            >
              <MobileShell title="학업위기 신호 분석" step={2} onBack={() => setScreen(1)}>
                <Card className={`rounded-3xl border-0 bg-gradient-to-br ${risk.accent} shadow-md`}>
                  <CardHeader>
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2 text-amber-700">
                        <ShieldAlert className="h-5 w-5" />
                        <span className="text-sm font-medium">분석 결과</span>
                      </div>
                      <Badge variant="outline" className="rounded-full bg-white/70">
                        {risk.chip}
                      </Badge>
                    </div>
                    <CardTitle className="text-2xl leading-snug">{risk.headline}</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <p className="leading-7 text-slate-700">{risk.desc}</p>
                    <div className="rounded-2xl bg-white/70 p-3">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-medium text-slate-700">현재 단계</span>
                        <span className="text-slate-500">{risk.label}</span>
                      </div>
                      <div className="mt-2 flex items-center gap-2 text-sm text-slate-600">
                        <TriangleAlert className="h-4 w-4" />
                        <span>위험 점수 {score}점</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-4">
                  <p className="mb-2 text-sm font-medium text-slate-800">영향받는 영역</p>
                  <div className="flex flex-wrap gap-2">
                    {topTags.length > 0 ? (
                      topTags.map((tag) => (
                        <Badge key={tag} variant="secondary" className="rounded-full px-3 py-1">
                          {tag}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-sm text-slate-500">아직 선택한 항목이 없어요.</span>
                    )}
                  </div>
                </div>

                <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-4">
                  <p className="mb-2 text-sm font-medium text-slate-800">선택한 신호 요약</p>
                  <div className="space-y-2">
                    {selectedSignals.length > 0 ? (
                      selectedSignals.map((signal) => (
                        <div key={signal.id} className="rounded-xl bg-slate-50 p-3">
                          <p className="font-medium text-slate-800">{signal.label}</p>
                          <p className="mt-1 text-sm leading-5 text-slate-500">{signal.desc}</p>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-slate-500">
                        아직 체크한 항목이 없어서 일반적인 초기 대응 가이드를 보여드릴게요.
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-4 rounded-2xl border border-violet-100 bg-violet-50 p-4">
                  <p className="mb-1 font-semibold text-slate-900">핵심 메시지</p>
                  <p className="text-sm leading-6 text-slate-600">{keyMessage}</p>
                </div>

                <Button className="mt-5 h-12 w-full rounded-2xl text-base" onClick={() => setScreen(3)}>
                  상세 행동 보기
                  <ChevronRight className="ml-1 h-4 w-4" />
                </Button>
              </MobileShell>
            </motion.div>
          )}

          {screen === 3 && (
            <motion.div
              key="screen3"
              className="w-full"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.25 }}
            >
              <MobileShell title="지금 바로 할 행동" step={3} onBack={() => setScreen(2)}>
                <div className="space-y-3">
                  {urgentActions.map((action) => {
                    const Icon = action.icon;
                    return (
                      <Card key={action.title} className="rounded-2xl border-0 shadow-sm">
                        <CardContent className="p-4">
                          <div className="flex items-start gap-3">
                            <div className="rounded-xl bg-slate-100 p-2 text-slate-700">
                              <Icon className="h-5 w-5" />
                            </div>
                            <div className="flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="font-semibold text-slate-900">{action.title}</p>
                                <Badge variant="outline" className="rounded-full">
                                  {action.badge}
                                </Badge>
                              </div>
                              <p className="mt-2 text-sm leading-6 text-slate-600">{action.body}</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>

                <Card className="mt-4 rounded-2xl border-dashed border-slate-300 bg-slate-50">
                  <CardContent className="p-4">
                    <p className="mb-2 font-semibold text-slate-900">48시간 액션 플랜</p>
                    <div className="space-y-2">
                      {next48Hours.map((item) => (
                        <div key={item} className="flex items-start gap-2 rounded-xl bg-white p-3">
                          <CheckCircle2 className="mt-0.5 h-4 w-4 text-sky-600" />
                          <p className="text-sm leading-6 text-slate-600">{item}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card className="mt-4 rounded-2xl border-dashed border-slate-300 bg-slate-50">
                  <CardContent className="p-4">
                    <p className="mb-2 font-semibold text-slate-900">학교에 바로 보낼 말 예시</p>
                    <div className="whitespace-pre-line rounded-xl border bg-white p-3 text-sm leading-6 text-slate-600">
                      {messageTemplate}
                    </div>
                  </CardContent>
                </Card>

                <Card className="mt-4 rounded-2xl border-0 bg-slate-950 text-white shadow-md">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2">
                      <HeartHandshake className="h-5 w-5 text-sky-300" />
                      <p className="font-semibold">추천 연결 우선순위</p>
                    </div>
                    <div className="mt-3 space-y-2 text-sm leading-6 text-slate-200">
                      <p>1. 학과 사무실 또는 학생지원부서</p>
                      <p>2. 상담센터 또는 학생생활상담 창구</p>
                      <p>3. 장학·등록 담당 부서</p>
                      <p>4. 지역 돌봄기관 또는 신뢰할 수 있는 실무자</p>
                    </div>
                  </CardContent>
                </Card>

                <div className="mt-5 grid grid-cols-2 gap-3">
                  <Button variant="outline" className="h-12 rounded-2xl">
                    상담 연결
                  </Button>
                  <Button className="h-12 rounded-2xl" onClick={resetCheck}>
                    체크 다시 하기
                  </Button>
                </div>
              </MobileShell>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}
