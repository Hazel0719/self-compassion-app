import { useState, useRef, useCallback, useReducer } from 'react';
import { RefreshCw, Check, Leaf, ChevronLeft } from 'lucide-react';

// 题目数据
const questions = [
  // 第一组：正向描述
  {
    id: 1,
    text: '我试着用理解与耐心的态度来对待那些我不喜欢的性格。',
    type: 'positive' as const,
  },
  {
    id: 2,
    text: '每当令人痛苦的事情发生时，我会试着用更全面的视角来看待当下的情境。',
    type: 'positive' as const,
  },
  {
    id: 3,
    text: '我试着将失败看作人人都会遇到的事。',
    type: 'positive' as const,
  },
  {
    id: 4,
    text: '当我遭遇艰难困苦时，我会给自己需要的关爱和温柔。',
    type: 'positive' as const,
  },
  {
    id: 5,
    text: '每当我遇到烦心的事时，我会努力让自己保持平衡的心态。',
    type: 'positive' as const,
  },
  {
    id: 6,
    text: '如果我觉得自己在某个方面不够好，我会试着提醒自己，大多数人都会有这种感觉。',
    type: 'positive' as const,
  },
  // 第二组：反向描述
  {
    id: 7,
    text: '当我在重要的事情上失败时，往往会沉溺在自己不够好的感觉里。',
    type: 'negative' as const,
  },
  {
    id: 8,
    text: '每当我情绪低落时，总觉得大多数人可能都比我幸福。',
    type: 'negative' as const,
  },
  {
    id: 9,
    text: '当我在重要的事情上失败时，往往觉得自己是唯一一个失败的人。',
    type: 'negative' as const,
  },
  {
    id: 10,
    text: '每当我情绪低落时，总会纠结于所有不对劲的事情。',
    type: 'negative' as const,
  },
  {
    id: 11,
    text: '我对自己的缺陷和不足总是严加批判、持否定态度。',
    type: 'negative' as const,
  },
  {
    id: 12,
    text: '对于我性格里那些自己不喜欢的部分，我缺乏宽容与耐心。',
    type: 'negative' as const,
  },
];

type AppState = 'welcome' | 'testing' | 'result';

interface TestResult {
  averageScore: number;
  level: 'low' | 'medium' | 'high';
  levelText: string;
  interpretation: string;
  color: string;
  bgColor: string;
}

// 计算结果的函数
const computeResult = (answers: Record<number, number>): TestResult => {
  let totalScore = 0;
  let answeredCount = 0;

  questions.forEach((q) => {
    const score = answers[q.id];
    if (score !== undefined) {
      answeredCount++;
      // 反向题目需要反转分数
      if (q.type === 'negative') {
        totalScore += 6 - score;
      } else {
        totalScore += score;
      }
    }
  });

  // 如果所有题目都已回答，计算平均分
  const averageScore = answeredCount === 12 ? totalScore / 12 : 0;

  let level: 'low' | 'medium' | 'high';
  let levelText: string;
  let interpretation: string;
  let color: string;
  let bgColor: string;

  if (averageScore <= 2.5) {
    level = 'low';
    levelText = '关怀程度较低';
    color = '#F59E0B';
    bgColor = 'rgba(245, 158, 11, 0.1)';
    interpretation =
      '你在自我关怀方面还有提升空间。当面对困难和自我批评时，尝试用更温和、理解的方式对待自己。记住，每个人都会经历挫折，对自己保持耐心和善意是成长的重要一步。';
  } else if (averageScore <= 3.5) {
    level = 'medium';
    levelText = '关怀程度中等';
    color = '#397648';
    bgColor = 'rgba(57, 118, 72, 0.1)';
    interpretation =
      '你具备一定的自我关怀能力。在大多数情况下，你能以平衡的心态对待自己和经历。不过，在面对极端挑战时，仍有提升的空间。继续练习正念和自我接纳，让关怀成为更自然的习惯。';
  } else {
    level = 'high';
    levelText = '关怀程度较高';
    color = '#397648';
    bgColor = 'rgba(57, 118, 72, 0.1)';
    interpretation =
      '你拥有出色的自我关怀能力！面对困难时，你能很好地理解、接纳和善待自己。这种能力将帮助你更好地应对生活挑战，保持心理健康。继续保持，并将这份善意也带给身边的人。';
  }

  return {
    averageScore: Math.round(averageScore * 10) / 10,
    level,
    levelText,
    interpretation,
    color,
    bgColor,
  };
};

// 使用 useReducer 管理 answers，确保状态更新可靠
type AnswersAction =
  | { type: 'SET_ANSWER'; questionId: number; score: number }
  | { type: 'RESET' };

const answersReducer = (state: Record<number, number>, action: AnswersAction): Record<number, number> => {
  switch (action.type) {
    case 'SET_ANSWER':
      return { ...state, [action.questionId]: action.score };
    case 'RESET':
      return {};
    default:
      return state;
  }
};

function App() {
  const [appState, setAppState] = useState<AppState>('welcome');
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, dispatch] = useReducer(answersReducer, {});
  const [result, setResult] = useState<TestResult | null>(null);
  const [isAnimating, setIsAnimating] = useState(false);

  // 使用 useRef 跟踪最新的 answers
  const answersRef = useRef<Record<number, number>>({});
  answersRef.current = answers;

  // 处理选项选择
  const handleSelect = useCallback((score: number) => {
    const question = questions[currentQuestion];

    // 立即更新答案
    dispatch({ type: 'SET_ANSWER', questionId: question.id, score });

    // 更新 ref
    answersRef.current = { ...answersRef.current, [question.id]: score };

    // 延迟后自动进入下一页
    setTimeout(() => {
      if (currentQuestion < questions.length - 1) {
        setIsAnimating(true);
        setTimeout(() => {
          setCurrentQuestion((prev) => prev + 1);
          setIsAnimating(false);
        }, 200);
      } else {
        // 所有题目完成，使用最新答案计算结果
        setTimeout(() => {
          const calculatedResult = computeResult(answersRef.current);
          setResult(calculatedResult);
          setAppState('result');
        }, 300);
      }
    }, 400);
  }, [currentQuestion]);

  // 处理上一页
  const handlePrev = useCallback(() => {
    if (currentQuestion > 0) {
      setIsAnimating(true);
      setTimeout(() => {
        setCurrentQuestion((prev) => prev - 1);
        setIsAnimating(false);
      }, 150);
    }
  }, [currentQuestion]);

  // 开始测试
  const startTest = () => {
    setAppState('testing');
    setCurrentQuestion(0);
    dispatch({ type: 'RESET' });
    answersRef.current = {};
    setResult(null);
  };

  // 重新测试
  const restartTest = () => {
    setAppState('welcome');
    setCurrentQuestion(0);
    dispatch({ type: 'RESET' });
    answersRef.current = {};
    setResult(null);
  };

  // 获取进度百分比
  const getProgress = () => {
    return ((currentQuestion + 1) / questions.length) * 100;
  };

  // 是否显示上一页按钮
  const showPrevButton = currentQuestion > 0;

  // 渲染欢迎页
  const renderWelcome = () => (
    <div className="flex flex-col items-center justify-center flex-1 px-6 fade-in">
      <div className="w-20 h-20 rounded-full bg-[#397648]/10 flex items-center justify-center mb-8">
        <Leaf className="w-10 h-10 text-[#397648]" strokeWidth={1.5} />
      </div>
      <h1 className="text-[34px] font-bold text-[#1A1A1A] text-center leading-tight mb-4">
        自我关怀测试
      </h1>
      <p className="text-[17px] text-[#6B7280] text-center leading-relaxed mb-8 max-w-[320px]">
        这是一个简短的心理自测量表，了解你对自己的关爱程度，大约需要2-3分钟完成。
      </p>
      <div className="w-full max-w-[320px]">
        <button onClick={startTest} className="btn-primary">
          开始测试
        </button>
      </div>
      <p className="text-[13px] text-[#9CA3AF] mt-6">
        匿名进行，无需注册
      </p>
    </div>
  );

  // 渲染题目页
  const renderQuestion = () => {
    const question = questions[currentQuestion];
    const selectedScore = answers[question.id];

    return (
      <div className="flex flex-col flex-1 px-6 fade-in">
        {/* 顶部进度 + 返回按钮 */}
        <div className="pt-4">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[15px] font-medium text-[#397648]">
              {currentQuestion + 1} / {questions.length}
            </span>
            {showPrevButton && (
              <button
                onClick={handlePrev}
                className="flex items-center gap-1 text-[15px] text-[#6B7280] hover:text-[#397648] transition-colors"
              >
                <ChevronLeft className="w-5 h-5" strokeWidth={1.5} />
                上一页
              </button>
            )}
          </div>
          <div className="progress-bar">
            <div
              className="progress-bar-fill"
              style={{ width: `${getProgress()}%` }}
            />
          </div>
        </div>

        {/* 题目内容 - 紧凑布局 */}
        <div className="flex flex-col justify-between flex-1 py-6">
          <div className={`transition-all duration-300 ${isAnimating ? 'opacity-0 translate-y-4' : 'opacity-100 translate-y-0'}`}>
            {/* 题目卡片 */}
            <div className="card mb-6">
              <p className="text-[20px] text-[#1A1A1A] leading-relaxed font-medium">
                {question.text}
              </p>
            </div>

            {/* 打分说明 - 统一规则 */}
            <div className="flex justify-between items-center mb-4 px-1">
              <span className="text-[13px] text-[#6B7280]">几乎从来没有</span>
              <span className="text-[13px] text-[#6B7280]">几乎总是如此</span>
            </div>

            {/* 选项 */}
            <div className="flex justify-between px-2">
              {[1, 2, 3, 4, 5].map((score) => (
                <button
                  key={score}
                  onClick={() => handleSelect(score)}
                  className={`option-btn ${selectedScore === score ? 'selected' : ''}`}
                >
                  {selectedScore === score ? (
                    <Check className="w-6 h-6" strokeWidth={2.5} />
                  ) : (
                    score
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  // 渲染结果页
  const renderResult = () => {
    if (!result) return null;

    return (
      <div className="flex flex-col flex-1 px-6 py-8 fade-in">
        <div className="flex-1 flex flex-col items-center justify-center">
          {/* 分数圆环 */}
          <div
            className="w-40 h-40 rounded-full flex items-center justify-center mb-6 scale-in"
            style={{
              background: `conic-gradient(${result.color} ${result.averageScore * 20}%, #E5E7EB 0%)`,
            }}
          >
            <div className="w-32 h-32 rounded-full bg-white flex flex-col items-center justify-center">
              <span
                className="text-[48px] font-bold"
                style={{ color: result.color }}
              >
                {result.averageScore}
              </span>
              <span className="text-[13px] text-[#6B7280]">平均分</span>
            </div>
          </div>

          {/* 等级标签 */}
          <div
            className="px-6 py-2 rounded-full mb-6 scale-in"
            style={{ background: result.bgColor }}
          >
            <span
              className="text-[17px] font-semibold"
              style={{ color: result.color }}
            >
              {result.levelText}
            </span>
          </div>

          {/* 解读 */}
          <p className="text-[17px] text-[#6B7280] text-center leading-relaxed max-w-[340px] mb-8">
            {result.interpretation}
          </p>

          {/* 等级说明卡片 */}
          <div className="w-full max-w-[360px] card">
            <h3 className="text-[15px] font-semibold text-[#1A1A1A] mb-4">
              计分说明
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-[#F59E0B]" />
                  <span className="text-[15px] text-[#6B7280]">较低</span>
                </div>
                <span className="text-[15px] text-[#6B7280]">1.0 - 2.5 分</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-[#397648]" />
                  <span className="text-[15px] text-[#6B7280]">中等</span>
                </div>
                <span className="text-[15px] text-[#6B7280]">2.5 - 3.5 分</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-[#397648]" />
                  <span className="text-[15px] text-[#6B7280]">较高</span>
                </div>
                <span className="text-[15px] text-[#6B7280]">3.5 - 5.0 分</span>
              </div>
            </div>
          </div>
        </div>

        {/* 重新测试按钮 */}
        <div className="w-full max-w-[360px] mx-auto">
          <button
            onClick={restartTest}
            className="w-full h-14 border-2 border-[#397648] text-[#397648] rounded-xl font-semibold text-[17px] flex items-center justify-center gap-2 transition-all duration-150 active:scale-[0.98]"
          >
            <RefreshCw className="w-5 h-5" strokeWidth={1.5} />
            重新测试
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="page-container">
      {/* iOS 安全区域 */}
      <div className="safe-area-top" />

      {/* 内容区域 */}
      <div className="flex-1 flex flex-col max-w-[430px] mx-auto w-full">
        {appState === 'welcome' && renderWelcome()}
        {appState === 'testing' && renderQuestion()}
        {appState === 'result' && renderResult()}
      </div>

      {/* iOS 安全区域 */}
      <div className="safe-area-bottom" />
    </div>
  );
}

export default App;