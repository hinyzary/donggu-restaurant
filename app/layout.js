import './globals.css';

export const metadata = {
  title: '동구 맛집 탐방 | 부산 동구 맛집 추천',
  description: '부산광역시 동구의 숨겨진 맛집을 기분에 맞게 추천해드립니다. 초량, 범일동, 좌천동 맛집을 탐방하세요.',
  keywords: '부산 동구 맛집, 초량 맛집, 범일동 맛집, 이바구길 맛집, 동구 기분 맛집',
  openGraph: {
    title: '동구 맛집 탐방',
    description: '오늘의 기분에 맞는 부산 동구 맛집을 추천해드려요',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body>
        {children}
      </body>
    </html>
  );
}
