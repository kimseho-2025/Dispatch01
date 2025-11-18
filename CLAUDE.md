# CLAUDE.md - AI Assistant Guide for Dispatch Management System

> **Last Updated**: 2025-11-18
> **Repository**: Dispatch01
> **Version**: 1.1.0

## Table of Contents
1. [Project Overview](#project-overview)
2. [Architecture & Technology Stack](#architecture--technology-stack)
3. [File Structure](#file-structure)
4. [Development Workflow](#development-workflow)
5. [Key Code Patterns](#key-code-patterns)
6. [Critical Functions & State Management](#critical-functions--state-management)
7. [Common Tasks Guide](#common-tasks-guide)
8. [Testing & Debugging](#testing--debugging)
9. [Browser Compatibility](#browser-compatibility)
10. [Deployment Checklist](#deployment-checklist)

---

## Project Overview

### What This Is
**성우 배차 관리 시스템** (Seongwoo Dispatch Management System) - A web-based weekly dispatch scheduling application for logistics management.

### Key Characteristics
- **Single-file Application**: Everything in `index.html` (~50KB)
- **Client-side Only**: No backend, uses IndexedDB for persistence
- **Language**: Korean UI, Korean documentation
- **Users**: Logistics coordinators managing vehicle dispatch schedules

### Primary Use Cases
1. View weekly dispatch schedules (방통차/집게차)
2. Create/edit/move dispatch entries across days
3. Search historical dispatch data
4. Export to CSV/Excel for reporting
5. Track user access and errors

---

## Architecture & Technology Stack

### Core Technologies
```javascript
{
  "Frontend": "HTML5 + Tailwind CSS 3.x (CDN)",
  "JavaScript": "Vanilla ES6+ (no frameworks)",
  "Storage": "IndexedDB v2",
  "Export": "SheetJS (xlsx@0.18.5)",
  "Fonts": "Noto Sans KR (Google Fonts)"
}
```

### Data Flow
```
User Input → Validation → IndexedDB Transaction → State Sync → UI Re-render
```

### IndexedDB Schema

#### Store: `weekly_reports` (Primary Key: weekStart)
```javascript
{
  weekStart: "2025-11-16",  // YYYY-MM-DD format (Sunday)
  rows: [                    // 8 rows x 7 columns (Sun-Sat)
    [
      {
        company: "정도철강",     // Required
        loading: "남양주",       // Optional
        time: "오후 2시",        // Free text
        bang: "방1",            // 방통차 vehicle
        jip: "집1",             // 집게차 vehicle
        contact: "010-1234-5678",
        notes: "급배송",
        author: "홍길동",
        status: "SCHEDULED"     // SCHEDULED | CONFIRMED | COMPLETED
      },
      // ... 6 more days
    ],
    // ... 7 more rows
  ]
}
```

#### Store: `access_logs` (Auto-increment)
```javascript
{
  id: 1,
  timestamp: "2025-11-18T10:30:00.000Z",
  user: "홍길동",
  userType: "인증",
  deviceInfo: "Mozilla/5.0...",
  platform: "Win32",
  language: "ko-KR"
}
```

#### Store: `error_logs` (Auto-increment)
```javascript
{
  id: 1,
  timestamp: "2025-11-18T10:35:00.000Z",
  type: "Error",
  message: "IndexedDB transaction failed",
  details: "Additional context...",
  user: "홍길동"
}
```

---

## File Structure

```
Dispatch01/
├── .git/                   # Git repository
├── index.html              # ⭐ MAIN APPLICATION FILE (all code here)
├── CHECKPOINT.md           # Comprehensive Korean documentation
├── README.md               # Minimal project description
└── CLAUDE.md               # This file (AI assistant guide)
```

### Important: Single-File Architecture
**ALL application code** (HTML, CSS, JavaScript) is in `index.html`. There are no separate .js or .css files.

**Location Guide within index.html:**
- Lines 1-244: HTML structure and CSS styles
- Lines 245-764: HTML UI components and modals
- Lines 766+: JavaScript application logic

---

## Development Workflow

### Making Changes

#### Step 1: Read the File
```bash
# Always read index.html first to see current state
```

#### Step 2: Understand the Context
- Check `CHECKPOINT.md` for detailed documentation in Korean
- Locate the relevant function or section in index.html
- Understand dependencies and state management

#### Step 3: Make Targeted Edits
```bash
# Use Edit tool for surgical changes
# NEVER rewrite the entire file - it's too large
```

#### Step 4: Test Changes
- Verify IndexedDB operations work
- Test on mobile viewport
- Check cross-browser compatibility (especially Safari)

### Critical Rules

❌ **NEVER DO:**
- Rewrite the entire `index.html` file
- Skip reading the file before editing
- Modify global state variables without understanding syncState()
- Break the single-file architecture

✅ **ALWAYS DO:**
- Use `Edit` tool for targeted changes
- Preserve Korean language strings
- Test data persistence with F5 refresh
- Call `syncState()` after state mutations
- Update `CHECKPOINT.md` for major changes

---

## Key Code Patterns

### Pattern 1: State Synchronization (Critical!)
```javascript
// ⚠️ MOST IMPORTANT PATTERN - Prevents data loss

function syncState(weekStart, row, col) {
  currentWeekStart = weekStart;
  currentRow = row;
  currentCol = col;
  console.log(`[✓ State Synced] Week: ${weekStart}, Row: ${row}, Col: ${col}`);
}

// ✅ Call after EVERY state mutation
function applyAndSave() {
  // ... save logic ...
  syncState(newWeekStart, targetRow, targetCol); // ⭐ CRITICAL
  loadWeek(currentWeekStart);
}
```

**Why This Matters:**
Bug B1 (data loss on move) was caused by not updating `currentRow/currentCol` after operations. Always call `syncState()` after:
- Saving data (`applyAndSave()`)
- Moving cells (`moveCell()`)
- Opening modals (`openPivotModal()`)

### Pattern 2: Safari-Compatible Date Parsing
```javascript
// ❌ Fails in Safari
const date = new Date('2025-11-16');

// ✅ Safari-compatible
function parseDate(dateString) {
  const isoPattern = /^(\d{4})-(\d{2})-(\d{2})$/;
  const match = dateString.match(isoPattern);
  if (match) {
    return new Date(
      parseInt(match[1], 10),
      parseInt(match[2], 10) - 1,
      parseInt(match[3], 10)
    );
  }
  return new Date(dateString);
}
```

### Pattern 3: IndexedDB Operations
```javascript
// Always use getStore() helper
function getStore(mode = 'readwrite') {
  if (!db) return null;
  const tx = db.transaction(STORE_NAME, mode);
  return tx.objectStore(STORE_NAME);
}

// Promise-based save
function saveToIDB(data) {
  return new Promise((resolve, reject) => {
    const store = getStore('readwrite');
    if (!store) {
      reject('Store unavailable');
      return;
    }

    const req = store.put(data);
    req.onsuccess = () => resolve(data);
    req.onerror = (e) => {
      console.error('Save failed:', e.target.error);
      reject(e.target.error);
    };
  });
}
```

### Pattern 4: PC/Mobile Event Handling
```javascript
// Desktop: hover
cellElement.addEventListener('mouseenter', () => {
  controls.style.opacity = '1';
});

cellElement.addEventListener('mouseleave', () => {
  controls.style.opacity = '0';
});

// Mobile: long-press (0.5 seconds)
let touchTimer = null;
cellElement.addEventListener('touchstart', function(e) {
  touchTimer = setTimeout(() => {
    controls.style.opacity = '1';
    if (navigator.vibrate) navigator.vibrate(50);
  }, 500);
}, { passive: true });

cellElement.addEventListener('touchend', () => {
  clearTimeout(touchTimer);
}, { passive: true });
```

---

## Critical Functions & State Management

### Global State Variables
```javascript
let db = null;                  // IndexedDB instance
let currentWeekStart = '';      // Current week being viewed
let writer = { name: '', pin: '' }; // Authenticated user
let currentRow = -1;            // Active cell row (for editing)
let currentCol = -1;            // Active cell column (for editing)
let pivotSelection = { ... };   // Modal form data
let COMPANIES = [];             // Saved company names
let LOADINGS = [];              // Saved loading locations
```

### Core Function Map

| Function | Purpose | Critical? | Location |
|----------|---------|-----------|----------|
| `syncState(weekStart, row, col)` | Updates global state after mutations | ⭐⭐⭐ | ~line 803 |
| `applyAndSave()` | Saves pivot modal data to IndexedDB | ⭐⭐⭐ | Search for function |
| `loadWeek(weekStart)` | Loads week data and renders tables | ⭐⭐⭐ | Search for function |
| `saveToIDB(data)` | Persists data to IndexedDB | ⭐⭐⭐ | Search for function |
| `parseDate(dateString)` | Safari-compatible date parsing | ⭐⭐ | Search for function |
| `openPivotModal(row, col)` | Opens edit modal for cell | ⭐⭐ | Search for function |
| `moveCell(row, col, direction)` | Moves cell up/down in same column | ⭐⭐ | Search for function |
| `renderInputTable(data)` | Renders input page table | ⭐⭐ | Search for function |
| `renderViewTable(data)` | Renders view page table | ⭐⭐ | Search for function |

### Data Movement Logic

**Scenario 1: Same cell edit**
```javascript
if (currentRow === row && currentCol === newCol) {
  data.rows[currentRow][currentCol] = newCellData;
  syncState(currentWeekStart, currentRow, currentCol);
}
```

**Scenario 2: Move within same week**
```javascript
data.rows[currentRow][currentCol] = {}; // Clear old
let targetRow = findEmptyRow(data, newCol);
data.rows[targetRow][newCol] = newCellData;
syncState(currentWeekStart, targetRow, newCol); // ⭐
```

**Scenario 3: Move to different week**
```javascript
// Delete from old week
oldData.rows[currentRow][currentCol] = {};
saveToIDB(oldData);

// Save to new week
let targetRow = findEmptyRow(newData, newCol);
newData.rows[targetRow][newCol] = newCellData;
syncState(newWeekStart, targetRow, newCol); // ⭐

// Update UI
currentWeekStart = newWeekStart;
loadWeek(currentWeekStart);
```

---

## Common Tasks Guide

### Task 1: Add New Status Type

**Location**: Search for `STATUS_MAP` (~line 797)

```javascript
// 1. Add to STATUS_MAP
const STATUS_MAP = {
  SCHEDULED: { name: '예정', class: 'status-scheduled', color: 'bg-blue-100 text-blue-700' },
  CONFIRMED: { name: '확정', class: 'status-confirmed', color: 'bg-orange-100 text-orange-700' },
  COMPLETED: { name: '완료', class: 'status-completed', color: 'bg-green-100 text-green-700' },
  CANCELLED: { name: '취소', class: 'status-cancelled', color: 'bg-red-100 text-red-700' } // NEW
};

// 2. Add CSS (in <style> section)
.status-cancelled {
  background: linear-gradient(to right, #fee2e2, #fecaca);
  color: #991b1b;
  border-color: #ef4444;
}

// 3. Add to select element (search for <select id="pivotStatus">)
<option value="CANCELLED">취소</option>
```

### Task 2: Change Number of Rows

**Location**: Search for `DEFAULT_ROWS` (~line 772)

```javascript
// Change this constant
const DEFAULT_ROWS = 8; // Change to desired number (e.g., 10)

// Note: This only affects NEW weeks
// Existing weeks in IndexedDB keep their old row count
```

### Task 3: Add New Field to Cell Data

```javascript
// 1. Add to pivotSelection initialization (~line 786)
let pivotSelection = {
  company: '', loading: '', time: '', bang: '', jip: '',
  contact: '', notes: '', date: '', status: 'SCHEDULED',
  destination: '' // NEW FIELD
};

// 2. Add input in pivot modal HTML (search for id="pivotModal")
<div class="bg-teal-50 p-3 rounded-2xl border-2 border-teal-200">
  <label class="block font-black text-gray-800 mb-2">도착지</label>
  <input type="text" id="pivotDestination" placeholder="예: 서울"
         class="w-full p-3 border-2 border-teal-300 rounded-xl"
         oninput="updatePivotPreview()">
</div>

// 3. Update applyAndSave() to capture the field
const newCellData = {
  company: pivotSelection.company.trim(),
  loading: pivotSelection.loading.trim(),
  time: pivotSelection.time.trim(),
  bang: pivotSelection.bang,
  jip: pivotSelection.jip,
  contact: document.getElementById('pivotContact').value.trim(),
  notes: document.getElementById('pivotNotes').value.trim(),
  destination: document.getElementById('pivotDestination').value.trim(), // NEW
  author: writer.name,
  status: pivotSelection.status || 'SCHEDULED'
};

// 4. Update formatCellPreview() to display the field
function formatCellPreview(cell) {
  // ... existing code ...
  if (cell.destination) {
    html += `<div class="text-xs text-gray-600">📍 ${cell.destination}</div>`;
  }
  return html;
}
```

### Task 4: Fix a Bug

**Process:**
1. Check CHECKPOINT.md section 5 for known bugs (B1-B12)
2. Locate the function mentioned in the bug report
3. Read the "수정 전후 비교" (before/after comparison)
4. Apply the fix using Edit tool
5. Test thoroughly with F5 refresh
6. Update CHECKPOINT.md if it's a new bug

### Task 5: Add Export Format

```javascript
// Example: Add JSON export
function exportToJSON() {
  const startDate = document.getElementById('exportStartDate').value;
  const endDate = document.getElementById('exportEndDate').value;

  if (!startDate || !endDate) {
    alert('날짜를 선택해주세요.');
    return;
  }

  const store = getStore('readonly');
  if (!store) return;

  const allData = [];
  const req = store.openCursor();

  req.onsuccess = (e) => {
    const cursor = e.target.result;
    if (cursor) {
      const data = cursor.value;
      if (data.weekStart >= startDate && data.weekStart <= endDate) {
        allData.push(data);
      }
      cursor.continue();
    } else {
      // Create JSON blob
      const jsonStr = JSON.stringify(allData, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);

      const a = document.createElement('a');
      a.href = url;
      a.download = `배차데이터_${startDate}_${endDate}.json`;
      a.click();

      URL.revokeObjectURL(url);
      showToast('✅ JSON 파일로 내보내기 완료');
    }
  };
}
```

---

## Testing & Debugging

### Manual Test Scenarios

#### Test 1: Data Persistence (Critical!)
```
1. Open browser (Chrome)
2. Click cell in 배차 입력
3. Enter company name "테스트회사"
4. Save
5. Press F5 to refresh page
6. ✅ Verify "테스트회사" still appears in same cell
```

#### Test 2: Data Movement
```
1. Monday cell: Enter "이동테스트"
2. Save and close modal
3. Click Monday cell again
4. Change date to Tuesday
5. Save
6. ✅ Verify: Monday is empty, Tuesday has "이동테스트"
7. Press F5
8. ✅ Verify: Data still in Tuesday after refresh
```

#### Test 3: Mobile Long-Press
```
1. Open Chrome DevTools (F12)
2. Toggle device toolbar (mobile view)
3. Select iPhone or Android device
4. Navigate to 배차 입력 tab
5. Long-press (hold) on any cell with data for 0.5 seconds
6. ✅ Verify: Move buttons (↑↓) appear
7. ✅ Verify: Vibration occurs (if supported)
8. Wait 3 seconds
9. ✅ Verify: Buttons auto-hide
```

#### Test 4: Safari Compatibility
```
1. Open Safari (macOS or iOS)
2. Test date input in pivot modal
3. Test search with date range
4. ✅ Verify: No "Invalid Date" errors in console
5. ✅ Verify: Search results appear correctly
```

### Debug Mode

```javascript
// Add to browser console
window.DEBUG_MODE = true;

// Now syncState() and other functions will log detailed info
```

### Common Issues & Solutions

| Issue | Symptom | Solution |
|-------|---------|----------|
| Data not saving | Changes disappear on F5 | Check IndexedDB in DevTools > Application |
| Modal won't open | Click cell, nothing happens | Check console for errors, verify `db !== null` |
| Move buttons invisible | Can't see ↑↓ buttons | Check CSS `.cell-move-controls { opacity: 0 }` |
| Safari date error | "Invalid Date" in console | Ensure using `parseDate()` function |
| iOS keyboard overlap | Save button hidden | Check visualViewport event listener |

### Browser DevTools Checks

**Chrome DevTools:**
```
Application > IndexedDB > dispatchDB
  → weekly_reports (check for data)
  → access_logs (check login records)
  → error_logs (check for errors)

Console > Check for:
  ✅ "[✓ State Synced]" messages
  ✅ No red error messages
  ❌ "IndexedDB transaction failed"
```

---

## Browser Compatibility

### Tested Browsers
- ✅ Chrome 90+ (Desktop/Mobile)
- ✅ Safari 14+ (macOS/iOS)
- ✅ Samsung Internet 14+
- ✅ Edge 90+ (Chromium)
- ⚠️ Firefox 88+ (should work, not fully tested)

### Safari-Specific Fixes

**Issue**: Date parsing fails
```javascript
// Use parseDate() function instead of new Date()
const date = parseDate('2025-11-16'); // ✅ Works in Safari
```

**Issue**: iOS keyboard covers modal
```javascript
// Already implemented: visualViewport API
// Auto-scrolls modal when keyboard appears
// See lines with 'visualViewport' in index.html
```

### Mobile-Specific Code

**Touch Events** (use `{ passive: true }`):
```javascript
element.addEventListener('touchstart', handler, { passive: true });
element.addEventListener('touchmove', handler, { passive: true });
element.addEventListener('touchend', handler, { passive: true });
```

**Prevent Zoom on Input Focus**:
```html
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
```

---

## Deployment Checklist

### Pre-Deployment

- [ ] All tests pass (manual test scenarios)
- [ ] No console errors in Chrome/Safari
- [ ] IndexedDB operations work correctly
- [ ] Mobile responsive (test on real device if possible)
- [ ] Korean text displays correctly
- [ ] CSV/Excel export works
- [ ] Search functionality works
- [ ] Authentication works

### File Preparation

```bash
# 1. Verify file exists
ls -lh index.html

# 2. Check file size (should be ~50KB)
du -h index.html

# 3. Verify encoding (should be UTF-8)
file index.html

# 4. Test locally
# Open in browser: file:///path/to/index.html
# OR use local server:
python3 -m http.server 8000
# Then visit: http://localhost:8000
```

### Deployment Notes

- **Single File**: Only need to deploy `index.html`
- **HTTPS**: Recommended (though IndexedDB works on localhost HTTP)
- **CDN Dependencies**: Ensure internet access for:
  - Tailwind CSS (cdn.tailwindcss.com)
  - SheetJS (unpkg.com)
  - Google Fonts (fonts.googleapis.com)

### Post-Deployment

- [ ] Test on production URL
- [ ] Verify IndexedDB works (not in incognito/private mode)
- [ ] Test on mobile device (iOS and Android)
- [ ] Check accessibility (keyboard navigation)
- [ ] Monitor error logs via "버그 리포트" feature

---

## Development Principles

### Core Principles

1. **Data Integrity First**: Never lose user data
   - Always call `syncState()` after state changes
   - Test with F5 refresh frequently
   - Handle IndexedDB errors gracefully

2. **Mobile-First**: Many users on smartphones
   - Long-press gestures for mobile
   - Responsive design (Tailwind classes)
   - Touch event optimization

3. **Korean Language**: All UI in Korean
   - Preserve Korean strings exactly
   - Use Korean comments in code
   - Korean error messages

4. **Single File Simplicity**: No build process
   - Everything in index.html
   - CDN for external libraries
   - No npm, webpack, or bundlers

5. **Progressive Enhancement**: Works without fancy features
   - Core functionality works everywhere
   - Enhanced features for modern browsers
   - Graceful degradation

### Code Style

```javascript
// ✅ Good: Clear Korean variable names
const 업체명 = cell.company;
const 배차상태 = cell.status;

// ✅ Good: Descriptive English names
const weekStartDate = getWeekStart(today);
const targetRow = findEmptyRow(data, col);

// ❌ Bad: Unclear abbreviations
const ws = getWeekStart(today);
const tr = findEmptyRow(data, col);

// ✅ Good: Console logs for debugging
console.log('[✓ State Synced] Week:', weekStart);

// ✅ Good: Error handling
req.onerror = (e) => {
  console.error('Save failed:', e.target.error);
  logError('Error', 'Save failed', e.target.error);
  alert('저장에 실패했습니다.');
};
```

---

## Quick Reference

### Find Functions
```javascript
// Search for these patterns in index.html:
"function functionName"
"const functionName ="
"let functionName ="
```

### Global State
```javascript
// Check current state in console:
console.log('Week:', currentWeekStart);
console.log('Row:', currentRow, 'Col:', currentCol);
console.log('Writer:', writer);
console.log('DB:', db);
```

### IndexedDB Inspection
```javascript
// Chrome Console:
const tx = db.transaction('weekly_reports', 'readonly');
const store = tx.objectStore('weekly_reports');
const req = store.getAll();
req.onsuccess = (e) => console.log('All data:', e.target.result);
```

### Common Searches
- Find function: `Ctrl+F` → `function functionName`
- Find ID: `Ctrl+F` → `id="elementId"`
- Find class: `Ctrl+F` → `class="className"`
- Find Korean text: `Ctrl+F` → `업체명` or `배차`

---

## Resources

### Documentation Files
- `CHECKPOINT.md` - Comprehensive Korean documentation (56KB)
- `README.md` - Minimal project description
- `CLAUDE.md` - This file (AI assistant guide)

### External Links
- [MDN IndexedDB API](https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)
- [SheetJS Docs](https://docs.sheetjs.com/)

### Support
- Bug reports: Use in-app "버그 리포트" feature (requires authentication)
- Feature requests: Update CHECKPOINT.md and commit to git

---

## Change Log

### 2025-11-18 - v1.1.0
- Fixed 12 critical bugs (B1-B12)
- Added `syncState()` function to prevent data loss
- Improved Safari compatibility
- Enhanced mobile touch events
- Added iOS keyboard overlap prevention

### 2025-11-18 - v1.0.0
- Initial release
- Core dispatch management features
- IndexedDB persistence
- CSV/Excel export
- Access logging

---

## For AI Assistants: Key Takeaways

### When asked to make changes:

1. **ALWAYS read index.html first** - understand current state
2. **Use Edit tool** - never rewrite entire file
3. **Check CHECKPOINT.md** - for detailed Korean documentation
4. **Test with F5** - verify data persists after refresh
5. **Call syncState()** - after any state mutation
6. **Preserve Korean** - maintain all Korean language strings
7. **Mobile-first** - test mobile viewport and touch events
8. **Safari compat** - use `parseDate()` for dates
9. **IndexedDB** - always handle errors, check db !== null
10. **Document changes** - update CHECKPOINT.md for major features

### Red Flags (Stop and Ask):

- ❌ User wants to split into multiple files (breaks architecture)
- ❌ Wants to add npm/build process (not designed for that)
- ❌ Requests backend features (this is client-side only)
- ❌ Wants real-time collaboration (IndexedDB is local-only)
- ❌ File corruption risk (data already in IndexedDB)

### Safe Changes:

- ✅ Add new fields to cell data
- ✅ Add new status types
- ✅ Enhance UI/styling
- ✅ Fix bugs from CHECKPOINT.md
- ✅ Add export formats
- ✅ Improve mobile UX
- ✅ Add validation logic
- ✅ Enhance search filters

---

**End of CLAUDE.md**

*This file is maintained for AI assistants working on the Dispatch01 codebase. Keep it updated when making significant architectural changes.*
