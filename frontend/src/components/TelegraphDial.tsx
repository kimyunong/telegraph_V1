import {useState, useRef, useEffect} from "react";
import gsap from "gsap";
import "../assets/telegraph.css";
import allowedDegsJson from "../assets/allowedDegs.json";

interface TelegraphDialProps {
    order?: number | null;
    isLight?: boolean;
    onToggleTheme?: () => void;
}

export default function TelegraphDial({order,isLight,onToggleTheme}: TelegraphDialProps) {
    const outerRef = useRef<SVGGElement | null>(null);
    const innerRef = useRef<SVGGElement | null>(null);
    const [currentDeg, setCurrentDeg] = useState(0);
    const [loopId, setLoopId] = useState<ReturnType<typeof setInterval> | null>(null);

    const allowedDegs: number[] = allowedDegsJson.allowedDegs;

    const orderToDeg: Record<number, number> = {
        0: 0,
        1: -30,
        2: -60,
        3: -90,
        4: -120,
        5: -150,
        11: 30,
        12: 60,
        13: 90,
        14: 120,
        15: 150,
    }

    /* 포인터 애니메이션 */
    const animateNeedle = (deg: number) => {
        const clamped = Math.max(-150, Math.min(150, deg));
        setCurrentDeg(clamped);

        // 외측 포인터
        if (outerRef.current) {
            gsap.to(outerRef.current, {
                rotation: clamped,
                svgOrigin: "300 300",
                duration: 1.9,
                ease: "elastic(0.9,0.5)",
            });
        }
        // 내측 포인터
        if (innerRef.current) {
            gsap.to(innerRef.current, {
                rotation: clamped,
                svgOrigin: "100 100",
                duration: 1.9,
                ease: "elastic(0.9,0.5)",
            });
        }

        clearHover();
        applyHover(clamped);
    };

    /* props.order 값 */
    useEffect(() => {
        if (order !== undefined && order !== null && orderToDeg[order] !== undefined) {
            animateNeedle(orderToDeg[order]);
        }
    }, [order]);

    /** 랜덤 시작 */
    const startRandom = () => {
        if (loopId) return;
        const id = setInterval(() => {
            const randomDeg =
                allowedDegs[Math.floor(Math.random() * allowedDegs.length)];
            animateNeedle(randomDeg);
        }, 1000);
        setLoopId(id);
    };

    /** 랜덤 정지 */
    const stopRandom = () => {
        if (loopId) {
            clearInterval(loopId);
            setLoopId(null);
            animateNeedle(0);
        }
    };

    /** hover 클래스 제거 */
    const clearHover = () => {
        document.querySelectorAll(".dial-text").forEach((t) => {
            t.classList.remove("hover-stop", "hover-d", "hover-r", "hover-normal");
        });
    };

    /** 특정 구간 강조 */
    const highlightByClass = (cls: string) => {
        document.querySelectorAll("." + cls).forEach((t) => {
            t.classList.add("hover-normal");
        });
    };

    /** 각도별 hover 처리 */
    const applyHover = (deg: number) => {
        // STOP
        if (deg >= -5 && deg <= 5) {
            document.querySelectorAll(".stop").forEach((t) =>
                t.classList.add("hover-stop")
            );
            return;
        }
        // 왼쪽 → D
        if (deg <= -16 && deg >= -150) {
            document.querySelectorAll(".d-text").forEach((t) =>
                t.classList.add("hover-d")
            );
        }
        // 오른쪽 → R
        if (deg >= 16 && deg <= 150) {
            document.querySelectorAll(".r-text").forEach((t) =>
                t.classList.add("hover-r")
            );
        }

        // 왼쪽 구간
        if (deg <= -26 && deg >= -35) highlightByClass("dead-slow-left");
        else if (deg <= -56 && deg >= -65) highlightByClass("slow-left");
        else if (deg <= -86 && deg >= -95) highlightByClass("half-left");
        else if (deg <= -116 && deg >= -125) highlightByClass("full-left");
        else if (deg <= -146 && deg >= -150) highlightByClass("emerg-full-left");

        // 오른쪽 구간
        if (deg >= 26 && deg <= 35) highlightByClass("dead-slow-right");
        else if (deg >= 56 && deg <= 65) highlightByClass("slow-right");
        else if (deg >= 86 && deg <= 95) highlightByClass("half-right");
        else if (deg >= 116 && deg <= 125) highlightByClass("full-right");
        else if (deg >= 146 && deg <= 150) highlightByClass("emerg-full-right");
    };

    return (
        <div className={`wrap ${isLight ? "light" : ""} h-full w-full overflow-hidden`}>
            <div className="stage relative h-full w-full">
                {/* === 다이얼 === */}
                <svg className="dial block" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
                    <circle className="dial-ring" cx="300" cy="300" r="278"/>
                    <circle className="dial-inner" cx="300" cy="300" r="153.75"/>

                    {/* STOP */}
                    <text className="dial-text stop" x="300" y="100" textAnchor="middle">STOP</text>

                    {/* DEAD / SLOW 왼쪽 */}
                    <text className="dial-text dead-slow-left" x="300" y="90" textAnchor="middle"
                          transform="rotate(-30 300 300)">DEAD
                    </text>
                    <text className="dial-text dead-slow-left" x="300" y="115" textAnchor="middle"
                          transform="rotate(-30 300 300)">SLOW
                    </text>
                    {/* SLOW 왼쪽 */}
                    <text className="dial-text slow-left" x="300" y="96" textAnchor="middle"
                          transform="rotate(-60 300 300)">SLOW
                    </text>
                    {/* HALF 왼쪽 */}
                    <text className="dial-text half-left" x="300" y="96" textAnchor="middle"
                          transform="rotate(-90 300 300)">HALF
                    </text>
                    {/* FULL 왼쪽 */}
                    <text className="dial-text full-left" x="300" y="96" textAnchor="middle"
                          transform="rotate(-120 300 300)">FULL
                    </text>
                    {/* EMERG FULL 왼쪽 */}
                    <text className="dial-text emerg-full-left" x="300" y="85" textAnchor="middle"
                          transform="rotate(-150 300 300)">EMERG
                    </text>
                    <text className="dial-text emerg-full-left" x="300" y="110" textAnchor="middle"
                          transform="rotate(-150 300 300)">FULL
                    </text>

                    {/* DEAD / SLOW 오른쪽 */}
                    <text className="dial-text dead-slow-right" x="300" y="90" textAnchor="middle"
                          transform="rotate(30 300 300)">DEAD
                    </text>
                    <text className="dial-text dead-slow-right" x="300" y="115" textAnchor="middle"
                          transform="rotate(30 300 300)">SLOW
                    </text>
                    {/* SLOW 오른쪽 */}
                    <text className="dial-text slow-right" x="300" y="96" textAnchor="middle"
                          transform="rotate(60 300 300)">SLOW
                    </text>
                    {/* HALF 오른쪽 */}
                    <text className="dial-text half-right" x="300" y="96" textAnchor="middle"
                          transform="rotate(90 300 300)">HALF
                    </text>
                    {/* FULL 오른쪽 */}
                    <text className="dial-text full-right" x="300" y="96" textAnchor="middle"
                          transform="rotate(120 300 300)">FULL
                    </text>
                    {/* EMERG FULL 오른쪽 */}
                    <text className="dial-text emerg-full-right" x="300" y="85" textAnchor="middle"
                          transform="rotate(150 300 300)">NAV
                    </text>
                    <text className="dial-text emerg-full-right" x="300" y="110" textAnchor="middle"
                          transform="rotate(150 300 300)">FULL
                    </text>

                    {/* AHEAD / ASTERN */}
                    <defs>
                        <path id="arc-ahead" d="M300,146.25 A163,163 0 0,0 305,453.75"/>
                        <path id="arc-astern" d="M300,146.25 A163,163 0 0,1 300,453.75"/>
                    </defs>
                    <text className="dial-text big d-text">
                        <textPath href="#arc-ahead" startOffset="50%" textAnchor="middle">
                            <tspan rotate="272">D</tspan>
                        </textPath>
                    </text>
                    <text className="dial-text big2 r-text">
                        <textPath href="#arc-astern" startOffset="50%" textAnchor="middle">
                            <tspan rotate="270">R</tspan>
                        </textPath>
                    </text>

                    {/* 중심 원 */}
                    <circle className="dial-center" cx="300" cy="300" r="25.33"/>

                    {/* 눈금 라인 */}
                    <line className="dial-line" x1="284.76" y1="243.11" x2="229.68" y2="37.56"/>
                    <line className="dial-line" x1="107.88" y1="107.88" x2="191.28" y2="191.28"/>
                    <line className="dial-line" x1="37.56" y1="229.68" x2="151.46" y2="260.2"/>
                    <line className="dial-line" x1="37.56" y1="370.32" x2="151.46" y2="339.8"/>
                    <line className="dial-line" x1="107.88" y1="492.12" x2="191.28" y2="408.72"/>
                    <line className="dial-line" x1="229.68" y1="562.44" x2="285.24" y2="355.06"/>
                    <line className="dial-line" x1="370.32" y1="562.44" x2="315.25" y2="356.89"/>
                    <line className="dial-line" x1="492.12" y1="492.12" x2="408.72" y2="408.72"/>
                    <line className="dial-line" x1="562.44" y1="370.32" x2="448.53" y2="339.8"/>
                    <line className="dial-line" x1="562.44" y1="229.67" x2="448.53" y2="260.2"/>
                    <line className="dial-line" x1="492.12" y1="107.88" x2="408.72" y2="191.28"/>
                    <line className="dial-line" x1="370.32" y1="37.56" x2="315.25" y2="243.11"/>
                </svg>

                {/* 바깥 포인터 */}
                <svg className="needle outer absolute inset-0 block" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
                    <g ref={outerRef} transform="rotate(0 300 300)">
                        <path className="outer-shape"
                              d="M225.04,32.76c10.9-2.76,37.79-8.74,75.02-8.91,37.11-.17,63.96,5.53,74.9,8.18"/>
                        <path className="outer-shape"
                              d="M265.93,19.65c4.95-2.73,17.15-8.64,34.08-8.71,16.87-.07,29.09,5.7,34.07,8.38"/>
                        <polygon className="outer-shape"
                                 points="305.63 44.73 299.99 47.98 294.36 44.72 294.37 38.21 300.01 34.97 305.64 38.23 305.63 44.73"/>
                    </g>
                </svg>

                {/* 안쪽 포인터 */}
                <svg className="needle inner absolute inset-0 block" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
                    <g ref={innerRef} transform="translate(100,100) rotate(0)">
                        <circle className="inner-circle" cx="0" cy="0" r="25.33"/>
                        <circle className="inner-ring" cx="0" cy="0" r="56.89"/>
                        <polygon className="inner-arrow"
                                 points="5.18,-77.62 -0.11,-83.14 -5.35,-77.57 -5.3,-66.49 0,-60.98 5.23,-66.54 5.18,-77.62"/>
                    </g>
                </svg>
            </div>

            {/* 제어 UI */}
            <div className="control absolute bottom-1 left-1 flex gap-1">
                <button onClick={startRandom}>랜덤 시작</button>
                <button onClick={stopRandom}>STOP</button>
                <label>
                    각도:
                    <input
                        type="number"
                        min={-150}
                        max={150}
                        step={30}
                        defaultValue={0}
                        onChange={(e) => animateNeedle(Number(e.target.value))}
                    />
                </label>
                <span>현재 각도: {currentDeg}°</span>
                <button onClick={onToggleTheme}>
                    {isLight ? "☀️ Light" : "🌑 Dark"}
                </button>
            </div>
        </div>
    );
}