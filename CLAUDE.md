# CLAUDE.md - AI Assistant Guide for Dispatch01

> **Last Updated**: 2025-11-18
> **Purpose**: Guide AI assistants in understanding and modifying this codebase effectively
> **Target Audience**: AI assistants (Claude, GPT, etc.) working with this repository

---

## Table of Contents

1. [Project Overview](#project-overview)
2. [Architecture Quick Reference](#architecture-quick-reference)
3. [Critical Development Rules](#critical-development-rules)
4. [Common Tasks & Workflows](#common-tasks--workflows)
5. [Code Patterns & Conventions](#code-patterns--conventions)
6. [Testing & Verification](#testing--verification)
7. [Known Issues & Solutions](#known-issues--solutions)
8. [AI-Specific Guidelines](#ai-specific-guidelines)

---

## Project Overview

### What Is This?
A single-page, client-side **dispatch management system** for a Korean logistics company (성우). The system manages weekly truck dispatch schedules for two vehicle types: 방통차 (bang) and 집게차 (jip).

### Technology Stack
- **Frontend**: Vanilla JavaScript (ES6+), HTML5, CSS3
- **Styling**: Tailwind CSS 3.x (CDN)
- **Storage**: IndexedDB (browser-native)
- **External Libraries**: SheetJS (xlsx@0.18.5) for Excel export
- **Architecture**: Single-file SPA (all code in `index.html`)

### Repository Structure
```
Dispatch01/
├── index.html          # Complete application (HTML + CSS + JS)
├── CHECKPOINT.md       # Comprehensive developer documentation (Korean, 1700+ lines)
├── README.md          # Brief project description
└── CLAUDE.md          # This file - AI assistant guide
```

### Key Characteristics
- **Zero backend** - All data stored locally in IndexedDB
- **Mobile-first** - Responsive design with touch event handling
- **Cross-browser** - Safari, Chrome, Samsung Internet compatible
- **Korean language** - All UI and documentation in Korean
- **Single file** - Entire application in one HTML file (~50KB)

---

## Architecture Quick Reference

### Data Flow
```
User Input → IndexedDB → Render → Display
     ↓         ↓          ↓
  Validate   Store    Update UI
```

### Core State Variables
```javascript
let db = null;                    // IndexedDB connection
let currentWeekStart = '';        // Current week (YYYY-MM-DD format)
let currentRow = -1;              // Active cell row index
let currentCol = -1;              // Active cell column index
let writer = {name, pin};         // Authenticated user
let pivotSelection = {...};       // Modal form state
```

### IndexedDB Schema

**Database**: `dispatchDB` (version 2)

**Store: `weekly_reports`**
```javascript
{
  weekStart: "2025-11-16",  // Primary key (Sunday of week)
  rows: [                    // 8 rows (DEFAULT_ROWS)
    [                        // 7 columns (Sun-Sat)
      {
        company: string,     // Required
        loading: string,
        time: string,
        bang: string,        // Vehicle selection
        jip: string,         // Vehicle selection
        contact: string,
        notes: string,
        author: string,
        status: "SCHEDULED" | "CONFIRMED" | "COMPLETED"
      },
      // ... 6 more columns
    ],
    // ... 7 more rows
  ]
}
```

**Store: `access_logs`** (auto-increment ID, indexed by timestamp)
**Store: `error_logs`** (auto-increment ID, indexed by timestamp)

### Critical Functions

| Function | Purpose | When to Call |
|----------|---------|--------------|
| `syncState(weekStart, row, col)` | **CRITICAL**: Update state after data moves | After every save/move operation |
| `saveToIDB(data)` | Save to IndexedDB | After any data modification |
| `loadWeek(weekStart)` | Load and render week data | After save, navigation, or refresh |
| `applyAndSave()` | Save modal data with move logic | When user clicks "저장하기" |
| `parseDate(dateString)` | Safari-compatible date parsing | For all date operations |

---

## Critical Development Rules

### Rule #1: Always Call `syncState()` After Saves
**Why**: Prevents data loss when moving cells across dates/weeks.

```javascript
// ❌ WRONG - Will cause data loss
function applyAndSave() {
  data.rows[targetRow][newCol] = newCellData;
  saveToIDB(data);
  loadWeek(currentWeekStart);  // Missing syncState!
}

// ✅ CORRECT
function applyAndSave() {
  data.rows[targetRow][newCol] = newCellData;
  saveToIDB(data);
  syncState(currentWeekStart, targetRow, newCol);  // Update state!
  loadWeek(currentWeekStart);
}
```

**Reference**: See CHECKPOINT.md §5.1 Bug B1 for detailed explanation.

### Rule #2: Use `parseDate()` for All Date Parsing
**Why**: Safari doesn't support `new Date('YYYY-MM-DD')` format.

```javascript
// ❌ WRONG - Fails in Safari
const date = new Date('2025-11-16');

// ✅ CORRECT
const date = parseDate('2025-11-16');
```

### Rule #3: Never Modify IndexedDB Without Error Handlers
**Why**: Silent failures lead to data loss.

```javascript
// ✅ CORRECT Pattern
const req = store.get(weekStart);
req.onsuccess = (e) => { /* handle success */ };
req.onerror = (e) => {
  console.error('IDB Error:', e.target.error);
  logError('IDB', 'Failed to get data', e.target.error);
};
```

### Rule #4: Maintain 8-Row Structure
**Why**: UI and logic assume `DEFAULT_ROWS = 8`.

```javascript
// When creating new weeks
function createEmptyWeek(weekStart) {
  return {
    weekStart,
    rows: Array.from({length: DEFAULT_ROWS}, () =>
      Array.from({length: 7}, () => ({}))
    )
  };
}
```

### Rule #5: Preserve Touch Event Compatibility
**Why**: Mobile users rely on touch gestures.

```javascript
// Always use passive listeners for touch
element.addEventListener('touchstart', handler, { passive: true });
element.addEventListener('touchmove', handler, { passive: true });
```

---

## Common Tasks & Workflows

### Task 1: Add a New Field to Cell Data

**Steps**:
1. Update `pivotSelection` object initialization (line ~786-789)
2. Add input field to pivot modal HTML (around line 480-610)
3. Update `updatePivotPreview()` to include new field
4. Update `formatCellPreview()` to display new field
5. Test in both desktop and mobile

**Example**: Adding "destination" field
```javascript
// 1. Update pivotSelection
let pivotSelection = {
  company: '', loading: '', time: '', bang: '', jip: '',
  contact: '', notes: '', date: '', status: 'SCHEDULED',
  destination: ''  // Add here
};

// 2. Add to modal (in HTML, around line 540)
<div class="bg-teal-50 p-3 md:p-4 rounded-2xl border-2 border-teal-200">
  <label class="block font-black text-gray-800 mb-2">하차지</label>
  <input type="text" id="pivotDestination" placeholder="예: 서울"
         class="w-full p-2 md:p-3 border-2 border-teal-300 rounded-xl"
         oninput="updatePivotPreview()">
</div>

// 3. Update preview (in updatePivotPreview function)
pivotSelection.destination = document.getElementById('pivotDestination')?.value || '';
if (pivotSelection.destination) {
  preview += `<p><strong>하차지:</strong> ${pivotSelection.destination}</p>`;
}

// 4. Update formatCellPreview (around line 1200)
if (cell.destination) {
  html += `<p class="text-xs">📍 ${cell.destination}</p>`;
}
```

### Task 2: Add a New Status Type

**Steps**:
1. Update `STATUS_MAP` object (around line 797-801)
2. Add CSS class for status
3. Add option to `#pivotStatus` select
4. Test color rendering

**Example**: Adding "CANCELLED" status
```javascript
// 1. Add to STATUS_MAP
const STATUS_MAP = {
  SCHEDULED: { name: '예정', class: 'status-scheduled', color: 'bg-blue-100 text-blue-700' },
  CONFIRMED: { name: '확정', class: 'status-confirmed', color: 'bg-orange-100 text-orange-700' },
  COMPLETED: { name: '완료', class: 'status-completed', color: 'bg-green-100 text-green-700' },
  CANCELLED: { name: '취소', class: 'status-cancelled', color: 'bg-red-100 text-red-700' }
};

// 2. Add CSS (in <style> section around line 60-78)
.status-cancelled {
  background: linear-gradient(to right, #fee2e2, #fecaca);
  color: #991b1b;
  border-color: #ef4444;
}

// 3. Add HTML option (around line 503-507)
<select id="pivotStatus" ...>
  <option value="SCHEDULED">예정</option>
  <option value="CONFIRMED">확정</option>
  <option value="COMPLETED">완료</option>
  <option value="CANCELLED">취소</option>
</select>
```

### Task 3: Modify Vehicle Count Range

**Files to update**:
- Vehicle modal input (line 746-753)
- LocalStorage save/load (in `saveVehicleCount()` and initialization)

**Note**: Current limits are 1-20 for 방통차, 1-10 for 집게차.

### Task 4: Export Additional Columns

**Modify**: `exportToCSV()` and `exportToExcel()` functions (around line 1800-2000)

```javascript
// In exportToCSV
headers.push('하차지');  // Add new header
// In row loop
csvRows.push([
  // ... existing columns
  cell.destination || ''  // Add new column data
]);
```

---

## Code Patterns & Conventions

### Pattern 1: Modal Management

```javascript
// Opening pattern
function openSomeModal() {
  // 1. Populate modal fields
  document.getElementById('someInput').value = data;

  // 2. Show modal
  const modal = document.getElementById('someModal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

// Closing pattern
function closeSomeModal() {
  const modal = document.getElementById('someModal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
}

// ESC key handler (already implemented globally)
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    // Modals closed in priority order
    if (pivotModal.visible) closePivotModal();
    else if (focusView.visible) closeFocusView();
    // ... etc
  }
});
```

### Pattern 2: IndexedDB Operations

```javascript
// Read pattern
function getData(key) {
  return new Promise((resolve, reject) => {
    const store = getStore('readonly');
    if (!store) return reject('Store unavailable');

    const req = store.get(key);
    req.onsuccess = (e) => resolve(e.target.result || null);
    req.onerror = (e) => {
      logError('IDB Read', `Failed to get ${key}`, e.target.error);
      reject(e.target.error);
    };
  });
}

// Write pattern
function saveToIDB(data) {
  return new Promise((resolve, reject) => {
    const store = getStore('readwrite');
    if (!store) return reject('Store unavailable');

    const req = store.put(data);
    req.onsuccess = () => resolve(data);
    req.onerror = (e) => {
      logError('IDB Write', 'Failed to save data', e.target.error);
      reject(e.target.error);
    };
  });
}
```

### Pattern 3: Date Operations

```javascript
// Always use these helper functions
function formatDate(date) {
  // Date object → "YYYY-MM-DD"
}

function parseDate(dateString) {
  // "YYYY-MM-DD" → Date object (Safari-safe)
}

function getWeekStart(date) {
  // Get Sunday of week containing this date
}

// Example usage
const today = new Date();
const weekStart = getWeekStart(today);
const weekStartStr = formatDate(weekStart);
```

### Pattern 4: Toast Notifications

```javascript
function showToast(message, duration = 3000) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.remove('hidden');

  setTimeout(() => {
    toast.classList.add('hidden');
  }, duration);
}

// Usage
showToast('✅ 저장되었습니다');
showToast('⚠️ 업체명을 입력하세요', 5000);
```

### Pattern 5: Event Listeners for Cells

```javascript
// Combined PC + Mobile pattern
cellElement.addEventListener('mouseenter', () => {
  controls.style.opacity = '1';
});

cellElement.addEventListener('mouseleave', () => {
  controls.style.opacity = '0';
});

// Touch events (long-press)
let touchTimer = null;
cellElement.addEventListener('touchstart', (e) => {
  touchTimer = setTimeout(() => {
    controls.style.opacity = '1';
    navigator.vibrate?.(50);  // Optional vibration
  }, 500);
}, { passive: true });

cellElement.addEventListener('touchend', () => {
  clearTimeout(touchTimer);
}, { passive: true });
```

---

## Testing & Verification

### Pre-Commit Checklist

Before making any commit, verify:

- [ ] **Data Integrity**: Test data move scenarios (same day, different day, different week)
- [ ] **Cross-browser**: Test in Chrome + Safari (desktop + mobile)
- [ ] **Touch Events**: Verify long-press works on mobile
- [ ] **Console Clean**: No errors in browser console
- [ ] **IndexedDB**: Verify data persists after F5 refresh
- [ ] **State Sync**: `currentRow`/`currentCol` update after saves
- [ ] **Required Fields**: "업체명" validation works

### Critical Test Scenarios

**Scenario 1: Data Move Verification**
```
1. Click Monday cell → Enter "테스트회사" → Save
2. Refresh page (F5)
3. Click Monday cell → Change date to Tuesday → Save
4. Refresh page (F5)
5. ✅ VERIFY: Tuesday has "테스트회사", Monday is empty
6. Click Tuesday cell → Change to Wednesday → Save
7. Refresh page (F5)
8. ✅ VERIFY: Wednesday has "테스트회사", Tuesday is empty
```

**Scenario 2: Mobile Touch**
```
1. Open on mobile browser (iOS Safari recommended)
2. Navigate to "배차 입력" tab
3. Long-press (0.5s) on any cell with data
4. ✅ VERIFY: Feel vibration + see move buttons (↑↓)
5. Tap move button
6. ✅ VERIFY: Data moves correctly
```

**Scenario 3: Safari Date Parsing**
```
1. Open in Safari (macOS or iOS)
2. Navigate to different weeks using week picker
3. ✅ VERIFY: No "Invalid Date" errors in console
4. Use search function with date range
5. ✅ VERIFY: Search results appear correctly
```

### Debugging Commands

```javascript
// In browser console:

// 1. Check current state
console.log({ currentWeekStart, currentRow, currentCol });

// 2. Inspect IndexedDB manually
async function debugGetWeek(weekStart) {
  const tx = db.transaction('weekly_reports', 'readonly');
  const store = tx.objectStore('weekly_reports');
  return new Promise(resolve => {
    store.get(weekStart).onsuccess = (e) => {
      console.log('Week data:', e.target.result);
      resolve(e.target.result);
    };
  });
}
await debugGetWeek('2025-11-16');

// 3. Check event listeners (Chrome only)
const cell = document.getElementById('cell-0-0');
getEventListeners(cell);

// 4. Enable debug mode
window.DEBUG_MODE = true;  // Enables verbose logging in syncState()
```

---

## Known Issues & Solutions

### Issue 1: Data Disappears After Moving
**Symptom**: After changing date in pivot modal, data vanishes on refresh.
**Cause**: Missing `syncState()` call.
**Solution**: See Rule #1 above and CHECKPOINT.md §5.1.

### Issue 2: Safari "Invalid Date"
**Symptom**: Dates don't work in Safari.
**Cause**: Safari doesn't parse `YYYY-MM-DD` in `new Date()`.
**Solution**: Use `parseDate()` function everywhere.
**Reference**: CHECKPOINT.md §7.2.

### Issue 3: Mobile Buttons Not Showing
**Symptom**: Long-press doesn't reveal move buttons.
**Cause**: Missing passive event listeners or incorrect opacity.
**Solution**: Check `{ passive: true }` flag and CSS `pointer-events: auto`.

### Issue 4: IndexedDB Not Available
**Symptom**: Database errors on page load.
**Cause**: Browser in private/incognito mode or IndexedDB disabled.
**Solution**: Ask user to use normal mode or different browser.

### Issue 5: Excel Export Empty Rows
**Symptom**: Exported file has blank rows.
**Cause**: Insufficient filtering of empty cells.
**Solution**: Use `.trim()` and check `cell.company` existence.
**Reference**: CHECKPOINT.md §5.1 Bug B9.

---

## AI-Specific Guidelines

### When Modifying This Codebase

1. **Always read CHECKPOINT.md first** if dealing with:
   - Core data flow (§4.1-4.4)
   - Bug history (§5)
   - Function reference (§6.1)
   - Browser compatibility (§7)

2. **Preserve single-file architecture**:
   - Do NOT split into separate JS/CSS files unless explicitly requested
   - All code lives in `index.html`
   - CDN dependencies only (no npm/build step)

3. **Maintain Korean UI/UX**:
   - All user-facing text in Korean
   - Comments can be in English for AI clarity
   - Variable names can be English

4. **Test assumptions before coding**:
   - If uncertain about a pattern, search existing code first
   - Check `formatCellPreview()` for rendering patterns
   - Check `applyAndSave()` for data flow

5. **Prioritize data integrity**:
   - Data loss is the #1 concern
   - When in doubt, add more `syncState()` calls
   - Always add IndexedDB error handlers

6. **Mobile-first mindset**:
   - Test touch events conceptually
   - Maintain responsive CSS (Tailwind `md:` breakpoints)
   - Keep mobile drawer menu synchronized with desktop buttons

7. **Version control hygiene**:
   - Make atomic commits (one feature/fix per commit)
   - Write clear commit messages in English
   - Reference bug numbers if fixing known issues (e.g., "Fix B1: Data loss on move")

### Code Review Self-Checklist

Before presenting code to user:

- [ ] Does it follow existing patterns (modal, IDB, date operations)?
- [ ] Is `syncState()` called after state changes?
- [ ] Are all dates parsed with `parseDate()`?
- [ ] Do IndexedDB operations have error handlers?
- [ ] Are touch events passive?
- [ ] Is the code tested conceptually (walk through logic)?
- [ ] Does it maintain 8-row structure?
- [ ] Are Korean labels preserved?
- [ ] Is Tailwind CSS used for styling (not custom CSS unless needed)?
- [ ] Are console.log statements removed/commented?

### Recommended Approach for Large Changes

1. **Analyze**: Read relevant sections of CHECKPOINT.md
2. **Plan**: Outline changes in comments first
3. **Implement**: Follow existing patterns strictly
4. **Verify**: Walk through test scenarios mentally
5. **Document**: Update this file if adding new patterns
6. **Commit**: Clear message, atomic change

### When You're Unsure

**ASK** the user rather than guessing:
- "Should I add this as a required or optional field?"
- "Do you want this feature on mobile as well?"
- "Should this trigger a save immediately or on button click?"

**VERIFY** assumptions:
- "I'll add this using the same pattern as the 'contact' field. Is that correct?"
- "This will require updating both the input table and view table. Shall I proceed?"

---

## Quick Reference Card

### File Locations
- **Main App**: `index.html` (lines 1-3000+)
- **DB Init**: Around line 1000-1100
- **Pivot Modal**: Lines 480-610 (HTML), 1400-1600 (JS)
- **Render Functions**: Lines 1200-1400
- **Export Functions**: Lines 1800-2000

### Key Constants
```javascript
const DEFAULT_ROWS = 8;           // Table row count
const MAX_COMPANIES = 10;         // Favorite companies limit
const MAX_LOADINGS = 10;          // Favorite loading sites limit
const MAX_LOGS = 50;              // Log retention limit
const DAYS = ['일','월','화','수','목','금','토'];
```

### localStorage Keys
- `writerName`, `writerPin`: Authentication
- `companyList`, `loadingList`: Favorites (JSON arrays)
- `bangCount`, `jipCount`: Vehicle counts

### Critical Functions Call Order
```
loadWeek() → getStore() → renderInputTable() + renderViewTable()
openPivotModal() → (user edits) → applyAndSave() → syncState() → saveToIDB() → loadWeek()
```

---

## Additional Resources

- **Detailed Documentation**: See `CHECKPOINT.md` (Korean)
- **MDN IndexedDB**: https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API
- **Tailwind CSS**: https://tailwindcss.com/docs
- **SheetJS**: https://docs.sheetjs.com/

---

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2025-11-18 | Initial CLAUDE.md creation |

---

**End of CLAUDE.md** - Happy coding! 🚀
