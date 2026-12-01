//This file was created by Dimitar Lyudmilov Milenkov
import React, { useState } from 'react';

// Coordenadas porcentuales mapeadas sobre la imagen del campus
const LOCATION_COORDS = {
  'Campus Library': { top: '34%', left: '26%' },
  'Main Cafeteria': { top: '30%', left: '66%' },
  'Building A02': { top: '65%', left: '72%' },
  'Science Building': { top: '85%', left: '65%' }
};

// Esquema dinámico de cambios en el campo de detalles adicionales según la categoría
const CATEGORY_EXTRAS = {
  Electronics: { label: 'Brand / Model / Serial #', placeholder: 'e.g. Apple iPhone 13, Blue case' },
  Wallet: { label: 'Color, Material & Contents', placeholder: 'e.g. Black, Leather, student ID inside' },
  Documents: { label: 'Document Type / Name on ID', placeholder: 'e.g. Passport or University card' },
  Keys: { label: 'Keychain / Number of Keys', placeholder: 'e.g. 3 keys with red lanyard' },
  Other: { label: 'Distinguishing Features', placeholder: 'e.g. Scratches, stickers, size' }
};

export default function ReportView({ items = [], onSubmit, onCancel, apiError, clearError }) {
  // Estado controlado
  const [type, setType] = useState('lost');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Wallet');
  const [location, setLocation] = useState('Campus Library');
  const [description, setDescription] = useState('');
  const [extraDetail, setExtraDetail] = useState(''); 
  const [photoUrl, setPhotoUrl] = useState('');

  // Detección de coincidencias
  const oppositeType = type === 'lost' ? 'found': 'lost';
  const potentialMatches = items.filter((item) => {
    if (item.type?.toLowerCase() !== oppositeType || item.status === 'Returned') return false;
    const matchesTitle = title.trim().length > 1 && item.title?.toLowerCase().includes(title.toLocaleLowerCase());
    const matchesCategory = item.category === category && item.location === location;
    return matchesTitle || matchesCategory; 
  })

  // Convierte la imagen en URL Base64 
  const handlePhotoUpload = (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onloadend = () => {
    setPhotoUrl(reader.result);
  };
  reader.readAsDataURL(file);
  };

  // Combina los detalles específicos de la categoría con las notas adicionales antes de enviar
  const handleSubmit = (e) => {
    e.preventDefault();
    if (clearError) clearError();
    const combinedDescription = extraDetail
      ? `[${CATEGORY_EXTRAS[category].label}: ${extraDetail}] ${description}`
      : description;
    onSubmit({
      type,
      title,
      category,
      location,
      description: combinedDescription,
      photoUrl
    });
  };

  return (
    <form onSubmit={handleSubmit} style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}> 
      {/* Encabezado y botón de regreso */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h3 style={{ margin: 0 }}>Report Lost / Found Item</h3>
        <button
          type="button"
          onClick={() => {
            if (clearError) clearError();
            onCancel();
          }}
          style={{ background: 'none', border: 'none', color: '#64748B', cursor: 'pointer', fontWeight: 'bold' }}
        >
          ✕ Back
        </button>
      </div>

      {/* Alerta descartable de error de validación del servidor */}
      {apiError && (
        <div style={{ 
          backgroundColor: '#FEF2F2', border: '1px solid #F87171', color: '#991B1B', padding: '8px 10px', 
          borderRadius: '6px', fontSize: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px'
          }}
        >
          <span><strong>Validation Error:</strong> {apiError} </span>
          {clearError && (
            <button 
              type="button" 
              onClick={clearError} 
              style={{ background: 'none', border: 'none', color: '#991B1B', fontWeight: 'bold', cursor: 'pointer' }}
            >
              ✕
            </button>
          )}
        </div>
      )}

      {/* Selector (Perdido y Encontrado) */}
      <div style={{ display: 'flex', gap: '8px' }}>
        <button
          type="button"
          onClick={() => setType('lost')}
          style={{ 
            flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #CBD5E1', backgroundColor: type === 'lost' ? '#EF4444' : '#F8FAFC', 
            color: type === 'lost' ? 'white' : '#0F172A', fontWeight: 'bold', cursor: 'pointer'
          }}
        >
          Lost Item
        </button>
        <button
          type="button"
          onClick={() => setType('found')}
          style={{
            flex: 1, padding: '10px', borderRadius: '8px', border: '1px solid #CBD5E1', backgroundColor: type === 'found' ? '#10B981' : '#F8FAFC',
            color: type === 'found' ? 'white' : '#0F172A', fontWeight: 'bold', cursor: 'pointer'
          }}
        >
          Found Item
        </button>
      </div>

      {/* Campo de título del objeto */}
      <div>
        <label style={{ fontSize: '12px', fontWeight: '600', display: 'block', marginBottom: '4px' }}>Item Title <span style={{ color: '#EF4444' }}>*</span></label>
        <input
          type="text"
          placeholder="e.g. Blue Backpack"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          style={{ width: '100%', boxSizing: 'border-box', padding: '9px', borderRadius: '8px', border: '1px solid #CBD5E1' }}
        />
      </div>

      {/* Panel de posibles coincidencias, activo solo si hay coincidencias*/}
      {potentialMatches.length > 0 && (
        <div style={{ backgroundColor: '#EEF2FF', border: '1px solid #818CF8', borderRadius: '8px', padding: '10px' }}>
          <div style={{ fontSize: '12px', fontWeight: 'bold', color: '#3730A3', marginBottom: '6px' }}>
            {potentialMatches.length} potential {oppositeType} match(es) already in database:
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            {potentialMatches.map((match) => (
              <div
                key={match.id}
                style={{
                  backgroundColor: 'white', padding: '6px 8px', borderRadius: '6px', fontSize: '11px', display: 'flex', 
                  justifyContent: 'space-between', alignItems: 'center'
                }}
              >
                <span>
                  <strong>#{match.id} {match.title}</strong> · 📍 {match.location}
                </span>
                <button
                  type="button"
                  onClick={onCancel}
                  style={{
                    backgroundColor: '#4F46E5', color: 'white', border: 'none', borderRadius: '4px', padding: '3px 8px',
                    fontSize: '10px', fontWeight: 'bold', cursor: 'pointer'
                  }}
                >
                  View on Map
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Botones de selección de categoría */}
      <div>
        <label style={{ fontSize: '12px', fontWeight: '600', display: 'block', marginBottom: '4px' }}>Category</label>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {Object.keys(CATEGORY_EXTRAS).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategory(cat);
                setExtraDetail('');
              }}
              style={{
                padding: '6px 12px', borderRadius: '999px', border: '1px solid #CBD5E1', fontSize: '12px', fontWeight: '600',
                cursor: 'pointer', backgroundColor: category === cat ? '#4F46E5' : '#F8FAFC', color: category === cat ? 'white' : '#334155'
              }}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Campo dinámico de detalles específicos según la categoría */}
      <div style={{ backgroundColor: '#F8FAFC', padding: '8px 10px', borderRadius: '8px', border: '1px solid #CBD5E1' }}>
        <label style={{ fontSize: '11px', fontWeight: '600', color: '#4F46E5', display: 'block', marginBottom: '4px' }}>
          {CATEGORY_EXTRAS[category].label}
        </label>
        <input
          type="text"
          placeholder={CATEGORY_EXTRAS[category].placeholder}
          value={extraDetail}
          onChange={(e) => setExtraDetail(e.target.value)}
          style={{ width: '100%', boxSizing: 'border-box', padding: '7px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '12px' }}
        />
      </div>

      {/* Selector interactivo de ubicación sobre el mapa del campus */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
          <label style={{ fontSize: '12px', fontWeight: '600' }}>
            Tap Building on Map <span style={{ color: '#EF4444' }}>*</span>
          </label>
          <span style={{ fontSize: '11px', fontWeight: 'bold', color: '#4F46E5' }}>📍 {location}</span>
        </div>
        <div style={{ position: 'relative', borderRadius: '10px', overflow: 'hidden', border: '1px solid #CBD5E1' }}>
          <img src="/map-campus.png" alt="Select Location" style={{ width: '100%', display: 'block' }} />
          {Object.entries(LOCATION_COORDS).map(([locationName, coords]) => {
            const isSelected = location === locationName;
            return (
              <button
                key={locationName}
                type="button"
                onClick={() => setLocation(locationName)}
                style={{
                  position: 'absolute', top: coords.top, left: coords.left, transform: isSelected ? 'translate(-50%, -50%) scale(1.15)' : 'translate(-50%, -50%)',
                  backgroundColor: isSelected ? '#4F46E5' : 'rgba(15, 23, 42, 0.75)', color: 'white', border: isSelected ? '2px solid #FDE047' : '1px solid white',
                  borderRadius: '999px', padding: '4px 8px', fontSize: '10px', fontWeight: 'bold', cursor: 'pointer', transition: 'all 0.2s ease'
                }}
              >
                {isSelected ? '📍 ' : ''}{locationName}
              </button>
            );
          })}
        </div>
      </div>

      {/* Área de foto y vista previa */}
      <div>
        <label style={{ fontSize: '12px', fontWeight: '600', display: 'block', marginBottom: '4px' }}>
          Item Photo
        </label>

        <input
          id="photo-upload"
          type="file"
          accept="image/*"
          onChange={handlePhotoUpload}
          style={{ display: 'none' }}
        />

        {!photoUrl ? (
          <label
            htmlFor="photo-upload"
            style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '90px', borderRadius: '8px',
              border: '1.5px solid #CBD5E1', backgroundColor: '#F8FAFC', color: '#64748B', fontSize: '12px', cursor: 'pointer', gap: '4px'
            }}
          >
            <span style={{ fontSize: '18px' }}>📷</span>
            <span>Click to select a photo</span>
          </label>
        ) : (
          <div style={{ position: 'relative', display: 'inline-block' }}>
            <img
              src={photoUrl}
              alt="Preview"
              style={{ width: '90px', height: '90px', objectFit: 'cover', borderRadius: '8px', border: '1px solid #CBD5E1', display: 'block' }}
            />
            <button
              type="button"
              onClick={() => setPhotoUrl('')}
              style={{
                position: 'absolute', top: '4px', right: '4px', backgroundColor: 'rgba(15, 23, 42, 0.75)', color: 'white', border: 'none',
                borderRadius: '999px', width: '20px', height: '20px', fontSize: '11px', cursor: 'pointer'
              }}
            >
              ✕
            </button>
          </div>
        )}
      </div>

      {/* Campo de notas adicionales autoajustable */}
      <div>
        <label style={{ fontSize: '12px', fontWeight: '600', display: 'block', marginBottom: '4px' }}>
          Additional Notes <span style={{ color: '#EF4444' }}>*</span>
        </label>
        <textarea
          rows="2"
          placeholder="Any other details to verify ownership..."
          value={description}
          onChange={(e) => {
            setDescription(e.target.value);
            e.target.style.height = 'auto';
            e.target.style.height = `${e.target.scrollHeight}px`;
          }}
          style={{ width: '100%', boxSizing: 'border-box', padding: '9px', borderRadius: '8px', border: '1px solid #CBD5E1', fontFamily: 'inherit', resize: 'none', overflowY: 'hidden' }}
        />
      </div>

      {/* Botón de envío del formulario */}
      <button
        type="submit"
        style={{ 
          marginTop: '4px', padding: '12px', backgroundColor: '#4F46E5', color: 'white', border: 'none', borderRadius: '8px',
          fontWeight: 'bold', fontSize: '14px', cursor: 'pointer'
        }}
      >
        Submit Report
      </button>
    </form>
  );
}