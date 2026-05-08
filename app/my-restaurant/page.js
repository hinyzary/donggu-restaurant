'use client';
import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { moods } from '../data/restaurants';

const STORAGE_KEY = 'donggu-my-restaurants';

const initialForm = {
  name: '',
  category: '',
  address: '',
  menu: '',
  description: '',
  price: '',
  selectedMoods: [],
  rating: '4.0',
  emoji: '🍽️',
};

const EMOJI_OPTIONS = ['🍽️', '🍜', '🍣', '🥩', '🍲', '☕', '🍺', '🦀', '🥐', '🍝', '🔥', '🍵', '🥣', '🐟', '🍱'];

export default function MyRestaurantPage() {
  const [myRestaurants, setMyRestaurants] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [toast, setToast] = useState(false);
  const [showForm, setShowForm] = useState(true);
  const [editingId, setEditingId] = useState(null);

  // LocalStorage에서 불러오기
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) setMyRestaurants(JSON.parse(stored));
    } catch {
      // ignore
    }
  }, []);

  // LocalStorage에 저장
  const saveToStorage = (data) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleMoodToggle = (moodLabel) => {
    setForm((prev) => ({
      ...prev,
      selectedMoods: prev.selectedMoods.includes(moodLabel)
        ? prev.selectedMoods.filter((m) => m !== moodLabel)
        : [...prev.selectedMoods, moodLabel],
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.category.trim()) return;

    if (editingId) {
      // 수정 모드
      const updated = myRestaurants.map((r) => {
        if (r.id === editingId) {
          return {
            ...r,
            name: form.name.trim(),
            category: form.category.trim(),
            address: form.address.trim() || '주소 미입력',
            menu: form.menu.split(',').map((m) => m.trim()).filter(Boolean),
            description: form.description.trim() || '등록된 설명이 없습니다.',
            price: form.price.trim() || '가격 미입력',
            mood: form.selectedMoods,
            rating: parseFloat(form.rating),
            emoji: form.emoji,
          };
        }
        return r;
      });
      setMyRestaurants(updated);
      saveToStorage(updated);
      setEditingId(null);
      setForm(initialForm);
      setToast('✅ 맛집 정보가 수정되었어요!');
    } else {
      // 신규 등록 모드
      const newEntry = {
        id: Date.now(),
        name: form.name.trim(),
        category: form.category.trim(),
        address: form.address.trim() || '주소 미입력',
        menu: form.menu.split(',').map((m) => m.trim()).filter(Boolean),
        description: form.description.trim() || '등록된 설명이 없습니다.',
        price: form.price.trim() || '가격 미입력',
        mood: form.selectedMoods,
        rating: parseFloat(form.rating),
        emoji: form.emoji,
        tags: [],
        createdAt: new Date().toLocaleDateString('ko-KR'),
      };

      const updated = [newEntry, ...myRestaurants];
      setMyRestaurants(updated);
      saveToStorage(updated);
      setForm(initialForm);
      setToast('✅ 맛집이 성공적으로 등록되었어요!');
    }

    // 토스트 표시
    setTimeout(() => setToast(false), 2500);
  };

  const handleEdit = (r) => {
    setEditingId(r.id);
    setForm({
      name: r.name,
      category: r.category,
      address: r.address === '주소 미입력' ? '' : r.address,
      menu: r.menu.join(', '),
      description: r.description === '등록된 설명이 없습니다.' ? '' : r.description,
      price: r.price === '가격 미입력' ? '' : r.price,
      selectedMoods: r.mood,
      rating: r.rating.toFixed(1),
      emoji: r.emoji,
    });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setForm(initialForm);
  };

  const handleDelete = (id) => {
    const updated = myRestaurants.filter((r) => r.id !== id);
    setMyRestaurants(updated);
    saveToStorage(updated);
  };

  return (
    <>
      <Navbar />

      <div className="page-header">
        <h1 className="page-title">📝 나만의 맛집 추천</h1>
        <p className="page-subtitle">
          내가 발견한 동구의 숨겨진 맛집을 기록하고 공유해보세요!
          등록된 맛집은 이 기기에 저장됩니다.
        </p>
      </div>

      {/* 등록 폼 토글 버튼 */}
      <div style={{ padding: '0 24px 24px', maxWidth: '640px', margin: '0 auto' }}>
        <button
          id="toggle-form-btn"
          onClick={() => {
            if (editingId) handleCancelEdit();
            setShowForm((v) => !v);
          }}
          className="submit-btn"
          style={{ marginTop: 0 }}
        >
          {editingId ? '✕ 수정 취소하기' : (showForm ? '✕ 입력 폼 숨기기' : '✚ 새 맛집 등록하기')}
        </button>
      </div>

      {/* 등록 폼 */}
      {showForm && (
        <section className="form-section">
          <div className="form-card">
            <h2>{editingId ? '✏️ 맛집 정보 수정' : '🗺️ 맛집 정보 입력'}</h2>

            <form onSubmit={handleSubmit}>
              {/* 이모지 선택 */}
              <div className="form-group">
                <label className="form-label">대표 이모지</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  {EMOJI_OPTIONS.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, emoji }))}
                      style={{
                        width: '40px',
                        height: '40px',
                        fontSize: '20px',
                        borderRadius: '8px',
                        border: `1px solid ${form.emoji === emoji ? 'var(--accent-orange)' : 'var(--border)'}`,
                        background: form.emoji === emoji ? 'rgba(255,107,53,0.15)' : 'var(--bg-card)',
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                      }}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label" htmlFor="restaurant-name">맛집 이름 *</label>
                  <input
                    id="restaurant-name"
                    name="name"
                    className="form-input"
                    placeholder="예) 초량 돼지국밥"
                    value={form.name}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="restaurant-category">카테고리 *</label>
                  <input
                    id="restaurant-category"
                    name="category"
                    className="form-input"
                    placeholder="예) 국밥, 카페, 한식"
                    value={form.category}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="restaurant-address">주소</label>
                <input
                  id="restaurant-address"
                  name="address"
                  className="form-input"
                  placeholder="예) 부산 동구 초량동 ○○로 ○○"
                  value={form.address}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="restaurant-menu">대표 메뉴 (쉼표로 구분)</label>
                <input
                  id="restaurant-menu"
                  name="menu"
                  className="form-input"
                  placeholder="예) 돼지국밥, 순대국밥, 수육"
                  value={form.menu}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="restaurant-description">한 줄 소개</label>
                <textarea
                  id="restaurant-description"
                  name="description"
                  className="form-textarea"
                  placeholder="이 맛집의 매력을 한 줄로 소개해보세요!"
                  value={form.description}
                  onChange={handleChange}
                />
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label" htmlFor="restaurant-price">가격대</label>
                  <input
                    id="restaurant-price"
                    name="price"
                    className="form-input"
                    placeholder="예) 8,000원~"
                    value={form.price}
                    onChange={handleChange}
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="restaurant-rating">평점</label>
                  <select
                    id="restaurant-rating"
                    name="rating"
                    className="form-select"
                    value={form.rating}
                    onChange={handleChange}
                  >
                    {['5.0', '4.9', '4.8', '4.7', '4.6', '4.5', '4.4', '4.3', '4.2', '4.1', '4.0', '3.9', '3.8'].map(
                      (v) => <option key={v} value={v}>⭐ {v}</option>
                    )}
                  </select>
                </div>
              </div>

              {/* 기분 선택 */}
              <div className="form-group">
                <label className="form-label">어떤 기분에 어울려요?</label>
                <div className="mood-checkbox-group">
                  {moods.map((mood) => {
                    const checked = form.selectedMoods.includes(mood.label);
                    return (
                      <label
                        key={mood.id}
                        className={`mood-checkbox-label ${checked ? 'checked' : ''}`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => handleMoodToggle(mood.label)}
                        />
                        <span>{mood.emoji}</span>
                        <span>{mood.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <button id="submit-restaurant-btn" type="submit" className="submit-btn">
                {editingId ? '✏️ 정보 수정 완료' : '🗺️ 내 맛집 등록하기'}
              </button>
            </form>
          </div>
        </section>
      )}

      {/* 내 맛집 목록 */}
      <section className="my-list-section">
        <div className="my-list-header">
          <h2 className="section-title" style={{ marginBottom: 0 }}>
            <span>📌</span> 내가 등록한 맛집
            <span className="badge-count">{myRestaurants.length}</span>
          </h2>
        </div>

        {myRestaurants.length === 0 ? (
          <div className="empty-state">
            <span className="empty-emoji">🗺️</span>
            <h3>아직 등록된 맛집이 없어요</h3>
            <p style={{ fontSize: '14px', color: 'var(--text-muted)', marginTop: '6px' }}>
              위 폼에서 첫 번째 맛집을 등록해보세요!
            </p>
          </div>
        ) : (
          <div>
            {myRestaurants.map((r) => (
              <div key={r.id} className="my-restaurant-card">
                <div style={{ display: 'flex', gap: '16px', flex: 1 }}>
                  <div style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '12px',
                    background: 'var(--bg-card-hover)',
                    border: '1px solid var(--border)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '24px',
                    flexShrink: 0,
                  }}>
                    {r.emoji}
                  </div>
                  <div className="my-card-info" style={{ flex: 1 }}>
                    <h3>
                      {r.name}
                      <span style={{
                        marginLeft: '8px',
                        fontSize: '12px',
                        color: 'var(--accent-orange)',
                        fontWeight: 500,
                      }}>
                        {r.category}
                      </span>
                    </h3>
                    <div className="my-card-meta">
                      📍 {r.address} &nbsp;·&nbsp; 💰 {r.price} &nbsp;·&nbsp; ⭐ {r.rating} &nbsp;·&nbsp; 📅 {r.createdAt}
                    </div>
                    <p>{r.description}</p>
                    {r.menu.length > 0 && (
                      <div className="card-menu" style={{ marginTop: '10px' }}>
                        {r.menu.map((item) => (
                          <span key={item} className="menu-item">{item}</span>
                        ))}
                      </div>
                    )}
                    {r.mood.length > 0 && (
                      <div className="card-tags" style={{ marginTop: '8px' }}>
                        {r.mood.map((m) => {
                          const moodData = moods.find((md) => md.label === m);
                          return (
                            <span key={m} className="tag">
                              {moodData?.emoji} {m}
                            </span>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
                <div className="card-actions">
                  <button
                    className="edit-btn"
                    onClick={() => handleEdit(r)}
                  >
                    ✏️ 수정
                  </button>
                  <button
                    className="delete-btn"
                    onClick={() => handleDelete(r.id)}
                  >
                    🗑️ 삭제
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 토스트 */}
      <div className={`toast ${toast ? 'show' : ''}`}>
        {toast}
      </div>
    </>
  );
}
