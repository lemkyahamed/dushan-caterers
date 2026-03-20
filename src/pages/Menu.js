// src/pages/Menu.js
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { menuCategories } from '../utils/menuData';

export default function Menu() {
  const [activeCategory, setActiveCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [dietaryFilter, setDietaryFilter] = useState('all');

  const filteredItems = menuCategories.flatMap(cat =>
    cat.items
      .filter(item => {
        const matchCat = activeCategory === 'all' || cat.id === activeCategory;
        const matchSearch = item.name.toLowerCase().includes(search.toLowerCase());
        const matchDiet = dietaryFilter === 'all' ||
          (dietaryFilter === 'vegan' && item.dietary?.includes('vegan')) ||
          (dietaryFilter === 'vegetarian' && (item.dietary?.includes('vegetarian') || item.dietary?.includes('vegan'))) ||
          (dietaryFilter === 'non-veg' && (!item.dietary || item.dietary.length === 0));
        return matchCat && matchSearch && matchDiet;
      })
      .map(item => ({ ...item, category: cat.name, categoryId: cat.id }))
  );

  return (
    <div style={{ paddingTop: 100 }}>
      <div className="page-header">
        <h1>Our <span>Menu</span></h1>
        <p style={{ color: '#888', marginTop: 8, fontFamily: 'Jost', letterSpacing: 2, fontSize: 13 }}>
          AUTHENTIC SRI LANKAN CUISINE FOR EVERY OCCASION
        </p>
      </div>

      <div className="container" style={{ padding: '40px 20px' }}>
        {/* Filters */}
        <div className="menu-filters">
          <input
            className="form-control"
            placeholder="Search menu items..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ maxWidth: 300 }}
          />
          <div className="filter-tabs">
            {[{ id: 'all', label: 'All Items' }, ...menuCategories.map(c => ({ id: c.id, label: `${c.icon} ${c.name}` }))].map(cat => (
              <button
                key={cat.id}
                className={`filter-tab ${activeCategory === cat.id ? 'active' : ''}`}
                onClick={() => setActiveCategory(cat.id)}
              >
                {cat.label}
              </button>
            ))}
          </div>
          <div className="dietary-tabs">
            {['all', 'vegan', 'vegetarian', 'non-veg'].map(d => (
              <button
                key={d}
                className={`dietary-tab ${dietaryFilter === d ? 'active' : ''}`}
                onClick={() => setDietaryFilter(d)}
              >
                {d === 'all' ? 'All' : d === 'vegan' ? 'Vegan' : d === 'vegetarian' ? 'Vegetarian' : 'Non-Veg'}
              </button>
            ))}
          </div>
        </div>

        {/* Items Grid */}
        <div className="menu-grid">
          {filteredItems.map(item => (
            <div key={item.id} className="menu-item-card">
              <div className="menu-item-icon">
                {menuCategories.find(c => c.id === item.categoryId)?.icon}
              </div>
              <div className="menu-item-content">
                <div className="menu-item-cat">{item.category}</div>
                <h3 className="menu-item-name">{item.name}</h3>
                <p className="menu-item-desc">{item.description}</p>
                <div className="menu-item-footer">
                  <div>
                    <div className="menu-item-price">LKR {item.price.toLocaleString()}</div>
                    <div className="menu-item-unit">{item.unit}</div>
                  </div>
                  {item.dietary?.length > 0 && (
                    <div className="dietary-badges">
                      {item.dietary.map(d => (
                        <span key={d} className={`badge badge-${d === 'vegan' ? 'success' : 'info'}`}>
                          {d}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredItems.length === 0 && (
          <div style={{ textAlign: 'center', padding: '60px 0', color: '#888' }}>
            <div><i className="bi bi-search" style={{fontSize:40,color:'#ccc'}}/></div>
            <p>No items found. Try a different search.</p>
          </div>
        )}

        {/* CTA Banner */}
        <div className="menu-cta">
          <h2>Ready to create your custom menu?</h2>
          <p>Use our AI-powered tool to build the perfect menu for your event and get an instant price estimate.</p>
          <Link to="/customize" className="btn btn-gold" style={{ marginTop: 16 }}>
            <><i className="bi bi-pencil-square" style={{marginRight:6}}/>Customize Your Menu Now</>
          </Link>
        </div>
      </div>

      <style>{`
        .menu-filters { display: flex; flex-direction: column; gap: 16px; margin-bottom: 40px; }
        .filter-tabs { display: flex; flex-wrap: wrap; gap: 8px; }
        .filter-tab {
          padding: 8px 18px;
          border: 2px solid var(--cream-dark);
          border-radius: 30px;
          background: white;
          font-family: 'Jost', sans-serif;
          font-size: 13px;
          cursor: pointer;
          transition: all 0.3s;
          font-weight: 500;
        }
        .filter-tab:hover, .filter-tab.active { border-color: var(--gold); background: var(--gold); color: var(--dark); }
        .dietary-tabs { display: flex; gap: 8px; }
        .dietary-tab {
          padding: 6px 16px;
          border: 1px solid var(--cream-dark);
          border-radius: 20px;
          background: white;
          font-family: 'Jost', sans-serif;
          font-size: 12px;
          cursor: pointer;
          transition: all 0.3s;
        }
        .dietary-tab.active { border-color: var(--gold); background: var(--gold); color: var(--dark); }
        .menu-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 20px; }
        .menu-item-card {
          background: white;
          border-radius: 12px;
          box-shadow: 0 2px 12px rgba(0,0,0,0.07);
          overflow: hidden;
          display: flex;
          transition: all 0.3s;
          border-left: 4px solid transparent;
        }
        .menu-item-card:hover { transform: translateY(-3px); box-shadow: 0 6px 24px rgba(0,0,0,0.12); border-left-color: var(--gold); }
        .menu-item-icon {
          background: var(--cream);
          display: flex;
          align-items: center;
          justify-content: center;
          width: 70px;
          font-size: 28px;
          flex-shrink: 0;
        }
        .menu-item-content { padding: 16px; flex: 1; }
        .menu-item-cat { font-size: 10px; color: var(--gold); font-weight: 700; letter-spacing: 2px; text-transform: uppercase; margin-bottom: 4px; }
        .menu-item-name { font-family: 'Cormorant Garamond', serif; font-size: 1.1rem; margin-bottom: 6px; color: var(--dark); }
        .menu-item-desc { font-size: 12px; color: #888; line-height: 1.5; margin-bottom: 12px; }
        .menu-item-footer { display: flex; justify-content: space-between; align-items: flex-end; }
        .menu-item-price { font-weight: 700; color: var(--dark); font-size: 15px; }
        .menu-item-unit { font-size: 11px; color: #aaa; }
        .dietary-badges { display: flex; gap: 4px; }
        .menu-cta {
          margin-top: 60px;
          background: var(--dark);
          border-radius: 16px;
          padding: 50px;
          text-align: center;
        }
        .menu-cta h2 { font-family: 'Cormorant Garamond', serif; color: white; font-size: 2rem; margin-bottom: 10px; }
        .menu-cta p { color: #888; }
        @media (max-width: 600px) {
          .menu-grid { grid-template-columns: 1fr; }
          .menu-cta { padding: 30px 20px; }
        }
      `}</style>
    </div>
  );
}