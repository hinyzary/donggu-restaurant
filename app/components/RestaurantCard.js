export default function RestaurantCard({ restaurant, index = 0 }) {
  // "부산 동구 " 접두사를 붙이면 이름에 이미 "동구"가 있는 경우 중복됨
  // → "부산 "만 붙여서 "부산 동구 대게왕" 형태가 되도록 수정
  const naverMapUrl = `https://map.naver.com/v5/search/${encodeURIComponent(
    '부산 ' + restaurant.name
  )}`;

  const handleCardClick = () => {
    window.open(naverMapUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div
      className="restaurant-card"
      style={{ animationDelay: `${index * 0.08}s`, cursor: 'pointer' }}
      onClick={handleCardClick}
      title="클릭하면 네이버 지도에서 확인할 수 있어요"
    >
      <div className="card-header">
        <div className="card-emoji-wrap">
          {restaurant.emoji}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {restaurant.isUserAdded && (
            <span style={{
              fontSize: '10px',
              backgroundColor: 'var(--accent-pink)',
              color: 'white',
              padding: '2px 6px',
              borderRadius: '4px',
              fontWeight: 800,
              letterSpacing: '0.5px'
            }}>MY</span>
          )}
          <div className="card-rating">
            ⭐ {restaurant.rating}
          </div>
        </div>
      </div>
      <div className="card-body">
        <div className="card-name">{restaurant.name}</div>
        <div className="card-category">{restaurant.category}</div>
        <div className="card-description">{restaurant.description}</div>
        <div className="card-address">
          📍 {restaurant.address}
        </div>
        <div className="card-menu">
          {restaurant.menu.slice(0, 3).map((item) => (
            <span key={item} className="menu-item">{item}</span>
          ))}
        </div>
        <div className="card-tags">
          {restaurant.tags.map((tag) => (
            <span key={tag} className="tag">{tag}</span>
          ))}
        </div>
        <div className="card-price">💰 {restaurant.price}</div>
        <div style={{
          marginTop: '12px',
          paddingTop: '12px',
          borderTop: '1px solid var(--border)',
          display: 'flex',
          alignItems: 'center',
          gap: '4px',
          fontSize: '12px',
          color: '#03c75a',
          fontWeight: 600,
        }}>
          🗺️ 네이버 지도에서 보기 →
        </div>
      </div>
    </div>
  );
}
