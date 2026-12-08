import * as d3 from "d3";
import { useCallback, useMemo, useState } from "react";
import * as c from "./styled";

const MIN_DIFFERENTIATION = 35;
const MAX_DIFFERENTIATION = 100;

const MIN_POINTS = 3;
const MAX_POINTS = 5;

const getRndBetween = (top: number, bottom: number) =>
  bottom + Math.round((top - bottom) * Math.random());

const getDirection = (
  totalHeight: number,
  prevHeight: number,
  delta: number,
) => {
  if (totalHeight - delta < MIN_DIFFERENTIATION) {
    return 1;
  } else if (totalHeight - MIN_DIFFERENTIATION < prevHeight + delta) {
    return -1;
  } else {
    return Math.sign(Math.random() - 0.5);
  }
};

const makeLine = d3
  .line()
  .x((d) => d[0])
  .y((d) => d[1])
  .curve(d3.curveBasis);

type Props = {
  maxHeight?: number;
  lines: number;
};

type Point = [number, number];

export default function Squigles({ lines, maxHeight = Infinity }: Props) {
  const [[height, width], setHW] = useState([0, 0]);

  const measurementRef = useCallback(
    (element: SVGSVGElement | null) => {
      if (!element) return;

      const observer = new ResizeObserver(() => {
        const { height: h, width: w } = element.getBoundingClientRect();

        setHW([Math.min(h, maxHeight), w]);
      });

      observer.observe(element);
    },
    [maxHeight],
  );

  const linePaths = useMemo<string[]>(() => {
    if (!width || !height) return [];

    return Array.from({ length: lines }, () => {
      const points = getRndBetween(MIN_POINTS, MAX_POINTS);

      const line = Array.from({ length: points }, () =>
        getRndBetween(MIN_DIFFERENTIATION, MAX_DIFFERENTIATION),
      ).reduce<Point[]>(
        (soFar, nextDiff) => {
          const [lastX, lastY] = soFar[soFar.length - 1];
          const direction = getDirection(height, lastY, nextDiff);

          return [
            ...soFar,
            [width / points + lastX, lastY + nextDiff * direction],
          ];
        },
        [[0, getRndBetween(height, 0)]],
      );

      return makeLine(Math.random() < 0.5 ? line : line.reverse()) ?? "";
    });
  }, [lines, width, height]);

  return (
    <c.Svg height={height} width={width} ref={measurementRef}>
      <linearGradient id="transColours">
        <stop offset="0" stopColor="#61cdf6" />
        <stop offset="0.4" stopColor="#f6f6f6" />
        <stop offset="0.6" stopColor="#f6f6f6" />
        <stop offset="1" stopColor="#f5aab9" />
      </linearGradient>
      <linearGradient id="transColoursFlipped">
        <stop offset="0" stopColor="#f5aab9" />
        <stop offset="0.4" stopColor="#f6f6f6" />
        <stop offset="0.6" stopColor="#f6f6f6" />
        <stop offset="1" stopColor="#61cdf6" />
      </linearGradient>
      {linePaths.map((d, key) => (
        <g key={key}>
          <c.Path
            d={d}
            stroke={"url(#transColours" + (key % 2 ? "Flipped" : "") + ")"}
          />
        </g>
      ))}
    </c.Svg>
  );
}
