# Temple Markers & Locations Map Display Analysis

## Overview
This document provides a detailed analysis of how temple locations and markers are created, displayed, and formatted on the map within the Darshnam AI application.

---

## 1. Main Map Component: GisMap.jsx

### File: [src/components/GisMap.jsx](src/components/GisMap.jsx)

#### Coordinate Storage Format
- **Format**: `[latitude, longitude]` (Array with 2 numbers)
- **Order**: Always `[lat, lng]` - this is the Leaflet standard
- **Example**: `[13.6833, 79.3474]` for Tirupati temple

#### Node Structure (Temple Markers)
Nodes are defined as objects with the following structure:
```javascript
{
  id: 'temple',
  name: 'Srivari Temple',
  coords: [13.6833, 79.3474],
  type: 'temple',
  health: 88,
  status: 'NORMAL'
}
```

**Key Properties:**
- `id`: Unique identifier for the marker
- `name`: Display name of the temple/location
- `coords`: Array with `[latitude, longitude]`
- `type`: Marker type ('temple', 'queue', 'pac', 'locker', 'toilet', 'health', 'transit', 'station', 'waypoint', 'landmark')
- `health`: Health/operational status percentage
- `status`: Status string ('NORMAL', 'HEAVY', 'CRITICAL', 'FULL', etc.)

---

## 2. Temple Marker Creation & Rendering

### Icon Creation Functions

#### For Global Hub Views (Multi-temple display)
**Function**: `createTempleNodeIcon()` (lines 46-86 in GisMap.jsx)

Creates custom emoji-based icons with:
- Temple-specific emoji (🕉️, 🏛️, 🔱, 🦁, etc.)
- Pulsing animation effect
- Health percentage display
- Color-coded ring animation

```javascript
const createTempleNodeIcon = (name = 'UNKNOWN', color, health) => {
  const hubIcons = {
    'TIRUPATI': '🕉️',
    'VIJAYAWADA': '🏛️',
    'SRISAILAM': '🔱',
    // ... more temple mappings
  };
  
  return L.divIcon({
    html: renderToString(...),
    className: 'temple-hub-marker',
    iconSize: [120, 80],
    iconAnchor: [60, 40],
  });
};
```

#### For Status-based Icons
**Function**: `createStatusIcon()` (lines 88-138 in GisMap.jsx)

Shows operational status with icons:
- Pulsing animations based on criticality
- Color indicates status (red=critical, orange=heavy, yellow=moderate, green=normal)
- Type-specific icons (Landmark icon for temples)

---

## 3. Marker Rendering on Map (lines 1295-1380 in GisMap.jsx)

### Map Node Rendering Loop
```jsx
{visibleNodes.map(node => {
  // 1. Get status data
  const status = getStatusOfNode(node?.id);
  const healthValue = parseInt(status?.health) || 88;
  
  // 2. Determine color based on status
  let statusColor = '#94a3b8';
  if (status?.status === 'CRITICAL') statusColor = '#ef4444';
  else if (status?.status === 'HEAVY') statusColor = '#f97316';
  // ...
  
  // 3. Render marker
  return (
    <Marker
      position={node?.coords || [0, 0]}
      icon={isGlobalHub 
        ? createTempleNodeIcon(node?.name?.split(' ')[0], statusColor, status?.health || 92)
        : createStatusIcon(status?.status || 'NORMAL', statusColor, node?.type, ...)
      }
      zIndexOffset={...}
      eventHandlers={{
        click: () => {
          if (node.type === 'temple') {
            window.dispatchEvent(new CustomEvent('darshan:temple-clicked', {
              detail: { id: node.id, name: node.name, sector: sector }
            }));
          }
        }
      }}
    >
      <Popup>{/* Detailed temple info popup */}</Popup>
    </Marker>
  );
})}
```

### Coordinate Validation
Before rendering:
1. Check if `node?.coords` exists
2. Verify array length is 2
3. Check both values are defined and not NaN

---

## 4. Temple Data Sources & Format Handling

### Multiple Data Sources (In Priority Order)

#### Source 1: User-Imported POIs
**File**: [src/data/templePOIs.import.json](src/data/templePOIs.import.json)
- Format: Can use `coords` or `latitude`/`longitude`

#### Source 2: Groq/Sambanova Overrides
**File**: [src/data/groq_sambanova_poiOverrides.json](src/data/groq_sambanova_poiOverrides.json)
- Format: Uses `coords` array `[latitude, longitude]`

#### Source 3: Overpass (OSM) Overrides
**File**: [src/data/overpass_poiOverrides.json](src/data/overpass_poiOverrides.json)
- Format: Uses `coords` array

#### Source 4: POI Overrides (Nominatim)
**File**: [src/data/poiOverrides.json](src/data/poiOverrides.json)
- Format: Uses `coords` array

#### Source 5: Hub Overrides (Main Temple Centers)
**File**: [src/data/hubOverrides.json](src/data/hubOverrides.json)
- Format: `center` property with `[latitude, longitude]`
- **Example**:
```json
{
  "tirupati": {
    "center": [13.6832292, 79.3473083],
    "display_name": "..."
  }
}
```

#### Source 6: Local Tirupati Nodes
**File**: [src/data/tirupatiNodes.js](src/data/tirupatiNodes.js)
- Hardcoded local PAC/facility data

#### Source 7: Hardcoded Nodes in Component
- Defined in `useEffect` hooks based on sector selection
- Each sector has different sets of hardcoded nodes (lines 915-1105 in GisMap.jsx)

### Coordinate Normalization (MapPOILayer.jsx, lines 25-37)

```javascript
const normalizeCoords = (raw) => {
  if (!raw) return null;
  
  // Handle array format: [lat, lng]
  if (Array.isArray(raw) && raw.length >= 2 && typeof raw[0] === 'number')
    return [raw[0], raw[1]];
  
  // Handle object format with .lat/.lng
  if (raw && typeof raw === 'object') {
    if (typeof raw.lat === 'number' && typeof raw.lng === 'number')
      return [raw.lat, raw.lng];
    
    // Handle GeoJSON format: latitudeCenter/longitudeCenter
    if (typeof raw.latitudeCenter === 'number' && typeof raw.longitudeCenter === 'number')
      return [raw.latitudeCenter, raw.longitudeCenter];
    
    // Handle direct format: latitude/longitude
    if (typeof raw.latitude === 'number' && typeof raw.longitude === 'number')
      return [raw.latitude, raw.longitude];
  }
  
  // Handle string format: "lat,lng"
  if (typeof raw === 'string' && raw.includes(',')) {
    const parts = raw.split(',').map(s => Number(s.trim()));
    if (parts.length >= 2 && !Number.isNaN(parts[0]) && !Number.isNaN(parts[1]))
      return [parts[0], parts[1]];
  }
  
  return null;
};
```

**Supported Formats:**
1. Array: `[latitude, longitude]`
2. Object with `.lat`/`.lng`: `{lat: 13.68, lng: 79.34}`
3. Object with `.latitude`/`.longitude`: `{latitude: 13.68, longitude: 79.34}`
4. GeoJSON format: `{latitudeCenter: 13.68, longitudeCenter: 79.34}`
5. String: `"13.68,79.34"`

---

## 5. Hub Location Registry (Global View)

**Location**: [src/components/GisMap.jsx](src/components/GisMap.jsx), lines 863-876

```javascript
const hubRegistry = {
  tirupati: [13.6288, 79.4192],
  vijayawada: [16.5062, 80.6480],
  srisailam: [16.0748, 78.8682],
  simhachalam: [17.7665, 83.2506],
  annavaram: [17.2800, 82.4000],
  sabarimala: [9.4412, 77.0813],
  madurai_meenakshi: [9.9195, 78.1193],
  varanasi_kashi: [25.3176, 83.0062],
  puri_jagannath: [19.8135, 85.8312],
  kedarnath: [30.7352, 79.0669],
  badrinath: [30.7433, 79.4938],
  somnath: [20.8880, 70.4012]
};
```

**Format**: `[latitude, longitude]`

---

## 6. Coordinate Usage in Map Display

### Marker Position Placement
```jsx
<Marker position={node?.coords || [0, 0]} icon={...} />
```
- Leaflet expects position as `[latitude, longitude]`
- **NO REVERSAL NEEDED** - all internal coordinates follow this standard

### Distance Calculations (lines 899)
```javascript
const dist = L.latLng(userPos).distanceTo(L.latLng(coords));
```
- `L.latLng()` expects `[lat, lng]` format
- Input coordinates are in correct format

### Click Handler (MapClickHandler, lines 293-294)
```javascript
const coords = [e.latlng.lat, e.latlng.lng];
```
- Leaflet click event provides `.lat` and `.lng` properties
- Code correctly constructs `[lat, lng]` array

### Reverse Geocoding (Calls throughout)
```javascript
const name = await reverseGeocode(userPos[0], userPos[1]);
// userPos[0] = latitude, userPos[1] = longitude
```

---

## 7. POI Layer (MapPOILayer.jsx)

### POI Data Loading (lines 72-155)
Fetches POIs from `/api/temple/knowledge?sector={sector}` endpoint

### Response Format Handling
The component handles multiple response formats from backend:
```javascript
let candidates = [];
if (Array.isArray(data?.pois)) candidates = data.pois;
else if (Array.isArray(data?.nodes)) candidates = data.nodes;
else if (Array.isArray(data?.darshan_details?.poi_list)) 
  candidates = data.darshan_details.poi_list;
else if (data && (Array.isArray(data.coordinates) || data.coordinates))
  candidates = [{ id: data.id, name: data.name, coords: data.coordinates }];
```

### Hub Snapping (lines 142-145)
Main temple POIs are automatically snapped to hub center:
```javascript
if (nameLower.includes(shortSector) || nameLower.includes('temple') || 
    nameLower.includes('swamy') || nameLower.includes('shrine')) {
  coords = ov.center;  // Use hubOverrides center
}
```

---

## 8. Potential Issues & Format Concerns

### ✅ CORRECT USAGE FOUND:
1. **Consistent coordinate format**: All places use `[lat, lng]` which is Leaflet standard
2. **Proper normalization**: MapPOILayer handles multiple input formats and normalizes to `[lat, lng]`
3. **Distance calculations**: All use Leaflet's `L.latLng()` correctly
4. **Marker positioning**: All markers use correct `[lat, lng]` format

### ⚠️ POTENTIAL ISSUES:

#### Issue 1: Fallback Center Position
**Location**: Multiple marker defaults (e.g., line 1203)
```jsx
position={node?.coords || [0, 0]}
```
**Problem**: If coords is undefined, marker defaults to `[0, 0]` (Null Island - 0°, 0°)
**Impact**: Would show marker off the west coast of Africa
**Fix**: Should validate coordinates before rendering, or use sector center as fallback

#### Issue 2: Hardcoded Mismatched Hub
**Location**: [src/components/GisMap.jsx](src/components/GisMap.jsx), line 1185
```javascript
{ id: 'center_vijayawada', name: 'Vijayawada Central Hub', 
  coords: [13.6288, 79.4192], type: 'pac' }
```
**Problem**: Central hub for ALL sectors incorrectly uses Tirupati coordinates `[13.6288, 79.4192]`
**Expected**: Should be Vijayawada's actual coordinates `[16.5154, 80.6065]`
**Sectors Affected**: All except Tirupati (lines 1176, 1191, 1227, 1265, 1300, 1337, 1360, 1383)

#### Issue 3: Coordinate Array Type Safety
**Location**: MapPOILayer.jsx normalization, line 27
```javascript
if (Array.isArray(raw) && raw.length >= 2 && typeof raw[0] === 'number')
  return [raw[0], raw[1]];
```
**Concern**: If array has non-numeric values mixed in, type check still passes for `[0]` but `[1]` might be string
**Recommendation**: Add second type check: `typeof raw[1] === 'number'`

#### Issue 4: No Bounds Validation
**Problem**: No validation that latitude is -90 to 90 and longitude is -180 to 180
**Impact**: Malformed coordinates won't show error, just render incorrectly
**Recommendation**: Add range validation in normalizeCoords()

#### Issue 5: Missing Validation in Search Response
**Location**: GisMap.jsx line 679
```javascript
if (coords && Array.isArray(coords) && coords.length === 2) {
  try { onTempleRespond && onTempleRespond(coords, name); }
```
**Concern**: Checks length === 2 but doesn't validate that values are numbers
**Risk**: Could accept `[string, string]` if not strictly validated

---

## 9. Sector-Specific Node Configurations

### Hardcoded Node Sets (Complete Reference)

#### Tirupati (Default - lines 947-968)
```javascript
{ id: 'temple', name: 'Srivari Temple', coords: [13.6833, 79.3474], type: 'temple' },
{ id: 'vqc', name: 'VQC Complex', coords: [13.6850, 79.3480], type: 'queue' },
{ id: 'alipiri', name: 'Alipiri Gate', coords: [13.6500, 79.4000], type: 'waypoint' },
// ... 16 more nodes
```

#### Vijayawada (lines 917-936)
```javascript
{ id: 'temple', name: 'Kanaka Durga Temple', coords: [16.5153, 80.6050], type: 'temple' },
// ... 9 more nodes, with central hub incorrectly set to Tirupati coords
```

#### Srisailam, Simhachalam, Annavaram, Sabarimala, Madurai, Varanasi, Puri, Kedarnath, Badrinath, Somnath
- Each has sector-specific nodes with proper coordinates
- Each has central hub incorrectly pointing to Tirupati (Issue #2)

#### Global View ('all' - lines 1120-1133)
```javascript
{ id: 'tirupati', name: 'Tirupati (Venkateswara)', coords: [13.6833, 79.3474], type: 'temple' },
{ id: 'vijayawada', name: 'Vijayawada (Durga)', coords: [16.5150, 80.6050], type: 'temple' },
// ... all 12 major temples with correct coordinates
```

---

## 10. Visibility Controls

**Location**: [src/components/GisMap.jsx](src/components/GisMap.jsx), lines 880-887

```javascript
const visibleNodes = nodes.filter(node => {
  if (node.type === 'pac' || node.type === 'locker') return showPACMarkers;
  if (['temple', 'queue', 'service', 'landmark', 'health', 'medical', 'toilet']
    .includes(node.type)) return showCrowdMarkers;
  return true;
});
```

**Rules:**
- PAC & Locker markers: Controlled by `showPACMarkers` prop
- Temple, Queue, Health, Toilet markers: Controlled by `showCrowdMarkers` prop
- All others: Always visible

---

## 11. Template Popup Content (lines 1322-1360)

When clicking a marker:
1. Shows node name and operational status
2. For temples: Displays historical timeline (if available)
3. For facilities: Shows stability index and AI recommendation
4. Includes "Navigate Here" button that starts navigation

---

## Summary & Recommendations

### Current State:
✅ Coordinate format is consistent and correct throughout (`[lat, lng]`)
✅ Multiple input formats are properly normalized
✅ Marker rendering uses correct Leaflet API

### Issues to Fix:
1. **CRITICAL**: Fix hardcoded hub coordinates - many sectors incorrectly use Tirupati coords
2. **HIGH**: Add bounds validation for latitude/longitude ranges
3. **MEDIUM**: Add strict type checking for numeric coordinates
4. **LOW**: Replace `[0, 0]` fallback with proper sector center fallback

### Testing Recommendations:
- Verify each sector's central hub displays at correct location
- Test with malformed coordinate data (strings, out-of-bounds values)
- Verify POI layer correctly normalizes coordinates from backend
- Test marker visibility toggles for each marker type
