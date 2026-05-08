import { NextResponse } from 'next/server';

const NAVER_CLIENT_ID = 'ICrkiKZNsj8JZ2GzLDeO';
const NAVER_CLIENT_SECRET = 'HAFWHlQfkX';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('query') || '부산 동구 맛집';
  const display = searchParams.get('display') || '20';
  const start = searchParams.get('start') || '1';
  const sort = searchParams.get('sort') || 'comment';

  try {
    const naverUrl = `https://openapi.naver.com/v1/search/local.json?query=${encodeURIComponent(query)}&display=${display}&start=${start}&sort=${sort}`;

    const response = await fetch(naverUrl, {
      headers: {
        'X-Naver-Client-Id': NAVER_CLIENT_ID,
        'X-Naver-Client-Secret': NAVER_CLIENT_SECRET,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      return NextResponse.json(
        { error: '네이버 API 오류', detail: errorText, status: response.status },
        { status: response.status }
      );
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json(
      { error: '서버 오류', detail: error.message },
      { status: 500 }
    );
  }
}
