# How to Test Phase 1 Migration

## Quick Start

### 1. Start the Development Server

```bash
npm run dev
```

This will start Next.js development server, typically on `http://localhost:3000`

### 2. Open in Browser

Open your browser and navigate to:
```
http://localhost:3000
```

### 3. What to Test

The test page (`src/app/page.tsx`) will show:

#### ✅ **1. Styles Test**
- **Price styling**: Should show in maroon color (#8a1538)
- **Button styles**: Should have custom border styling
- **Text utilities**: Test uppercase, lowercase, capitalize classes
- **CSS Variables**: Color swatches showing primary, secondary, success, danger colors

#### ✅ **2. Internationalization (i18n) Test**
- **Current Language**: Shows current language (en/fr/ar)
- **Translation**: Shows translated text from JSON files
- **Language Switch**: Click button to cycle through languages (EN → FR → AR → EN)
- **Verify**: Text should change when switching languages

#### ✅ **3. State Management (Zustand) Test**
- **Auth Store**: Shows authentication status (Not Logged In initially)
- **Cart Items**: Shows cart count (0 initially)
- **Wishlist Items**: Shows wishlist count (0 initially)
- **UI Loading**: Shows loading state
- **Toast Notification**: Click button to test toast - should show green notification message

#### ✅ **4. React Query Test**
- **Provider**: Confirms React Query is configured
- **Custom Hooks**: Confirms hooks are created
- **DevTools**: In development, React Query DevTools icon should appear in bottom right

#### ✅ **5. CSS Variables Test**
- **Color Swatches**: Four colored boxes showing:
  - Primary (Black)
  - Secondary (Blue)
  - Success (Green)
  - Danger (Red)

## Expected Results

### Visual Checks:
1. ✅ Page loads without errors
2. ✅ Styles are applied (custom fonts, colors, spacing)
3. ✅ All sections are visible
4. ✅ Buttons are clickable
5. ✅ Toast notification appears when clicked
6. ✅ Language switch works

### Console Checks (Browser DevTools F12):
1. ✅ No TypeScript errors
2. ✅ No React errors
3. ✅ No import errors
4. ✅ i18n loads successfully
5. ✅ Zustand stores initialize correctly

### Functional Checks:
1. ✅ Click "Switch Language" - text should change
2. ✅ Click "Test Toast Notification" - green message appears
3. ✅ Check browser console - should see no errors
4. ✅ Check React Query DevTools (bottom right) - should be available in dev mode

## Troubleshooting

### If styles don't load:
- Check if `src/styles/globals.scss` exists
- Check browser console for SCSS compilation errors
- Verify `next.config.ts` has `sassOptions` configured

### If i18n doesn't work:
- Check if translation files exist in `src/assets/i18n/`
- Check browser console for import errors
- Verify `ar.json` is not empty (should have `{}`)

### If stores don't work:
- Check browser console for Zustand errors
- Verify stores are imported correctly
- Check localStorage in DevTools (Application tab)

### If React Query DevTools doesn't show:
- Check if `@tanstack/react-query-devtools` is installed
- Verify `NODE_ENV` is set to development
- Check if it's disabled in providers

## Next Steps After Testing

Once Phase 1 is verified working:
- ✅ All styles loading correctly
- ✅ i18n working (can switch languages)
- ✅ State management working (stores accessible)
- ✅ React Query configured
- ✅ No console errors

**Proceed to Phase 2**: Core Components Migration
- Create header component
- Create footer component
- Create tabs navigation
- Create utility components

## Testing Checklist

- [ ] Page loads successfully
- [ ] Styles are visible and correct
- [ ] CSS variables display correctly
- [ ] Language switching works
- [ ] Toast notification appears
- [ ] No console errors
- [ ] React Query DevTools available
- [ ] All stores initialize correctly
- [ ] Page is responsive (test on mobile view)

