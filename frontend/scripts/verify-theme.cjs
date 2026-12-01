const fs = require('fs'), path = require('path'), Module = require('module'), assert = require('node:assert/strict');
const root = process.env.DEDUCKLY_FRONTEND || path.resolve(__dirname, '..');
const resolve = name => require.resolve(name, { paths: [root] });
const ts = require(resolve('typescript')), React = require(resolve('react')), server = require(resolve('react-dom/server')), native = require(resolve('react-native-web'));
let dark = false, width = 390, keyboardBackground, fontScale = 1, inputProps;
const original = Module._load;
Module._load = function(id, parent, main) {
 if (id === '@react-native-async-storage/async-storage') return { getItem: async () => null, setItem: async () => {} };
  if (id === 'react-native') return { ...native, TextInput: props => { inputProps=props; return React.createElement(native.TextInput,props); }, KeyboardAvoidingView: props => { keyboardBackground = native.StyleSheet.flatten(props.style)?.backgroundColor; return React.createElement(native.View, props); }, useWindowDimensions: () => ({ width, height: 844, scale: 1, fontScale }) };
  if (id === '@/theme/theme' || (id === './theme' && parent.filename.includes('/theme/'))) return { useAppTheme: () => ({ dark }) };
  if (id === 'react-native-safe-area-context') return { SafeAreaView: native.View, useSafeAreaInsets: () => ({ top: 0, bottom: 0 }) };
  if (id === 'expo-router') return { router: { push() {} } };
  if (id === '@/components/ui/PremiumButton') return { __esModule: true, default: () => null };
  if (id === '@/theme/icons') return { Ionicons: () => null };
  if (id === '@/features/auth/services/account-boundary') return {getAccountGeneration:()=>1,subscribeAccountBoundary:()=>()=>{}};
  if (id === '@/features/vehicles/use-fuel-assumptions') return {useFuelAssumptions:()=>({owner:null,data:null,assumptions:null})};
  if (id === '@/features/vehicles/store') return {savePrice:async()=>{}};
  if (id === '@/features/settings/hooks/usePreferences') return { usePreferences: () => ({ preferences: {} }) };
  if (id === '@/features/subscriptions/hooks/use-premium') return { usePremium: () => ({ isPremium: true }) };
  if (id.startsWith('@/')) id = path.join(root, 'src', id.slice(2));
  return original.call(this, id, parent, main);
};
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (module, file) => module._compile(ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true } }).outputText, file);
const { appearanceColor: color } = require(root + '/src/theme/palette.ts');
const { themedStyle, View, Text, TextInput } = require(root + '/src/theme/components.tsx');
const { ReportBody } = require(root + '/src/features/reports/components/ReportBody.tsx');
const { PreferenceSection } = require(root + '/src/features/settings/components/PreferenceSection.tsx');
const { PreferenceInput } = require(root + '/src/features/settings/components/PreferenceInput.tsx');
const { PreferenceToggle } = require(root + '/src/features/settings/components/PreferenceToggle.tsx');
assert.equal(color('#FFFFFF', 'backgroundColor', true), '#102334');
assert.equal(color('#FFFFFF', 'color', true), '#FFFFFF');
assert.equal(color('#F0FDF4', 'backgroundColor', true), '#0B2A24');
assert.equal(color('#FFF5F5', 'backgroundColor', true), '#40252D');
assert.equal(color('#0072B5', 'backgroundColor', true), '#2D6AF4');
for (const surface of ['#F6F8FA', '#F6F8FB', '#F5F7FA', '#F7F9FC']) {
  assert.equal(color(surface, 'backgroundColor', true), '#081320');
  assert.equal(color(surface, 'backgroundColor', false), surface);
}
for (const surface of ['#FBFCFD', '#FAFBFC']) assert.equal(color(surface, 'backgroundColor', true), '#102334');
const style = [{ padding: 20, backgroundColor: '#FFFFFF' }, { opacity: .5 }];
assert.equal(themedStyle(style, false), style);
assert.deepEqual(themedStyle(style, true), { padding: 20, backgroundColor: '#102334', opacity: .5 });
const report = { total_income: 5400, total_expenses: 870, total_miles: 1260, mileage_deduction: 850, deductible_expense_total: 440, total_deductions: 1290, net_profit: 4110, taxable_income: 4110, estimated_tax_owed: 411, estimated_tax_savings: 129, tax_method: 'standard_mileage', expense_breakdown: { fuel: { amount: 430, count: 8 }, supplies: { amount: 440, count: 2 } } };
const OfferAnalyzerScreen = require(root + '/app/offer-analyzer/screens/OfferAnalyzerScreen.tsx').default;
const output = '/tmp/deduckly-theme-qa'; fs.mkdirSync(output, { recursive: true });
for (dark of [false, true]) for (width of [320, 390, 1024]) {
  const offerBody = server.renderToStaticMarkup(React.createElement(OfferAnalyzerScreen));
  assert.equal(keyboardBackground, dark ? '#081320' : '#FFFFFF', 'Offer Analyzer keyboard container must follow appearance');
  assert.ok(offerBody.includes('Offer Analyzer'));
  fs.writeFileSync(`${output}/offer-${dark ? 'dark' : 'light'}-${width}.html`, `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0}${native.StyleSheet.getSheet().textContent}</style><main style="max-width:${width}px;margin:auto">${offerBody}</main>`);
  const body = server.renderToStaticMarkup(React.createElement(View, { style: { padding: 20, maxWidth: 760, marginHorizontal: 'auto', backgroundColor: '#F8FAFC' } },
    React.createElement(Text, { style: { fontSize: 28, fontWeight: '700', marginBottom: 20 } }, 'Deduckly'),
    React.createElement(PreferenceSection, { title: 'Goals' }, React.createElement(PreferenceInput, { label: 'Monthly Income Goal', value: '5000' }), React.createElement(PreferenceToggle, { label: 'Income Goal Reminders', description: 'Daily reminders and a new-month goal.', value: true, onValueChange() {} })),
    React.createElement(ReportBody, { report })));
  assert.ok(body.includes('$5,400.00'));
  fs.writeFileSync(`${output}/${dark ? 'dark' : 'light'}-${width}.html`, `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;background:${dark ? '#101722' : '#F8FAFC'}}${native.StyleSheet.getSheet().textContent}</style><main style="max-width:${width}px;margin:auto">${body}</main>`);
}
console.log('Passed palette, brand/white-text preservation, light-style identity, animation/layout-property preservation, and phone/tablet report, form, and Offer Analyzer renders in both themes.');

// Dynamic Type must grow fields without changing the text scale or stored input.
for (fontScale of [1, 1.2, 1.3, 2, 3.12]) for (dark of [false,true]) {
 server.renderToStaticMarkup(React.createElement(TextInput, {
  value:'150.00', accessibilityLabel:'Daily income goal',
  style:{height:48,fontSize:18,padding:10},
 }));
 const style=native.StyleSheet.flatten(inputProps.style);
 assert.equal(inputProps.value,'150.00');
 assert.notEqual(inputProps.allowFontScaling,false);
 assert.equal(inputProps.maxFontSizeMultiplier,undefined);
 if(fontScale>1.2){assert.equal(style.height,undefined);assert(style.minHeight>=18*fontScale*1.4+19);}
 else assert.equal(style.height,48,'Default-size inputs retain original dimensions');
 server.renderToStaticMarkup(React.createElement(TextInput,{multiline:true,value:'Saved notes',style:{minHeight:160,fontSize:15}}));
 assert(native.StyleSheet.flatten(inputProps.style).minHeight>=160,'Multiline fields retain their minimum space');
}
console.log('PASS shared inputs retain values, multiline space, full text scaling and default dimensions, and grow at larger text sizes in both themes.');
