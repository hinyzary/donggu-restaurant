'use client';
import { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import RestaurantCard from './components/RestaurantCard';
import { restaurants, moods, moodMap } from './data/restaurants';

const STORAGE_KEY = 'donggu-my-restaurants';

export default function HomePage() {
  const [selectedMood, setSelectedMood] = useState(null);
  const [myRestaurants, setMyRestaurants] = useState([]);

  // LocalStorage에서 사용자 맛집 불러오기
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        // 이미 저장된 맛집에 'isUserAdded' 플래그 추가 (구분용)
        setMyRestaurants(parsed.map(r => ({ ...r, isUserAdded: true })));
      }
    } catch (e) {
      console.error('Failed to load my restaurants', e);
    }
  }, []);

  // 전체 맛집 목록 통합
  const allRestaurants = [...restaurants, ...myRestaurants];

  const filteredRestaurants = selectedMood
    ? allRestaurants.filter((r) =>
        r.mood.includes(moodMap[selectedMood])
      )
    : [];

  const selectedMoodData = moods.find((m) => m.id === selectedMood);

  return (
    <>
      <Navbar />

      {/* Hero */}
      <section className="hero">
        <div className="hero-badge">
          <span>📍</span> 부산광역시 동구
        </div>
        <h1 className="hero-title">
          오늘의 기분으로<br />
          <span className="gradient-text">맛집을 골라봐요</span>
        </h1>
        <p className="hero-subtitle">
          지금 내 기분을 선택하면, 딱 맞는 동구 맛집을 추천해드려요.
          초량부터 이바구길까지, 숨겨진 맛집을 발견하세요!
        </p>
      </section>

      {/* 기분 선택 */}
      <section className="mood-section">
        <h2 className="section-title">
          <span>💭</span> 지금 어떤 기분이에요?
        </h2>
        <div className="mood-grid">
          {moods.map((mood) => (
            <button
              key={mood.id}
              className={`mood-card ${selectedMood === mood.id ? 'selected' : ''}`}
              style={{
                '--mood-color': mood.color,
                backgroundColor: selectedMood === mood.id ? mood.bgColor : undefined,
              }}
              onClick={() =>
                setSelectedMood(selectedMood === mood.id ? null : mood.id)
              }
            >
              <span className="mood-emoji">{mood.emoji}</span>
              <span className="mood-label" style={{ color: selectedMood === mood.id ? mood.color : undefined }}>
                {mood.label}
              </span>
              <span className="mood-desc">{mood.description}</span>
            </button>
          ))}
        </div>
      </section>

      {/* 추천 결과 */}
      {selectedMood === null ? (
        <div className="empty-state">
          <span className="empty-emoji">👆</span>
          <h3>기분을 선택해보세요!</h3>
          <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginTop: '6px' }}>
            위의 기분 카드를 클릭하면 맞춤 맛집을 추천해드려요
          </p>
        </div>
      ) : (
        <section className="restaurant-section">
          <h2 className="section-title">
            <span>{selectedMoodData?.emoji}</span>
            &ldquo;{selectedMoodData?.label}&rdquo; 기분엔 이곳 어때요?
            <span style={{
              marginLeft: 'auto',
              fontSize: '14px',
              color: 'var(--text-muted)',
              fontWeight: 400
            }}>
              {filteredRestaurants.length}곳
            </span>
          </h2>

          {filteredRestaurants.length === 0 ? (
            <div className="empty-state">
              <span className="empty-emoji">😅</span>
              <h3>아직 추천 맛집이 없어요</h3>
              <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginTop: '6px' }}>
                다른 기분을 선택해보거나, 나만의 맛집을 등록해보세요!
              </p>
            </div>
          ) : (
            <div className="restaurant-grid">
              {filteredRestaurants.map((r, i) => (
                <RestaurantCard key={r.id} restaurant={r} index={i} />
              ))}
            </div>
          )}
        </section>
      )}
    </>
  );
}
