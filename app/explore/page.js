'use client';
import { useState, useMemo, useCallback } from 'react';
import Navbar from '../components/Navbar';
import RestaurantCard from '../components/RestaurantCard';
import { restaurants } from '../data/restaurants';

const CATEGORIES = ['전체', ...Array.from(new Set(restaurants.map((r) => r.category)))];

const stripHtml = (html) => {
  if (!html) return '';
  return html
    .replace(/<[^>]*>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ');
};

const naverToCard = (item) => ({
  id: item.link + item.title,
  name: stripHtml(item.title),
  category: item.category || '음식점',
  address: item.roadAddress || item.address || '주소 없음',
  description: item.description ? stripHtml(item.description) : `${stripHtml(item.title)} - 네이버에서 가져온 정보입니다.`,
  menu: [],
  price: '정보 없음',
  mood: [],
  rating: item.rating?.visitor ? parseFloat((item.rating.visitor / 2).toFixed(1)) : null,
  emoji: getCategoryEmoji(item.category),
  tags: [item.category].filter(Boolean),
  link: item.link,
  telephone: item.telephone,
  isNaver: true,
});

function getCategoryEmoji(category = '') {
  if (category.includes('카페') || category.includes('커피')) return '☕';
  if (category.includes('고기') || category.includes('삼겹')) return '🥩';
  if (category.includes('해산물') || category.includes('횟집')) return '🦀';
  if (category.includes('국밥') || category.includes('설렁탕')) return '🍲';
  if (category.includes('면') || category.includes('냉면')) return '🍜';
  if (category.includes('일식') || category.includes('초밥')) return '🍣';
  if (category.includes('양식') || category.includes('파스타')) return '🍝';
  if (category.includes('베이커리') || category.includes('빵')) return '🥐';
  if (category.includes('술') || category.includes('포차')) return '🍺';
  return '🍽️';
}

export default function ExplorePage() {
  const [activeTab, setActiveTab] = useState('local');
  const [activeCategory, setActiveCategory] = useState('전체');
  const [localSearch, setLocalSearch] = useState('');
  const [naverQuery, setNaverQuery] = useState('부산 동구 맛집');
  const [naverResults, setNaverResults] = useState([]);
  const [naverLoading, setNaverLoading] = useState(false);
  const [naverError, setNaverError] = useState(null);
  const [naverSearched, setNaverSearched] = useState(false);

  const filteredLocal = useMemo(() => {
    return restaurants.filter((r) => {
      const matchCategory = activeCategory === '전체' || r.category === activeCategory;
      const matchSearch =
        localSearch === '' ||
        r.name.includes(localSearch) ||
        r.description.includes(localSearch) ||
        r.menu.some((m) => m.includes(localSearch)) ||
        r.tags.some((t) => t.includes(localSearch));
      return matchCategory && matchSearch;
    });
  }, [activeCategory, localSearch]);

  const handleNaverSearch = useCallback(async (e) => {
    e?.preventDefault();
    if (!naverQuery.trim()) return;
    setNaverLoading(true);
    setNaverError(null);
    setNaverResults([]);
    setNaverSearched(true);
    try {
      const res = await fetch(
        `/api/naver-search?query=${encodeURIComponent(naverQuery)}&display=20&sort=comment`
      );
      const data = await res.json();
      if (!res.ok) {
        setNaverError(data.error || '검색 중 오류가 발생했습니다.');
      } else {
        setNaverResults((data.items || []).map(naverToCard));
      }
    } catch {
      setNaverError('네트워크 오류가 발생했습니다. 잠시 후 다시 시도해주세요.');
    } finally {
      setNaverLoading(false);
    }
  }, [naverQuery]);

  return (
    <>
      <Navbar />

      <div className="page-header">
        <h1 className="page-title">🗺️ 전체 맛집 탐색</h1>
        <p className="page-subtitle">
          등록된 맛집을 찾아보거나, 네이버에서 실시간으로 검색해보세요!
          카드를 클릭하면 네이버 지도로 바로 이동해요.
        </p>
      </div>

      {/* 탭 전환 */}
      <div className="filter-bar" style={{ marginBottom: 0 }}>
        <button
          id="tab-local"
          className={`filter-btn ${activeTab === 'local' ? 'active' : ''}`}
          onClick={() => setActiveTab('local')}
        >
          📋 등록 맛집
        </button>
        <button
          id="tab-naver"
          className={`filter-btn ${activeTab === 'naver' ? 'active' : ''}`}
          onClick={() => setActiveTab('naver')}
        >
          🟢 네이버 검색
        </button>
      </div>

      <div className="section-divider" style={{ marginTop: '20px' }} />

      {/* ===== 로컬 탭 ===== */}
      {activeTab === 'local' && (
        <>
          <div style={{ padding: '0 24px 20px', maxWidth: '960px', margin: '0 auto' }}>
            <input
              id="search-input"
              type="text"
              className="form-input"
              placeholder="🔍  맛집명, 메뉴, 태그로 검색해보세요..."
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              style={{ fontSize: '15px', padding: '14px 18px' }}
            />
          </div>

          <div className="filter-bar">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                id={`filter-${cat}`}
                className={`filter-btn ${activeCategory === cat ? 'active' : ''}`}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <section className="restaurant-section">
            <div className="section-title">
              <span>🍴</span>
              {activeCategory === '전체' ? '전체 맛집' : activeCategory}
              <span style={{ marginLeft: 'auto', fontSize: '14px', color: 'var(--text-muted)', fontWeight: 400 }}>
                {filteredLocal.length}곳
              </span>
            </div>
            {filteredLocal.length === 0 ? (
              <div className="empty-state">
                <span className="empty-emoji">🔍</span>
                <h3>검색 결과가 없어요</h3>
              </div>
            ) : (
              <div className="restaurant-grid">
                {filteredLocal.map((r, i) => (
                  <RestaurantCard key={r.id} restaurant={r} index={i} />
                ))}
              </div>
            )}
          </section>
        </>
      )}

      {/* ===== 네이버 탭 ===== */}
      {activeTab === 'naver' && (
        <>
          <div style={{ padding: '0 24px 24px', maxWidth: '960px', margin: '0 auto' }}>
            <form onSubmit={handleNaverSearch} style={{ display: 'flex', gap: '10px' }}>
              <input
                id="naver-search-input"
                type="text"
                className="form-input"
                placeholder="🟢  네이버에서 검색할 키워드를 입력하세요 (예: 부산 동구 맛집)"
                value={naverQuery}
                onChange={(e) => setNaverQuery(e.target.value)}
                style={{ fontSize: '15px', padding: '14px 18px', flex: 1 }}
              />
              <button
                id="naver-search-btn"
                type="submit"
                className="submit-btn"
                style={{ width: 'auto', padding: '0 28px', marginTop: 0, whiteSpace: 'nowrap' }}
                disabled={naverLoading}
              >
                {naverLoading ? '검색 중...' : '검색'}
              </button>
            </form>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '14px' }}>
              {['부산 동구 맛집', '초량동 맛집', '범일동 맛집', '좌천동 카페', '이바구길 카페', '동구 국밥'].map((tag) => (
                <button
                  key={tag}
                  className="filter-btn"
                  onClick={() => {
                    setNaverQuery(tag);
                    setTimeout(() => document.getElementById('naver-search-btn')?.click(), 50);
                  }}
                  style={{ fontSize: '12px', padding: '5px 12px' }}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          <section className="restaurant-section">
            {naverLoading && (
              <div className="empty-state">
                <span className="empty-emoji" style={{ filter: 'none' }}>⏳</span>
                <h3>네이버에서 검색 중...</h3>
                <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginTop: '6px' }}>잠시만 기다려주세요</p>
              </div>
            )}
            {!naverLoading && naverError && (
              <div className="empty-state">
                <span className="empty-emoji">⚠️</span>
                <h3>오류가 발생했어요</h3>
                <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginTop: '6px' }}>{naverError}</p>
              </div>
            )}
            {!naverLoading && !naverError && naverSearched && naverResults.length === 0 && (
              <div className="empty-state">
                <span className="empty-emoji">🔍</span>
                <h3>검색 결과가 없어요</h3>
              </div>
            )}
            {!naverLoading && !naverSearched && (
              <div className="empty-state">
                <span className="empty-emoji">🟢</span>
                <h3>네이버 지역 검색</h3>
                <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginTop: '6px' }}>
                  위의 검색창에 키워드를 입력하거나<br />빠른 검색 태그를 클릭해보세요!
                </p>
              </div>
            )}
            {!naverLoading && naverResults.length > 0 && (
              <>
                <div className="section-title">
                  <span>🟢</span> 네이버 검색 결과
                  <span style={{ marginLeft: 'auto', fontSize: '14px', color: 'var(--text-muted)', fontWeight: 400 }}>
                    {naverResults.length}곳 · 카드 클릭 시 네이버 지도로 이동
                  </span>
                </div>
                <div className="restaurant-grid">
                  {naverResults.map((r, i) => (
                    <NaverRestaurantCard key={r.id} restaurant={r} index={i} />
                  ))}
                </div>
              </>
            )}
          </section>
        </>
      )}
    </>
  );
}

// 네이버 전용 카드 컴포넌트 — 카드 클릭 시 네이버 지도로 이동
function NaverRestaurantCard({ restaurant: r, index = 0 }) {
  // Naver Local API의 link는 "https://map.naver.com/v5/entry/place/..." 형식
  // link가 없으면 이름+주소로 네이버 지도 검색 URL 생성
  const mapUrl = r.link ||
    `https://map.naver.com/v5/search/${encodeURIComponent('부산 ' + r.name)}`;

  return (
    <div
      className="restaurant-card"
      style={{ animationDelay: `${index * 0.06}s`, cursor: 'pointer' }}
      onClick={() => window.open(mapUrl, '_blank', 'noopener,noreferrer')}
      title="클릭하면 네이버 지도에서 확인할 수 있어요"
    >
      <div style={{ padding: '6px 16px 0', display: 'flex', justifyContent: 'flex-end' }}>
        <span style={{
          fontSize: '11px', fontWeight: 600, color: '#03c75a',
          background: 'rgba(3,199,90,0.1)', border: '1px solid rgba(3,199,90,0.25)',
          borderRadius: '999px', padding: '2px 10px',
        }}>
          🟢 NAVER
        </span>
      </div>

      <div className="card-header" style={{ paddingTop: '12px' }}>
        <div className="card-emoji-wrap">{r.emoji}</div>
        {r.rating && <div className="card-rating">⭐ {r.rating}</div>}
      </div>

      <div className="card-body">
        <div className="card-name">{r.name}</div>
        <div className="card-category">{r.category}</div>
        <div className="card-description">{r.description}</div>
        <div className="card-address">📍 {r.address}</div>
        {r.telephone && (
          <div className="card-address" style={{ marginBottom: '12px' }}>
            📞 {r.telephone}
          </div>
        )}
        {r.tags.length > 0 && (
          <div className="card-tags">
            {r.tags.map((tag) => (
              <span key={tag} className="tag">{tag}</span>
            ))}
          </div>
        )}
        <div style={{
          marginTop: '12px', paddingTop: '12px',
          borderTop: '1px solid var(--border)',
          display: 'flex', alignItems: 'center', gap: '4px',
          fontSize: '12px', color: '#03c75a', fontWeight: 600,
        }}>
          🗺️ 네이버 지도에서 보기 →
        </div>
      </div>
    </div>
  );
}
