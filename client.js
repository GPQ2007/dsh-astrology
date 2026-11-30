window.__ModuleLoader__.load({
  id: 'dsh-astrology',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useState, useMemo, useCallback, useEffect, useRef } = React;
    const NS = 'dsh-astrology';

/* ------------------------------------------------------------------ *
 * Design tokens: only host --dsw-alias-* tokens, so both themes work.
 * ------------------------------------------------------------------ */
const TOK = {
  text: 'var(--dsw-alias-label-primary)',
  sub: 'var(--dsw-alias-label-secondary)',
  dim: 'var(--dsw-alias-label-tertiary)',
  line: 'var(--dsw-alias-border-l2)',
  lineSoft: 'var(--dsw-alias-border-l1, var(--dsw-alias-border-l2, rgba(127,127,127,0.18)))',
  card: 'var(--dsw-alias-card-fill)',
  layer: 'var(--dsw-alias-bg-layer-2)',
  layer3: 'var(--dsw-alias-bg-layer-3)',
  accent: 'var(--dsw-alias-brand-primary)',
  ok: 'var(--dsw-alias-state-success-primary)',
  bad: 'var(--dsw-alias-state-error-primary)',
  warn: 'var(--dsw-alias-state-warn-primary)',
  mono: 'var(--dsw-font-mono, var(--ds-font-family-code, ui-monospace, Consolas, monospace))',
  radius: 'var(--dsw-radius-md)',
  radiusSm: 'var(--dsw-radius-sm)',
};

const S = {
  root: {
    display: 'flex', flexDirection: 'column', height: '100%', minHeight: 0,
    color: TOK.text, fontSize: 13, lineHeight: 1.55, background: TOK.layer,
  },
  tabs: {
    display: 'flex', flexWrap: 'wrap', gap: 4, padding: '8px 10px',
    borderBottom: `1px solid ${TOK.lineSoft}`, flex: '0 0 auto',
  },
  body: { flex: '1 1 auto', minHeight: 0, overflowY: 'auto', padding: '10px 12px 28px' },
  card: {
    background: TOK.card, border: `1px solid ${TOK.line}`,
    borderRadius: TOK.radius, padding: '10px 12px', marginBottom: 10,
  },
  h: { fontSize: 13, fontWeight: 600, margin: '0 0 4px' },
  hint: { color: TOK.sub, fontSize: 12, margin: '0 0 8px' },
  row: { display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'flex-end' },
  field: { display: 'flex', flexDirection: 'column', gap: 3, minWidth: 76 },
  label: { color: TOK.sub, fontSize: 11 },
  input: {
    fontFamily: 'inherit', fontSize: 12.5, color: TOK.text,
    background: TOK.layer3, border: `1px solid ${TOK.line}`,
    borderRadius: TOK.radiusSm, padding: '5px 8px', outline: 'none', minWidth: 0,
  },
  mono: { fontFamily: TOK.mono, fontSize: 12.5 },
  scrollX: { overflowX: 'auto' },
};

/** Tab chip. */
function TabBtn({ active, children, onClick }) {
  return h('button', {
    type: 'button', onClick, 'aria-pressed': active,
    style: {
      display: 'inline-flex', alignItems: 'center', gap: 5,
      padding: '5px 10px', fontSize: 12.5, cursor: 'pointer',
      color: active ? TOK.text : TOK.sub,
      background: active ? TOK.card : 'transparent',
      border: `1px solid ${active ? TOK.line : 'transparent'}`,
      borderRadius: 999, fontWeight: active ? 600 : 400, fontFamily: 'inherit',
    },
  }, children);
}

/** Small action button. */
function Btn({ children, onClick, tone, size }) {
  const bg = tone === 'primary' ? TOK.accent : 'transparent';
  const fg = tone === 'primary' ? 'var(--dsw-alias-label-on-primary, #fff)' : TOK.text;
  return h('button', {
    type: 'button', onClick,
    style: {
      display: 'inline-flex', alignItems: 'center', gap: 4,
      padding: size === 'xs' ? '3px 8px' : '5px 11px',
      fontSize: size === 'xs' ? 11.5 : 12.5, fontFamily: 'inherit', cursor: 'pointer',
      color: fg, background: bg,
      border: `1px solid ${tone === 'primary' ? 'transparent' : TOK.line}`,
      borderRadius: TOK.radiusSm, whiteSpace: 'nowrap',
    },
  }, children);
}

/** Labelled text/number input. */
function Field({ label, value, onChange, type, step, width, placeholder }) {
  return h('label', { style: { ...S.field, width } },
    h('span', { style: S.label }, label),
    h('input', {
      type: type ?? 'number', value, step, placeholder,
      onChange: (e) => onChange(e.target.value),
      style: S.input,
    }));
}

/** Labelled select. */
function Pick({ label, value, onChange, options, width }) {
  return h('label', { style: { ...S.field, width } },
    h('span', { style: S.label }, label),
    h('select', {
      value, onChange: (e) => onChange(e.target.value), style: S.input,
    }, options.map((o) => h('option', { key: o.value, value: o.value }, o.label))));
}

/** A subtle inline note. */
function Note({ children, tone }) {
  const color = tone === 'bad' ? TOK.bad : tone === 'warn' ? TOK.warn : TOK.sub;
  return h('div', { style: { color, fontSize: 11.5, marginTop: 6 } }, children);
}


/* astronomy-engine 2.1.19 路 MIT 路 Don Cross 路 https://github.com/cosinekitty/astronomy */
const A = (() => {
const exports = {};
/*
 MIT


    Astronomy library for JavaScript (browser and Node.js).
    https://github.com/cosinekitty/astronomy

    MIT License

    Copyright (c) 2019-2023 Don Cross <cosinekitty@gmail.com>

    Permission is hereby granted, free of charge, to any person obtaining a copy
    of this software and associated documentation files (the "Software"), to deal
    in the Software without restriction, including without limitation the rights
    to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
    copies of the Software, and to permit persons to whom the Software is
    furnished to do so, subject to the following conditions:

    The above copyright notice and this permission notice shall be included in all
    copies or substantial portions of the Software.

    THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
    IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
    FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
    AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
    LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
    OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
    SOFTWARE.
*/
var $jscomp=$jscomp||{};$jscomp.scope={};$jscomp.createTemplateTagFirstArg=function(a){return a.raw=a};$jscomp.createTemplateTagFirstArgWithRaw=function(a,b){a.raw=b;return a};$jscomp.arrayIteratorImpl=function(a){var b=0;return function(){return b<a.length?{done:!1,value:a[b++]}:{done:!0}}};$jscomp.arrayIterator=function(a){return{next:$jscomp.arrayIteratorImpl(a)}};$jscomp.makeIterator=function(a){var b="undefined"!=typeof Symbol&&Symbol.iterator&&a[Symbol.iterator];return b?b.call(a):$jscomp.arrayIterator(a)};
$jscomp.getGlobal=function(a){a=["object"==typeof globalThis&&globalThis,a,"object"==typeof window&&window,"object"==typeof self&&self,"object"==typeof global&&global];for(var b=0;b<a.length;++b){var c=a[b];if(c&&c.Math==Math)return c}throw Error("Cannot find global object");};$jscomp.global=$jscomp.getGlobal(this);$jscomp.ASSUME_ES5=!1;$jscomp.ASSUME_NO_NATIVE_MAP=!1;$jscomp.ASSUME_NO_NATIVE_SET=!1;$jscomp.SIMPLE_FROUND_POLYFILL=!1;$jscomp.ISOLATE_POLYFILLS=!1;$jscomp.FORCE_POLYFILL_PROMISE=!1;
$jscomp.FORCE_POLYFILL_PROMISE_WHEN_NO_UNHANDLED_REJECTION=!1;$jscomp.defineProperty=$jscomp.ASSUME_ES5||"function"==typeof Object.defineProperties?Object.defineProperty:function(a,b,c){if(a==Array.prototype||a==Object.prototype)return a;a[b]=c.value;return a};$jscomp.IS_SYMBOL_NATIVE="function"===typeof Symbol&&"symbol"===typeof Symbol("x");$jscomp.TRUST_ES6_POLYFILLS=!$jscomp.ISOLATE_POLYFILLS||$jscomp.IS_SYMBOL_NATIVE;$jscomp.polyfills={};$jscomp.propertyToPolyfillSymbol={};
$jscomp.POLYFILL_PREFIX="$jscp$";var $jscomp$lookupPolyfilledValue=function(a,b){var c=$jscomp.propertyToPolyfillSymbol[b];if(null==c)return a[b];c=a[c];return void 0!==c?c:a[b]};$jscomp.polyfill=function(a,b,c,d){b&&($jscomp.ISOLATE_POLYFILLS?$jscomp.polyfillIsolated(a,b,c,d):$jscomp.polyfillUnisolated(a,b,c,d))};
$jscomp.polyfillUnisolated=function(a,b,c,d){c=$jscomp.global;a=a.split(".");for(d=0;d<a.length-1;d++){var e=a[d];if(!(e in c))return;c=c[e]}a=a[a.length-1];d=c[a];b=b(d);b!=d&&null!=b&&$jscomp.defineProperty(c,a,{configurable:!0,writable:!0,value:b})};
$jscomp.polyfillIsolated=function(a,b,c,d){var e=a.split(".");a=1===e.length;d=e[0];d=!a&&d in $jscomp.polyfills?$jscomp.polyfills:$jscomp.global;for(var f=0;f<e.length-1;f++){var g=e[f];if(!(g in d))return;d=d[g]}e=e[e.length-1];c=$jscomp.IS_SYMBOL_NATIVE&&"es6"===c?d[e]:null;b=b(c);null!=b&&(a?$jscomp.defineProperty($jscomp.polyfills,e,{configurable:!0,writable:!0,value:b}):b!==c&&(void 0===$jscomp.propertyToPolyfillSymbol[e]&&($jscomp.propertyToPolyfillSymbol[e]=$jscomp.IS_SYMBOL_NATIVE?$jscomp.global.Symbol(e):
$jscomp.POLYFILL_PREFIX+e),$jscomp.defineProperty(d,$jscomp.propertyToPolyfillSymbol[e],{configurable:!0,writable:!0,value:b})))};$jscomp.polyfill("Math.log10",function(a){return a?a:function(b){return Math.log(b)/Math.LN10}},"es6","es3");$jscomp.polyfill("Number.isFinite",function(a){return a?a:function(b){return"number"!==typeof b?!1:!isNaN(b)&&Infinity!==b&&-Infinity!==b}},"es6","es3");
$jscomp.polyfill("Math.hypot",function(a){return a?a:function(b){if(2>arguments.length)return arguments.length?Math.abs(arguments[0]):0;var c,d,e;for(c=e=0;c<arguments.length;c++)e=Math.max(e,Math.abs(arguments[c]));if(1E100<e||1E-100>e){if(!e)return e;for(c=d=0;c<arguments.length;c++){var f=Number(arguments[c])/e;d+=f*f}return Math.sqrt(d)*e}for(c=d=0;c<arguments.length;c++)f=Number(arguments[c]),d+=f*f;return Math.sqrt(d)}},"es6","es3");
$jscomp.polyfill("Number.MAX_SAFE_INTEGER",function(){return 9007199254740991},"es6","es3");$jscomp.polyfill("Number.isInteger",function(a){return a?a:function(b){return Number.isFinite(b)?b===Math.floor(b):!1}},"es6","es3");$jscomp.polyfill("Number.isSafeInteger",function(a){return a?a:function(b){return Number.isInteger(b)&&Math.abs(b)<=Number.MAX_SAFE_INTEGER}},"es6","es3");
$jscomp.polyfill("Math.cbrt",function(a){return a?a:function(b){if(0===b)return b;b=Number(b);var c=Math.pow(Math.abs(b),1/3);return 0>b?-c:c}},"es6","es3");Object.defineProperty(exports,"__esModule",{value:!0});
exports.GeoEmbState=exports.GeoMoonState=exports.EclipticGeoMoon=exports.GeoMoon=exports.Ecliptic=exports.ObserverGravity=exports.VectorObserver=exports.ObserverState=exports.ObserverVector=exports.Equator=exports.SunPosition=exports.Observer=exports.Horizon=exports.EclipticCoordinates=exports.HorizontalCoordinates=exports.MakeRotation=exports.RotationMatrix=exports.EquatorialCoordinates=exports.Spherical=exports.StateVector=exports.Vector=exports.SiderealTime=exports.Libration=exports.LibrationInfo=
exports.CalcMoonCount=exports.e_tilt=exports.MakeTime=exports.AstroTime=exports.SetDeltaTFunction=exports.DeltaT_JplHorizons=exports.DeltaT_EspenakMeeus=exports.PlanetOrbitalPeriod=exports.DefineStar=exports.Body=exports.AngleBetween=exports.MassProduct=exports.CALLISTO_RADIUS_KM=exports.GANYMEDE_RADIUS_KM=exports.EUROPA_RADIUS_KM=exports.IO_RADIUS_KM=exports.JUPITER_MEAN_RADIUS_KM=exports.JUPITER_POLAR_RADIUS_KM=exports.JUPITER_EQUATORIAL_RADIUS_KM=exports.RAD2HOUR=exports.RAD2DEG=exports.HOUR2RAD=
exports.DEG2RAD=exports.AU_PER_LY=exports.KM_PER_AU=exports.C_AUDAY=void 0;
exports.VectorFromHorizon=exports.HorizonFromVector=exports.SphereFromVector=exports.EquatorFromVector=exports.VectorFromSphere=exports.Pivot=exports.IdentityMatrix=exports.CombineRotation=exports.InverseRotation=exports.NextPlanetApsis=exports.SearchPlanetApsis=exports.NextLunarApsis=exports.SearchLunarApsis=exports.Apsis=exports.ApsisKind=exports.SearchPeakMagnitude=exports.SearchMaxElongation=exports.Elongation=exports.ElongationEvent=exports.Seasons=exports.SeasonInfo=exports.HourAngle=exports.SearchHourAngle=
exports.HourAngleEvent=exports.SearchAltitude=exports.SearchRiseSet=exports.Atmosphere=exports.AtmosphereInfo=exports.NextMoonQuarter=exports.SearchMoonQuarter=exports.MoonQuarter=exports.SearchMoonPhase=exports.MoonPhase=exports.SearchRelativeLongitude=exports.Illumination=exports.IlluminationInfo=exports.EclipticLongitude=exports.AngleFromSun=exports.PairLongitude=exports.SearchSunLongitude=exports.Search=exports.HelioState=exports.BaryState=exports.GeoVector=exports.BackdatePosition=exports.CorrectLightTravel=
exports.HelioDistance=exports.HelioVector=exports.JupiterMoons=exports.JupiterMoonsInfo=void 0;
exports.GravitySimulator=exports.LagrangePointFast=exports.LagrangePoint=exports.RotationAxis=exports.AxisInfo=exports.NextMoonNode=exports.SearchMoonNode=exports.NodeEventInfo=exports.NodeEventKind=exports.NextTransit=exports.SearchTransit=exports.TransitInfo=exports.NextLocalSolarEclipse=exports.SearchLocalSolarEclipse=exports.LocalSolarEclipseInfo=exports.EclipseEvent=exports.NextGlobalSolarEclipse=exports.SearchGlobalSolarEclipse=exports.NextLunarEclipse=exports.GlobalSolarEclipseInfo=exports.SearchLunarEclipse=
exports.LunarEclipseInfo=exports.EclipseKind=exports.Constellation=exports.ConstellationInfo=exports.Rotation_EQD_ECT=exports.Rotation_ECT_EQD=exports.Rotation_GAL_EQJ=exports.Rotation_EQJ_GAL=exports.Rotation_HOR_ECL=exports.Rotation_ECL_HOR=exports.Rotation_ECL_EQD=exports.Rotation_EQD_ECL=exports.Rotation_EQJ_HOR=exports.Rotation_HOR_EQJ=exports.Rotation_HOR_EQD=exports.Rotation_EQD_HOR=exports.Rotation_EQD_EQJ=exports.Rotation_ECT_EQJ=exports.Rotation_EQJ_ECT=exports.Rotation_EQJ_EQD=exports.Rotation_ECL_EQJ=
exports.Rotation_EQJ_ECL=exports.RotateState=exports.RotateVector=exports.InverseRefraction=exports.Refraction=void 0;exports.C_AUDAY=173.1446326846693;exports.KM_PER_AU=1.4959787069098932E8;exports.AU_PER_LY=63241.07708807546;exports.DEG2RAD=.017453292519943295;exports.HOUR2RAD=.26179938779914946;exports.RAD2DEG=57.29577951308232;exports.RAD2HOUR=3.819718634205488;exports.JUPITER_EQUATORIAL_RADIUS_KM=71492;exports.JUPITER_POLAR_RADIUS_KM=66854;exports.JUPITER_MEAN_RADIUS_KM=69911;
exports.IO_RADIUS_KM=1821.6;exports.EUROPA_RADIUS_KM=1560.8;exports.GANYMEDE_RADIUS_KM=2631.2;exports.CALLISTO_RADIUS_KM=2410.3;
var DAYS_PER_TROPICAL_YEAR=365.24217,J2000=new Date("2000-01-01T12:00:00Z"),PI2=2*Math.PI,ARC=180/Math.PI*3600,ASEC2RAD=4.84813681109536E-6,ASEC180=648E3,ASEC360=2*ASEC180,ANGVEL=7.292115E-5,AU_PER_PARSEC=ASEC180/Math.PI,SUN_MAG_1AU=-.17-5*Math.log10(AU_PER_PARSEC),MEAN_SYNODIC_MONTH=29.530588,SECONDS_PER_DAY=86400,MILLIS_PER_DAY=1E3*SECONDS_PER_DAY,SOLAR_DAYS_PER_SIDEREAL_DAY=.9972695717592592,SUN_RADIUS_KM=695700,SUN_RADIUS_AU=SUN_RADIUS_KM/exports.KM_PER_AU,EARTH_FLATTENING=.996647180302104,EARTH_FLATTENING_SQUARED=
EARTH_FLATTENING*EARTH_FLATTENING,EARTH_EQUATORIAL_RADIUS_KM=6378.1366,EARTH_EQUATORIAL_RADIUS_AU=EARTH_EQUATORIAL_RADIUS_KM/exports.KM_PER_AU,EARTH_POLAR_RADIUS_KM=EARTH_EQUATORIAL_RADIUS_KM*EARTH_FLATTENING,EARTH_MEAN_RADIUS_KM=6371,EARTH_ATMOSPHERE_KM=88,EARTH_ECLIPSE_RADIUS_KM=EARTH_MEAN_RADIUS_KM+EARTH_ATMOSPHERE_KM,MOON_EQUATORIAL_RADIUS_KM=1738.1,MOON_EQUATORIAL_RADIUS_AU=MOON_EQUATORIAL_RADIUS_KM/exports.KM_PER_AU,MOON_MEAN_RADIUS_KM=1737.4,MOON_POLAR_RADIUS_KM=1736,MOON_POLAR_RADIUS_AU=MOON_POLAR_RADIUS_KM/
exports.KM_PER_AU,REFRACTION_NEAR_HORIZON=34/60,EARTH_MOON_MASS_RATIO=81.30056,SUN_GM=2.959122082855911E-4,MERCURY_GM=4.912547451450812E-11,VENUS_GM=7.243452486162703E-10,EARTH_GM=8.887692390113509E-10,MARS_GM=9.549535105779258E-11,JUPITER_GM=2.825345909524226E-7,SATURN_GM=8.459715185680659E-8,URANUS_GM=1.292024916781969E-8,NEPTUNE_GM=1.524358900784276E-8,PLUTO_GM=2.18869976542597E-12,MOON_GM=EARTH_GM/EARTH_MOON_MASS_RATIO;
function MassProduct(a){switch(a){case Body.Sun:return SUN_GM;case Body.Mercury:return MERCURY_GM;case Body.Venus:return VENUS_GM;case Body.Earth:return EARTH_GM;case Body.Moon:return MOON_GM;case Body.EMB:return EARTH_GM+MOON_GM;case Body.Mars:return MARS_GM;case Body.Jupiter:return JUPITER_GM;case Body.Saturn:return SATURN_GM;case Body.Uranus:return URANUS_GM;case Body.Neptune:return NEPTUNE_GM;case Body.Pluto:return PLUTO_GM;default:throw"Do not know mass product for body: "+a;}}
exports.MassProduct=MassProduct;function VerifyBoolean(a){if(!0!==a&&!1!==a)throw console.trace(),"Value is not boolean: "+a;return a}function VerifyNumber(a){if(!Number.isFinite(a))throw console.trace(),"Value is not a finite number: "+a;return a}function Frac(a){return a-Math.floor(a)}
function AngleBetween(a,b){var c=a.x*a.x+a.y*a.y+a.z*a.z;if(1E-8>Math.abs(c))throw"AngleBetween: first vector is too short.";var d=b.x*b.x+b.y*b.y+b.z*b.z;if(1E-8>Math.abs(d))throw"AngleBetween: second vector is too short.";a=(a.x*b.x+a.y*b.y+a.z*b.z)/Math.sqrt(c*d);return-1>=a?180:1<=a?0:exports.RAD2DEG*Math.acos(a)}exports.AngleBetween=AngleBetween;var Body;
(function(a){a.Sun="Sun";a.Moon="Moon";a.Mercury="Mercury";a.Venus="Venus";a.Earth="Earth";a.Mars="Mars";a.Jupiter="Jupiter";a.Saturn="Saturn";a.Uranus="Uranus";a.Neptune="Neptune";a.Pluto="Pluto";a.SSB="SSB";a.EMB="EMB";a.Star1="Star1";a.Star2="Star2";a.Star3="Star3";a.Star4="Star4";a.Star5="Star5";a.Star6="Star6";a.Star7="Star7";a.Star8="Star8"})(Body=exports.Body||(exports.Body={}));
var StarList=[Body.Star1,Body.Star2,Body.Star3,Body.Star4,Body.Star5,Body.Star6,Body.Star7,Body.Star8],StarTable=[{ra:0,dec:0,dist:0},{ra:0,dec:0,dist:0},{ra:0,dec:0,dist:0},{ra:0,dec:0,dist:0},{ra:0,dec:0,dist:0},{ra:0,dec:0,dist:0},{ra:0,dec:0,dist:0},{ra:0,dec:0,dist:0}];function GetStar(a){a=StarList.indexOf(a);return 0<=a?StarTable[a]:null}function UserDefinedStar(a){return(a=GetStar(a))&&0<a.dist?a:null}
function DefineStar(a,b,c,d){var e=GetStar(a);if(!e)throw"Invalid star body: "+a;VerifyNumber(b);VerifyNumber(c);VerifyNumber(d);if(0>b||24<=b)throw"Invalid right ascension for star: "+b;if(-90>c||90<c)throw"Invalid declination for star: "+c;if(1>d)throw"Invalid star distance: "+d;e.ra=b;e.dec=c;e.dist=d*exports.AU_PER_LY}exports.DefineStar=DefineStar;var PrecessDirection;(function(a){a[a.From2000=0]="From2000";a[a.Into2000=1]="Into2000"})(PrecessDirection||(PrecessDirection={}));
var Planet={Mercury:{OrbitalPeriod:87.969},Venus:{OrbitalPeriod:224.701},Earth:{OrbitalPeriod:365.256},Mars:{OrbitalPeriod:686.98},Jupiter:{OrbitalPeriod:4332.589},Saturn:{OrbitalPeriod:10759.22},Uranus:{OrbitalPeriod:30685.4},Neptune:{OrbitalPeriod:60189},Pluto:{OrbitalPeriod:90560}};function PlanetOrbitalPeriod(a){if(a in Planet)return Planet[a].OrbitalPeriod;throw"Unknown orbital period for: "+a;}exports.PlanetOrbitalPeriod=PlanetOrbitalPeriod;
var vsop={Mercury:[[[[4.40250710144,0,0],[.40989414977,1.48302034195,26087.9031415742],[.050462942,4.47785489551,52175.8062831484],[.00855346844,1.16520322459,78263.70942472259],[.00165590362,4.11969163423,104351.61256629678],[3.4561897E-4,.77930768443,130439.51570787099],[7.583476E-5,3.71348404924,156527.41884944518]],[[26087.90313685529,0,0],[.01131199811,6.21874197797,26087.9031415742],[.00292242298,3.04449355541,52175.8062831484],[7.5775081E-4,6.08568821653,78263.70942472259],[1.9676525E-4,2.80965111777,
104351.61256629678]]],[[[.11737528961,1.98357498767,26087.9031415742],[.02388076996,5.03738959686,52175.8062831484],[.01222839532,3.14159265359,0],[.0054325181,1.79644363964,78263.70942472259],[.0012977877,4.83232503958,104351.61256629678],[3.1866927E-4,1.58088495658,130439.51570787099],[7.963301E-5,4.60972126127,156527.41884944518]],[[.00274646065,3.95008450011,26087.9031415742],[9.9737713E-4,3.14159265359,0]]],[[[.39528271651,0,0],[.07834131818,6.19233722598,26087.9031415742],[.00795525558,2.95989690104,
52175.8062831484],[.00121281764,6.01064153797,78263.70942472259],[2.1921969E-4,2.77820093972,104351.61256629678],[4.354065E-5,5.82894543774,130439.51570787099]],[[.0021734774,4.65617158665,26087.9031415742],[4.4141826E-4,1.42385544001,52175.8062831484]]]],Venus:[[[[3.17614666774,0,0],[.01353968419,5.59313319619,10213.285546211],[8.9891645E-4,5.30650047764,20426.571092422],[5.477194E-5,4.41630661466,7860.4193924392],[3.455741E-5,2.6996444782,11790.6290886588],[2.372061E-5,2.99377542079,3930.2096962196],
[1.317168E-5,5.18668228402,26.2983197998],[1.664146E-5,4.25018630147,1577.3435424478],[1.438387E-5,4.15745084182,9683.5945811164],[1.200521E-5,6.15357116043,30639.856638633]],[[10213.28554621638,0,0],[9.5617813E-4,2.4640651111,10213.285546211],[7.787201E-5,.6247848222,20426.571092422]]],[[[.05923638472,.26702775812,10213.285546211],[4.0107978E-4,1.14737178112,20426.571092422],[3.2814918E-4,3.14159265359,0]],[[.00287821243,1.88964962838,10213.285546211]]],[[[.72334820891,0,0],[.00489824182,4.02151831717,
10213.285546211],[1.658058E-5,4.90206728031,20426.571092422],[1.378043E-5,1.12846591367,11790.6290886588],[1.632096E-5,2.84548795207,7860.4193924392],[4.98395E-6,2.58682193892,9683.5945811164],[2.21985E-6,2.01346696541,19367.1891622328],[2.37454E-6,2.55136053886,15720.8387848784]],[[3.4551041E-4,.89198706276,10213.285546211]]]],Earth:[[[[1.75347045673,0,0],[.03341656453,4.66925680415,6283.0758499914],[3.4894275E-4,4.62610242189,12566.1516999828],[3.417572E-5,2.82886579754,3.523118349],[3.497056E-5,
2.74411783405,5753.3848848968],[3.135899E-5,3.62767041756,77713.7714681205],[2.676218E-5,4.41808345438,7860.4193924392],[2.342691E-5,6.13516214446,3930.2096962196],[1.273165E-5,2.03709657878,529.6909650946],[1.324294E-5,.74246341673,11506.7697697936],[9.01854E-6,2.04505446477,26.2983197998],[1.199167E-5,1.10962946234,1577.3435424478],[8.57223E-6,3.50849152283,398.1490034082],[7.79786E-6,1.17882681962,5223.6939198022],[9.9025E-6,5.23268072088,5884.9268465832],[7.53141E-6,2.53339052847,5507.5532386674],
[5.05267E-6,4.58292599973,18849.2275499742],[4.92392E-6,4.20505711826,775.522611324],[3.56672E-6,2.91954114478,.0673103028],[2.84125E-6,1.89869240932,796.2980068164],[2.42879E-6,.34481445893,5486.777843175],[3.17087E-6,5.84901948512,11790.6290886588],[2.71112E-6,.31486255375,10977.078804699],[2.06217E-6,4.80646631478,2544.3144198834],[2.05478E-6,1.86953770281,5573.1428014331],[2.02318E-6,2.45767790232,6069.7767545534],[1.26225E-6,1.08295459501,20.7753954924],[1.55516E-6,.83306084617,213.299095438]],
[[6283.0758499914,0,0],[.00206058863,2.67823455808,6283.0758499914],[4.303419E-5,2.63512233481,12566.1516999828]],[[8.721859E-5,1.07253635559,6283.0758499914]]],[[],[[.00227777722,3.4137662053,6283.0758499914],[3.805678E-5,3.37063423795,12566.1516999828]]],[[[1.00013988784,0,0],[.01670699632,3.09846350258,6283.0758499914],[1.3956024E-4,3.05524609456,12566.1516999828],[3.08372E-5,5.19846674381,77713.7714681205],[1.628463E-5,1.17387558054,5753.3848848968],[1.575572E-5,2.84685214877,7860.4193924392],
[9.24799E-6,5.45292236722,11506.7697697936],[5.42439E-6,4.56409151453,3930.2096962196],[4.7211E-6,3.66100022149,5884.9268465832],[8.5831E-7,1.27079125277,161000.6857376741],[5.7056E-7,2.01374292245,83996.84731811189],[5.5736E-7,5.2415979917,71430.69561812909],[1.74844E-6,3.01193636733,18849.2275499742],[2.43181E-6,4.2734953079,11790.6290886588]],[[.00103018607,1.10748968172,6283.0758499914],[1.721238E-5,1.06442300386,12566.1516999828]],[[4.359385E-5,5.78455133808,6283.0758499914]]]],Mars:[[[[6.20347711581,
0,0],[.18656368093,5.0503710027,3340.6124266998],[.01108216816,5.40099836344,6681.2248533996],[9.1798406E-4,5.75478744667,10021.8372800994],[2.7744987E-4,5.97049513147,3.523118349],[1.0610235E-4,2.93958560338,2281.2304965106],[1.2315897E-4,.84956094002,2810.9214616052],[8.926784E-5,4.15697846427,.0172536522],[8.715691E-5,6.11005153139,13362.4497067992],[6.797556E-5,.36462229657,398.1490034082],[7.774872E-5,3.33968761376,5621.8429232104],[3.575078E-5,1.6618650571,2544.3144198834],[4.161108E-5,.22814971327,
2942.4634232916],[3.075252E-5,.85696614132,191.4482661116],[2.628117E-5,.64806124465,3337.0893083508],[2.937546E-5,6.07893711402,.0673103028],[2.389414E-5,5.03896442664,796.2980068164],[2.579844E-5,.02996736156,3344.1355450488],[1.528141E-5,1.14979301996,6151.533888305],[1.798806E-5,.65634057445,529.6909650946],[1.264357E-5,3.62275122593,5092.1519581158],[1.286228E-5,3.06796065034,2146.1654164752],[1.546404E-5,2.91579701718,1751.539531416],[1.024902E-5,3.69334099279,8962.4553499102],[8.91566E-6,.18293837498,
16703.062133499],[8.58759E-6,2.4009381194,2914.0142358238],[8.32715E-6,2.46418619474,3340.5951730476],[8.3272E-6,4.49495782139,3340.629680352],[7.12902E-6,3.66335473479,1059.3819301892],[7.48723E-6,3.82248614017,155.4203994342],[7.23861E-6,.67497311481,3738.761430108],[6.35548E-6,2.92182225127,8432.7643848156],[6.55162E-6,.48864064125,3127.3133312618],[5.50474E-6,3.81001042328,.9803210682],[5.5275E-6,4.47479317037,1748.016413067],[4.25966E-6,.55364317304,6283.0758499914],[4.15131E-6,.49662285038,
213.299095438],[4.72167E-6,3.62547124025,1194.4470102246],[3.06551E-6,.38052848348,6684.7479717486],[3.12141E-6,.99853944405,6677.7017350506],[2.93198E-6,4.22131299634,20.7753954924],[3.02375E-6,4.48618007156,3532.0606928114],[2.74027E-6,.54222167059,3340.545116397],[2.81079E-6,5.88163521788,1349.8674096588],[2.31183E-6,1.28242156993,3870.3033917944],[2.83602E-6,5.7688543494,3149.1641605882],[2.36117E-6,5.75503217933,3333.498879699],[2.74033E-6,.13372524985,3340.6797370026],[2.99395E-6,2.78323740866,
6254.6266625236]],[[3340.61242700512,0,0],[.01457554523,3.60433733236,3340.6124266998],[.00168414711,3.92318567804,6681.2248533996],[2.0622975E-4,4.26108844583,10021.8372800994],[3.452392E-5,4.7321039319,3.523118349],[2.586332E-5,4.60670058555,13362.4497067992],[8.41535E-6,4.45864030426,2281.2304965106]],[[5.8152577E-4,2.04961712429,3340.6124266998],[1.3459579E-4,2.45738706163,6681.2248533996]]],[[[.03197134986,3.76832042431,3340.6124266998],[.00298033234,4.10616996305,6681.2248533996],[.00289104742,
0,0],[3.1365539E-4,4.4465105309,10021.8372800994],[3.4841E-5,4.7881254926,13362.4497067992]],[[.00217310991,6.04472194776,3340.6124266998],[2.0976948E-4,3.14159265359,0],[1.2834709E-4,1.60810667915,6681.2248533996]]],[[[1.53033488271,0,0],[.1418495316,3.47971283528,3340.6124266998],[.00660776362,3.81783443019,6681.2248533996],[4.6179117E-4,4.15595316782,10021.8372800994],[8.109733E-5,5.55958416318,2810.9214616052],[7.485318E-5,1.77239078402,5621.8429232104],[5.523191E-5,1.3643630377,2281.2304965106],
[3.82516E-5,4.49407183687,13362.4497067992],[2.306537E-5,.09081579001,2544.3144198834],[1.999396E-5,5.36059617709,3337.0893083508],[2.484394E-5,4.9254563992,2942.4634232916],[1.960195E-5,4.74249437639,3344.1355450488],[1.167119E-5,2.11260868341,5092.1519581158],[1.102816E-5,5.00908403998,398.1490034082],[8.99066E-6,4.40791133207,529.6909650946],[9.92252E-6,5.83861961952,6151.533888305],[8.07354E-6,2.10217065501,1059.3819301892],[7.97915E-6,3.44839203899,796.2980068164],[7.40975E-6,1.49906336885,2146.1654164752]],
[[.01107433345,2.03250524857,3340.6124266998],[.00103175887,2.37071847807,6681.2248533996],[1.28772E-4,0,0],[1.081588E-4,2.70888095665,10021.8372800994]],[[4.4242249E-4,.47930604954,3340.6124266998],[8.138042E-5,.86998389204,6681.2248533996]]]],Jupiter:[[[[.59954691494,0,0],[.09695898719,5.06191793158,529.6909650946],[.00573610142,1.44406205629,7.1135470008],[.00306389205,5.41734730184,1059.3819301892],[9.7178296E-4,4.14264726552,632.7837393132],[7.2903078E-4,3.64042916389,522.5774180938],[6.4263975E-4,
3.41145165351,103.0927742186],[3.9806064E-4,2.29376740788,419.4846438752],[3.8857767E-4,1.27231755835,316.3918696566],[2.7964629E-4,1.7845459182,536.8045120954],[1.358973E-4,5.7748104079,1589.0728952838],[8.246349E-5,3.5822792584,206.1855484372],[8.768704E-5,3.63000308199,949.1756089698],[7.368042E-5,5.0810119427,735.8765135318],[6.26315E-5,.02497628807,213.299095438],[6.114062E-5,4.51319998626,1162.4747044078],[4.905396E-5,1.32084470588,110.2063212194],[5.305285E-5,1.30671216791,14.2270940016],[5.305441E-5,
4.18625634012,1052.2683831884],[4.647248E-5,4.69958103684,3.9321532631],[3.045023E-5,4.31676431084,426.598190876],[2.609999E-5,1.56667394063,846.0828347512],[2.028191E-5,1.06376530715,3.1813937377],[1.764763E-5,2.14148655117,1066.49547719],[1.722972E-5,3.88036268267,1265.5674786264],[1.920945E-5,.97168196472,639.897286314],[1.633223E-5,3.58201833555,515.463871093],[1.431999E-5,4.29685556046,625.6701923124],[9.73272E-6,4.09764549134,95.9792272178]],[[529.69096508814,0,0],[.00489503243,4.2208293947,
529.6909650946],[.00228917222,6.02646855621,7.1135470008],[3.0099479E-4,4.54540782858,1059.3819301892],[2.072092E-4,5.45943156902,522.5774180938],[1.2103653E-4,.16994816098,536.8045120954],[6.067987E-5,4.42422292017,103.0927742186],[5.433968E-5,3.98480737746,419.4846438752],[4.237744E-5,5.89008707199,14.2270940016]],[[4.7233601E-4,4.32148536482,7.1135470008],[3.0649436E-4,2.929777887,529.6909650946],[1.4837605E-4,3.14159265359,0]]],[[[.02268615702,3.55852606721,529.6909650946],[.00109971634,3.90809347197,
1059.3819301892],[.00110090358,0,0],[8.101428E-5,3.60509572885,522.5774180938],[6.043996E-5,4.25883108339,1589.0728952838],[6.437782E-5,.30627119215,536.8045120954]],[[7.8203446E-4,1.52377859742,529.6909650946]]],[[[5.20887429326,0,0],[.25209327119,3.49108639871,529.6909650946],[.00610599976,3.84115365948,1059.3819301892],[.00282029458,2.57419881293,632.7837393132],[.00187647346,2.07590383214,522.5774180938],[8.6792905E-4,.71001145545,419.4846438752],[7.2062974E-4,.21465724607,536.8045120954],[6.5517248E-4,
5.9799588479,316.3918696566],[2.9134542E-4,1.67759379655,103.0927742186],[3.0135335E-4,2.16132003734,949.1756089698],[2.3453271E-4,3.54023522184,735.8765135318],[2.2283743E-4,4.19362594399,1589.0728952838],[2.3947298E-4,.2745803748,7.1135470008],[1.3032614E-4,2.96042965363,1162.4747044078],[9.70336E-5,1.90669633585,206.1855484372],[1.2749023E-4,2.71550286592,1052.2683831884],[7.057931E-5,2.18184839926,1265.5674786264],[6.137703E-5,6.26418240033,846.0828347512],[2.616976E-5,2.00994012876,1581.959348283]],
[[.0127180152,2.64937512894,529.6909650946],[6.1661816E-4,3.00076460387,1059.3819301892],[5.3443713E-4,3.89717383175,522.5774180938],[3.1185171E-4,4.88276958012,536.8045120954],[4.1390269E-4,0,0]]]],Saturn:[[[[.87401354025,0,0],[.11107659762,3.96205090159,213.299095438],[.01414150957,4.58581516874,7.1135470008],[.00398379389,.52112032699,206.1855484372],[.00350769243,3.30329907896,426.598190876],[.00206816305,.24658372002,103.0927742186],[7.92713E-4,3.84007056878,220.4126424388],[2.3990355E-4,4.66976924553,
110.2063212194],[1.6573588E-4,.43719228296,419.4846438752],[1.4906995E-4,5.76903183869,316.3918696566],[1.582029E-4,.93809155235,632.7837393132],[1.4609559E-4,1.56518472,3.9321532631],[1.3160301E-4,4.44891291899,14.2270940016],[1.5053543E-4,2.71669915667,639.897286314],[1.3005299E-4,5.98119023644,11.0457002639],[1.0725067E-4,3.12939523827,202.2533951741],[5.863206E-5,.23656938524,529.6909650946],[5.227757E-5,4.20783365759,3.1813937377],[6.126317E-5,1.76328667907,277.0349937414],[5.019687E-5,3.17787728405,
433.7117378768],[4.59255E-5,.61977744975,199.0720014364],[4.005867E-5,2.24479718502,63.7358983034],[2.953796E-5,.98280366998,95.9792272178],[3.87367E-5,3.22283226966,138.5174968707],[2.461186E-5,2.03163875071,735.8765135318],[3.269484E-5,.77492638211,949.1756089698],[1.758145E-5,3.2658010994,522.5774180938],[1.640172E-5,5.5050445305,846.0828347512],[1.391327E-5,4.02333150505,323.5054166574],[1.580648E-5,4.37265307169,309.2783226558],[1.123498E-5,2.83726798446,415.5524906121],[1.017275E-5,3.71700135395,
227.5261894396],[8.48642E-6,3.1915017083,209.3669421749]],[[213.2990952169,0,0],[.01297370862,1.82834923978,213.299095438],[.00564345393,2.88499717272,7.1135470008],[9.3734369E-4,1.06311793502,426.598190876],[.00107674962,2.27769131009,206.1855484372],[4.0244455E-4,2.04108104671,220.4126424388],[1.9941774E-4,1.2795439047,103.0927742186],[1.0511678E-4,2.7488034213,14.2270940016],[6.416106E-5,.38238295041,639.897286314],[4.848994E-5,2.43037610229,419.4846438752],[4.056892E-5,2.92133209468,110.2063212194],
[3.768635E-5,3.6496533078,3.9321532631]],[[.0011644133,1.17988132879,7.1135470008],[9.1841837E-4,.0732519584,213.299095438],[3.6661728E-4,0,0],[1.5274496E-4,4.06493179167,206.1855484372]]],[[[.04330678039,3.60284428399,213.299095438],[.00240348302,2.85238489373,426.598190876],[8.4745939E-4,0,0],[3.0863357E-4,3.48441504555,220.4126424388],[3.4116062E-4,.57297307557,206.1855484372],[1.473407E-4,2.11846596715,639.897286314],[9.916667E-5,5.79003188904,419.4846438752],[6.993564E-5,4.7360468972,7.1135470008],
[4.807588E-5,5.43305312061,316.3918696566]],[[.00198927992,4.93901017903,213.299095438],[3.6947916E-4,3.14159265359,0],[1.7966989E-4,.5197943111,426.598190876]]],[[[9.55758135486,0,0],[.52921382865,2.39226219573,213.299095438],[.01873679867,5.2354960466,206.1855484372],[.01464663929,1.64763042902,426.598190876],[.00821891141,5.93520042303,316.3918696566],[.00547506923,5.0153261898,103.0927742186],[.0037168465,2.27114821115,220.4126424388],[.00361778765,3.13904301847,7.1135470008],[.00140617506,5.70406606781,
632.7837393132],[.00108974848,3.29313390175,110.2063212194],[6.9006962E-4,5.94099540992,419.4846438752],[6.1053367E-4,.94037691801,639.897286314],[4.8913294E-4,1.55733638681,202.2533951741],[3.4143772E-4,.19519102597,277.0349937414],[3.2401773E-4,5.47084567016,949.1756089698],[2.0936596E-4,.46349251129,735.8765135318],[9.796004E-5,5.20477537945,1265.5674786264],[1.1993338E-4,5.98050967385,846.0828347512],[2.08393E-4,1.52102476129,433.7117378768],[1.5298404E-4,3.0594381494,529.6909650946],[6.465823E-5,
.17732249942,1052.2683831884],[1.1380257E-4,1.7310542704,522.5774180938],[3.419618E-5,4.94550542171,1581.959348283]],[[.0618298134,.2584351148,213.299095438],[.00506577242,.71114625261,206.1855484372],[.00341394029,5.79635741658,426.598190876],[.00188491195,.47215589652,220.4126424388],[.00186261486,3.14159265359,0],[.00143891146,1.40744822888,7.1135470008]],[[.00436902572,4.78671677509,213.299095438]]]],Uranus:[[[[5.48129294297,0,0],[.09260408234,.89106421507,74.7815985673],[.01504247898,3.6271926092,
1.4844727083],[.00365981674,1.89962179044,73.297125859],[.00272328168,3.35823706307,149.5631971346],[7.0328461E-4,5.39254450063,63.7358983034],[6.8892678E-4,6.09292483287,76.2660712756],[6.1998615E-4,2.26952066061,2.9689454166],[6.1950719E-4,2.85098872691,11.0457002639],[2.646877E-4,3.14152083966,71.8126531507],[2.5710476E-4,6.11379840493,454.9093665273],[2.107885E-4,4.36059339067,148.0787244263],[1.7818647E-4,1.74436930289,36.6485629295],[1.4613507E-4,4.73732166022,3.9321532631],[1.1162509E-4,5.8268179635,
224.3447957019],[1.099791E-4,.48865004018,138.5174968707],[9.527478E-5,2.95516862826,35.1640902212],[7.545601E-5,5.236265824,109.9456887885],[4.220241E-5,3.23328220918,70.8494453042],[4.0519E-5,2.277550173,151.0476698429],[3.354596E-5,1.0654900738,4.4534181249],[2.926718E-5,4.62903718891,9.5612275556],[3.49034E-5,5.48306144511,146.594251718],[3.144069E-5,4.75199570434,77.7505439839],[2.922333E-5,5.35235361027,85.8272988312],[2.272788E-5,4.36600400036,70.3281804424],[2.051219E-5,1.51773566586,.1118745846],
[2.148602E-5,.60745949945,38.1330356378],[1.991643E-5,4.92437588682,277.0349937414],[1.376226E-5,2.04283539351,65.2203710117],[1.666902E-5,3.62744066769,380.12776796],[1.284107E-5,3.11347961505,202.2533951741],[1.150429E-5,.93343589092,3.1813937377],[1.533221E-5,2.58594681212,52.6901980395],[1.281604E-5,.54271272721,222.8603229936],[1.372139E-5,4.19641530878,111.4301614968],[1.221029E-5,.1990065003,108.4612160802],[9.46181E-6,1.19253165736,127.4717966068],[1.150989E-5,4.17898916639,33.6796175129]],
[[74.7815986091,0,0],[.00154332863,5.24158770553,74.7815985673],[2.4456474E-4,1.71260334156,1.4844727083],[9.258442E-5,.4282973235,11.0457002639],[8.265977E-5,1.50218091379,63.7358983034],[9.15016E-5,1.41213765216,149.5631971346]]],[[[.01346277648,2.61877810547,74.7815985673],[6.23414E-4,5.08111189648,149.5631971346],[6.1601196E-4,3.14159265359,0],[9.963722E-5,1.61603805646,76.2660712756],[9.92616E-5,.57630380333,73.297125859]],[[3.4101978E-4,.01321929936,74.7815985673]]],[[[19.21264847206,0,0],[.88784984413,
5.60377527014,74.7815985673],[.03440836062,.32836099706,73.297125859],[.0205565386,1.7829515933,149.5631971346],[.0064932241,4.52247285911,76.2660712756],[.00602247865,3.86003823674,63.7358983034],[.00496404167,1.40139935333,454.9093665273],[.00338525369,1.58002770318,138.5174968707],[.00243509114,1.57086606044,71.8126531507],[.00190522303,1.99809394714,1.4844727083],[.00161858838,2.79137786799,148.0787244263],[.00143706183,1.38368544947,11.0457002639],[9.3192405E-4,.17437220467,36.6485629295],[7.1424548E-4,
4.24509236074,224.3447957019],[8.9806014E-4,3.66105364565,109.9456887885],[3.9009723E-4,1.66971401684,70.8494453042],[4.6677296E-4,1.39976401694,35.1640902212],[3.9025624E-4,3.36234773834,277.0349937414],[3.6755274E-4,3.88649278513,146.594251718],[3.0348723E-4,.70100838798,151.0476698429],[2.9156413E-4,3.180563367,77.7505439839],[2.2637073E-4,.72518687029,529.6909650946],[1.1959076E-4,1.7504339214,984.6003316219],[2.5620756E-4,5.25656086672,380.12776796]],[[.01479896629,3.67205697578,74.7815985673]]]],
Neptune:[[[[5.31188633046,0,0],[.0179847553,2.9010127389,38.1330356378],[.01019727652,.48580922867,1.4844727083],[.00124531845,4.83008090676,36.6485629295],[4.2064466E-4,5.41054993053,2.9689454166],[3.7714584E-4,6.09221808686,35.1640902212],[3.3784738E-4,1.24488874087,76.2660712756],[1.6482741E-4,7.727998E-5,491.5579294568],[9.198584E-5,4.93747051954,39.6175083461],[8.99425E-5,.27462171806,175.1660598002]],[[38.13303563957,0,0],[1.6604172E-4,4.86323329249,1.4844727083],[1.5744045E-4,2.27887427527,
38.1330356378]]],[[[.03088622933,1.44104372644,38.1330356378],[2.7780087E-4,5.91271884599,76.2660712756],[2.7623609E-4,0,0],[1.5355489E-4,2.52123799551,36.6485629295],[1.5448133E-4,3.50877079215,39.6175083461]]],[[[30.07013205828,0,0],[.27062259632,1.32999459377,38.1330356378],[.01691764014,3.25186135653,36.6485629295],[.00807830553,5.18592878704,1.4844727083],[.0053776051,4.52113935896,35.1640902212],[.00495725141,1.5710564165,491.5579294568],[.00274571975,1.84552258866,175.1660598002],[1.201232E-4,
1.92059384991,1021.2488945514],[.00121801746,5.79754470298,76.2660712756],[.00100896068,.3770272493,73.297125859],[.00135134092,3.37220609835,39.6175083461],[7.571796E-5,1.07149207335,388.4651552382]]]]};
function DeltaT_EspenakMeeus(a){var b=2E3+(a-14)/DAYS_PER_TROPICAL_YEAR;if(-500>b)return a=(b-1820)/100,-20+32*a*a;if(500>b){a=b/100;b=a*a;var c=a*b;return 10583.6-1014.41*a+33.78311*b-5.952053*c-.1798452*b*b+.022174192*b*c+.0090316521*c*c}if(1600>b)return a=(b-1E3)/100,b=a*a,c=a*b,1574.2-556.01*a+71.23472*b+.319781*c-.8503463*b*b-.005050998*b*c+.0083572073*c*c;if(1700>b)return a=b-1600,b=a*a,120-.9808*a-.01532*b+a*b/7129;if(1800>b)return a=b-1700,b=a*a,8.83+.1603*a-.0059285*b+1.3336E-4*a*b-b*b/1174E3;
if(1860>b){a=b-1800;b=a*a;c=a*b;var d=b*b;return 13.72-.332447*a+.0068612*b+.0041116*c-3.7436E-4*d+1.21272E-5*b*c-1.699E-7*c*c+8.75E-10*c*d}if(1900>b)return a=b-1860,b=a*a,c=a*b,7.62+.5737*a-.251754*b+.01680668*c-4.473624E-4*b*b+b*c/233174;if(1920>b)return a=b-1900,b=a*a,-2.79+1.494119*a-.0598939*b+.0061966*a*b-1.97E-4*b*b;if(1941>b)return a=b-1920,b=a*a,21.2+.84493*a-.0761*b+.0020936*a*b;if(1961>b)return a=b-1950,b=a*a,29.07+.407*a-b/233+a*b/2547;if(1986>b)return a=b-1975,b=a*a,45.45+1.067*a-b/260-
a*b/718;if(2005>b)return a=b-2E3,b=a*a,c=a*b,63.86+.3345*a-.060374*b+.0017275*c+6.51814E-4*b*b+2.373599E-5*b*c;if(2050>b)return a=b-2E3,62.92+.32217*a+.005589*a*a;if(2150>b)return a=(b-1820)/100,-20+32*a*a-.5628*(2150-b);a=(b-1820)/100;return-20+32*a*a}exports.DeltaT_EspenakMeeus=DeltaT_EspenakMeeus;function DeltaT_JplHorizons(a){return DeltaT_EspenakMeeus(Math.min(a,17*DAYS_PER_TROPICAL_YEAR))}exports.DeltaT_JplHorizons=DeltaT_JplHorizons;var DeltaT=DeltaT_EspenakMeeus;
function SetDeltaTFunction(a){DeltaT=a}exports.SetDeltaTFunction=SetDeltaTFunction;function TerrestrialTime(a){return a+DeltaT(a)/86400}
var AstroTime=function(a){if(a instanceof AstroTime)this.date=a.date,this.ut=a.ut,this.tt=a.tt;else if(a instanceof Date&&Number.isFinite(a.getTime()))this.date=a,this.ut=(a.getTime()-J2000.getTime())/864E5,this.tt=TerrestrialTime(this.ut);else if(Number.isFinite(a))this.date=new Date(J2000.getTime()+864E5*a),this.ut=a,this.tt=TerrestrialTime(this.ut);else throw"Argument must be a Date object, an AstroTime object, or a numeric UTC Julian date.";};
AstroTime.FromTerrestrialTime=function(a){for(var b=new AstroTime(a);;){var c=a-b.tt;if(1E-12>Math.abs(c))return b;b=b.AddDays(c)}};AstroTime.prototype.toString=function(){return this.date.toISOString()};AstroTime.prototype.AddDays=function(a){return new AstroTime(this.ut+a)};exports.AstroTime=AstroTime;function InterpolateTime(a,b,c){return new AstroTime(a.ut+c*(b.ut-a.ut))}function MakeTime(a){return a instanceof AstroTime?a:new AstroTime(a)}exports.MakeTime=MakeTime;
function iau2000b(a){a=a.tt/36525;var b=(1287104.79305+1.295965810481E8*a)%ASEC360*ASEC2RAD,c=(335779.526232+1.7395272628478E9*a)%ASEC360*ASEC2RAD,d=(450160.398036-6962890.5431*a)%ASEC360*ASEC2RAD,e=Math.sin(d),f=Math.cos(d),g=(-172064161-174666*a)*e+33386*f,k=(92052331+9086*a)*f+15377*e;f=2*(c-(1072260.70369+1.602961601209E9*a)%ASEC360*ASEC2RAD+d);e=Math.sin(f);f=Math.cos(f);g+=(-13170906-1675*a)*e-13696*f;k+=(5730336-3015*a)*f-4587*e;f=2*(c+d);e=Math.sin(f);f=Math.cos(f);g+=(-2276413-234*a)*e+2796*
f;k+=(978459-485*a)*f+1374*e;f=2*d;e=Math.sin(f);f=Math.cos(f);g+=(2074554+207*a)*e-698*f;k+=(-897492+470*a)*f-291*e;e=Math.sin(b);f=Math.cos(b);return{dpsi:-1.35E-4+1E-7*(g+((1475877-3633*a)*e+11817*f)),deps:3.88E-4+1E-7*(k+((73871-184*a)*f-1924*e))}}function mean_obliq(a){a=a.tt/36525;return(((((-4.34E-8*a-5.76E-7)*a+.0020034)*a-1.831E-4)*a-46.836769)*a+84381.406)/3600}var cache_e_tilt;
function e_tilt(a){if(!cache_e_tilt||1E-6<Math.abs(cache_e_tilt.tt-a.tt)){var b=iau2000b(a),c=mean_obliq(a);cache_e_tilt={tt:a.tt,dpsi:b.dpsi,deps:b.deps,ee:b.dpsi*Math.cos(c*exports.DEG2RAD)/15,mobl:c,tobl:c+b.deps/3600}}return cache_e_tilt}exports.e_tilt=e_tilt;function obl_ecl2equ_vec(a,b){var c=a*exports.DEG2RAD;a=Math.cos(c);c=Math.sin(c);return[b[0],b[1]*a-b[2]*c,b[1]*c+b[2]*a]}function ecl2equ_vec(a,b){return obl_ecl2equ_vec(mean_obliq(a),b)}exports.CalcMoonCount=0;
function CalcMoon(a){function b(u,v,x,A){for(var w=[],D=0;D<=v-u;++D){var E=w,L=E.push,M,O=x,Q=A,P=[];for(M=0;M<=Q-O;++M)P.push(0);L.call(E,{min:O,array:P})}return{min:u,array:w}}function c(u,v,x){u=u.array[v-u.min];return u.array[x-u.min]}function d(u,v,x){u=r.array[u-r.min];u.array[v-u.min]=x}function e(u,v,x){u=q.array[u-q.min];u.array[v-u.min]=x}function f(u,v,x,A,w){w(u*x-v*A,v*x+u*A)}function g(u){return Math.sin(PI2*u)}function k(u,v,x,A){var w={x:1,y:0};u=[0,u,v,x,A];for(v=1;4>=v;++v)0!==
u[v]&&f(w.x,w.y,c(r,u[v],v),c(q,u[v],v),function(D,E){return w.x=D,w.y=E});return w}function h(u,v,x,A,w,D,E,L){w=k(w,D,E,L);n+=u*w.y;p+=v*w.y;H+=x*w.x;F+=A*w.x}++exports.CalcMoonCount;a=a.tt/36525;var l,m,n,p,r=b(-6,6,1,4),q=b(-6,6,1,4);var t=a*a;var H=p=n=0;var F=3422.7;var C=g(.19833+.05611*a);var B=g(.27869+.04508*a);var y=g(.16827-.36903*a);var z=g(.34734-5.37261*a);var G=g(.10498-5.37899*a);var I=g(.42681-.41855*a),R=g(.14943-5.37511*a);var J=.84*C+.31*B+14.27*y+7.26*z+.28*G+.24*I;var N=2.94*
C+.31*B+14.27*y+9.34*z+1.12*G+.83*I;var K=-6.4*C-1.89*I;B=.21*C+.31*B+14.27*y-88.7*z-15.3*G+.24*I-1.86*R;y=J-K;C=-3.332E-6*g(.59734-5.37261*a)-5.39E-7*g(.35498-5.37899*a)-6.4E-8*g(.39943-5.37511*a);J=PI2*Frac(.60643382+1336.85522467*a-3.13E-6*t)+J/ARC;N=PI2*Frac(.37489701+1325.55240982*a+2.565E-5*t)+N/ARC;K=PI2*Frac(.99312619+99.99735956*a-4.4E-7*t)+K/ARC;B=PI2*Frac(.25909118+1342.2278298*a-8.92E-6*t)+B/ARC;G=PI2*Frac(.82736186+1236.85308708*a-3.97E-6*t)+y/ARC;for(l=1;4>=l;++l){switch(l){case 1:y=
N;t=4;z=1.000002208;break;case 2:y=K;t=3;z=.997504612-.002495388*a;break;case 3:y=B;t=4;z=1.000002708+139.978*C;break;case 4:y=G;t=6;z=1;break;default:throw"Internal error: I = "+l;}d(0,l,1);d(1,l,Math.cos(y)*z);e(0,l,0);e(1,l,Math.sin(y)*z);for(m=2;m<=t;++m)f(c(r,m-1,l),c(q,m-1,l),c(r,1,l),c(q,1,l),function(u,v){return d(m,l,u),e(m,l,v)});for(m=1;m<=t;++m)d(-m,l,c(r,m,l)),e(-m,l,-c(q,m,l))}h(13.902,14.06,-.001,.2607,0,0,0,4);h(.403,-4.01,.394,.0023,0,0,0,3);h(2369.912,2373.36,.601,28.2333,0,0,0,
2);h(-125.154,-112.79,-.725,-.9781,0,0,0,1);h(1.979,6.98,-.445,.0433,1,0,0,4);h(191.953,192.72,.029,3.0861,1,0,0,2);h(-8.466,-13.51,.455,-.1093,1,0,0,1);h(22639.5,22609.07,.079,186.5398,1,0,0,0);h(18.609,3.59,-.094,.0118,1,0,0,-1);h(-4586.465,-4578.13,-.077,34.3117,1,0,0,-2);h(3.215,5.44,.192,-.0386,1,0,0,-3);h(-38.428,-38.64,.001,.6008,1,0,0,-4);h(-.393,-1.43,-.092,.0086,1,0,0,-6);h(-.289,-1.59,.123,-.0053,0,1,0,4);h(-24.42,-25.1,.04,-.3,0,1,0,2);h(18.023,17.93,.007,.1494,0,1,0,1);h(-668.146,-126.98,
-1.302,-.3997,0,1,0,0);h(.56,.32,-.001,-.0037,0,1,0,-1);h(-165.145,-165.06,.054,1.9178,0,1,0,-2);h(-1.877,-6.46,-.416,.0339,0,1,0,-4);h(.213,1.02,-.074,.0054,2,0,0,4);h(14.387,14.78,-.017,.2833,2,0,0,2);h(-.586,-1.2,.054,-.01,2,0,0,1);h(769.016,767.96,.107,10.1657,2,0,0,0);h(1.75,2.01,-.018,.0155,2,0,0,-1);h(-211.656,-152.53,5.679,-.3039,2,0,0,-2);h(1.225,.91,-.03,-.0088,2,0,0,-3);h(-30.773,-34.07,-.308,.3722,2,0,0,-4);h(-.57,-1.4,-.074,.0109,2,0,0,-6);h(-2.921,-11.75,.787,-.0484,1,1,0,2);h(1.267,
1.52,-.022,.0164,1,1,0,1);h(-109.673,-115.18,.461,-.949,1,1,0,0);h(-205.962,-182.36,2.056,1.4437,1,1,0,-2);h(.233,.36,.012,-.0025,1,1,0,-3);h(-4.391,-9.66,-.471,.0673,1,1,0,-4);h(.283,1.53,-.111,.006,1,-1,0,4);h(14.577,31.7,-1.54,.2302,1,-1,0,2);h(147.687,138.76,.679,1.1528,1,-1,0,0);h(-1.089,.55,.021,0,1,-1,0,-1);h(28.475,23.59,-.443,-.2257,1,-1,0,-2);h(-.276,-.38,-.006,-.0036,1,-1,0,-3);h(.636,2.27,.146,-.0102,1,-1,0,-4);h(-.189,-1.68,.131,-.0028,0,2,0,2);h(-7.486,-.66,-.037,-.0086,0,2,0,0);h(-8.096,
-16.35,-.74,.0918,0,2,0,-2);h(-5.741,-.04,0,-9E-4,0,0,2,2);h(.255,0,0,0,0,0,2,1);h(-411.608,-.2,0,-.0124,0,0,2,0);h(.584,.84,0,.0071,0,0,2,-1);h(-55.173,-52.14,0,-.1052,0,0,2,-2);h(.254,.25,0,-.0017,0,0,2,-3);h(.025,-1.67,0,.0031,0,0,2,-4);h(1.06,2.96,-.166,.0243,3,0,0,2);h(36.124,50.64,-1.3,.6215,3,0,0,0);h(-13.193,-16.4,.258,-.1187,3,0,0,-2);h(-1.187,-.74,.042,.0074,3,0,0,-4);h(-.293,-.31,-.002,.0046,3,0,0,-6);h(-.29,-1.45,.116,-.0051,2,1,0,2);h(-7.649,-10.56,.259,-.1038,2,1,0,0);h(-8.627,-7.59,
.078,-.0192,2,1,0,-2);h(-2.74,-2.54,.022,.0324,2,1,0,-4);h(1.181,3.32,-.212,.0213,2,-1,0,2);h(9.703,11.67,-.151,.1268,2,-1,0,0);h(-.352,-.37,.001,-.0028,2,-1,0,-1);h(-2.494,-1.17,-.003,-.0017,2,-1,0,-2);h(.36,.2,-.012,-.0043,2,-1,0,-4);h(-1.167,-1.25,.008,-.0106,1,2,0,0);h(-7.412,-6.12,.117,.0484,1,2,0,-2);h(-.311,-.65,-.032,.0044,1,2,0,-4);h(.757,1.82,-.105,.0112,1,-2,0,2);h(2.58,2.32,.027,.0196,1,-2,0,0);h(2.533,2.4,-.014,-.0212,1,-2,0,-2);h(-.344,-.57,-.025,.0036,0,3,0,-2);h(-.992,-.02,0,0,1,0,
2,2);h(-45.099,-.02,0,-.001,1,0,2,0);h(-.179,-9.52,0,-.0833,1,0,2,-2);h(-.301,-.33,0,.0014,1,0,2,-4);h(-6.382,-3.37,0,-.0481,1,0,-2,2);h(39.528,85.13,0,-.7136,1,0,-2,0);h(9.366,.71,0,-.0112,1,0,-2,-2);h(.202,.02,0,0,1,0,-2,-4);h(.415,.1,0,.0013,0,1,2,0);h(-2.152,-2.26,0,-.0066,0,1,2,-2);h(-1.44,-1.3,0,.0014,0,1,-2,2);h(.384,-.04,0,0,0,1,-2,-2);h(1.938,3.6,-.145,.0401,4,0,0,0);h(-.952,-1.58,.052,-.013,4,0,0,-2);h(-.551,-.94,.032,-.0097,3,1,0,0);h(-.482,-.57,.005,-.0045,3,1,0,-2);h(.681,.96,-.026,.0115,
3,-1,0,0);h(-.297,-.27,.002,-9E-4,2,2,0,-2);h(.254,.21,-.003,0,2,-2,0,-2);h(-.25,-.22,.004,.0014,1,3,0,-2);h(-3.996,0,0,4E-4,2,0,2,0);h(.557,-.75,0,-.009,2,0,2,-2);h(-.459,-.38,0,-.0053,2,0,-2,2);h(-1.298,.74,0,4E-4,2,0,-2,0);h(.538,1.14,0,-.0141,2,0,-2,-2);h(.263,.02,0,0,1,1,2,0);h(.426,.07,0,-6E-4,1,1,-2,-2);h(-.304,.03,0,3E-4,1,-1,2,0);h(-.372,-.19,0,-.0027,1,-1,-2,2);h(.418,0,0,0,0,0,4,0);h(-.33,-.04,0,0,3,0,2,0);t=-526.069*k(0,0,1,-2).y;t+=-3.352*k(0,0,1,-4).y;t+=44.297*k(1,0,1,-2).y;t+=-6*k(1,
0,1,-4).y;t+=20.599*k(-1,0,1,0).y;t+=-30.598*k(-1,0,1,-2).y;t+=-24.649*k(-2,0,1,0).y;t+=-2*k(-2,0,1,-2).y;t+=-22.571*k(0,1,1,-2).y;t+=10.985*k(0,-1,1,-2).y;n+=.82*g(.7736-62.5512*a)+.31*g(.0466-125.1025*a)+.35*g(.5785-25.1042*a)+.66*g(.4591+1335.8075*a)+.64*g(.313-91.568*a)+1.14*g(.148+1331.2898*a)+.21*g(.5918+1056.5859*a)+.44*g(.5784+1322.8595*a)+.24*g(.2275-5.7374*a)+.28*g(.2965+2.6929*a)+.33*g(.3132+6.3368*a);a=B+p/ARC;a=(1.000002708+139.978*C)*(18518.511+1.189+H)*Math.sin(a)-6.24*Math.sin(3*a)+
t;return{geo_eclip_lon:PI2*Frac((J+n/ARC)/PI2),geo_eclip_lat:Math.PI/648E3*a,distance_au:ARC*EARTH_EQUATORIAL_RADIUS_AU/(.999953253*F)}}var LibrationInfo=function(a,b,c,d,e,f){this.elat=a;this.elon=b;this.mlat=c;this.mlon=d;this.dist_km=e;this.diam_deg=f};exports.LibrationInfo=LibrationInfo;
function Libration(a){var b=MakeTime(a);a=b.tt/36525;var c=a*a,d=c*a,e=c*c,f=CalcMoon(b);b=f.geo_eclip_lon;var g=f.geo_eclip_lat;f=f.distance_au*exports.KM_PER_AU;var k=1.543*exports.DEG2RAD,h=exports.DEG2RAD*NormalizeLongitude(93.272095+483202.0175233*a-.0036539*c-d/3526E3+e/86331E4),l=exports.DEG2RAD*NormalizeLongitude(125.0445479-1934.1362891*a+.0020754*c+d/467441-e/60616E3),m=exports.DEG2RAD*NormalizeLongitude(357.5291092+35999.0502909*a-1.536E-4*c+d/2449E4),n=exports.DEG2RAD*NormalizeLongitude(134.9633964+
477198.8675055*a+.0087414*c+d/69699-e/14712E3);d=exports.DEG2RAD*NormalizeLongitude(297.8501921+445267.1114034*a-.0018819*c+d/545868-e/113065E3);c=1-.002516*a-7.4E-6*c;var p=b-l;e=Math.atan2(Math.sin(p)*Math.cos(g)*Math.cos(k)-Math.sin(g)*Math.sin(k),Math.cos(p)*Math.cos(g));var r=LongitudeOffset(exports.RAD2DEG*(e-h));k=Math.asin(-Math.sin(p)*Math.cos(g)*Math.sin(k)-Math.sin(g)*Math.cos(k));p=-.02752*Math.cos(n)+-.02245*Math.sin(h)+.00684*Math.cos(n-2*h)+-.00293*Math.cos(2*h)+-8.5E-4*Math.cos(2*
h-2*d)+-5.4E-4*Math.cos(n-2*d)+-2E-4*Math.sin(n+h)+-2E-4*Math.cos(n+2*h)+-2E-4*Math.cos(n-h)+1.4E-4*Math.cos(n+2*h-2*d);var q=-.02816*Math.sin(n)+.02244*Math.cos(h)+-.00682*Math.sin(n-2*h)+-.00279*Math.sin(2*h)+-8.3E-4*Math.sin(2*h-2*d)+6.9E-4*Math.sin(n-2*d)+4E-4*Math.cos(n+h)+-2.5E-4*Math.sin(2*n)+-2.3E-4*Math.sin(n+2*h)+2E-4*Math.cos(n-h)+1.9E-4*Math.sin(n-h)+1.3E-4*Math.sin(n+2*h-2*d)+-1E-4*Math.cos(n-3*h);return new LibrationInfo(exports.RAD2DEG*k+(q*Math.cos(e)-p*Math.sin(e)),r+(-(.0252*c*Math.sin(m)+
.00473*Math.sin(2*n-2*h)+-.00467*Math.sin(n)+.00396*Math.sin(exports.DEG2RAD*(119.75+131.849*a))+.00276*Math.sin(2*n-2*d)+.00196*Math.sin(l)+-.00183*Math.cos(n-h)+.00115*Math.sin(n-2*d)+-9.6E-4*Math.sin(n-d)+4.6E-4*Math.sin(2*h-2*d)+-3.9E-4*Math.sin(n-h)+-3.2E-4*Math.sin(n-m-d)+2.7E-4*Math.sin(2*n-m-2*d)+2.3E-4*Math.sin(exports.DEG2RAD*(72.56+20.186*a))+-1.4E-4*Math.sin(2*d)+1.4E-4*Math.cos(2*n-2*h)+-1.2E-4*Math.sin(n-2*h)+-1.2E-4*Math.sin(2*n)+1.1E-4*Math.sin(2*n-2*m-2*d))+(p*Math.cos(e)+q*Math.sin(e))*
Math.tan(k)),exports.RAD2DEG*g,exports.RAD2DEG*b,f,2*exports.RAD2DEG*Math.atan(MOON_MEAN_RADIUS_KM/Math.sqrt(f*f-MOON_MEAN_RADIUS_KM*MOON_MEAN_RADIUS_KM)))}exports.Libration=Libration;function rotate(a,b){return[a.rot[0][0]*b[0]+a.rot[1][0]*b[1]+a.rot[2][0]*b[2],a.rot[0][1]*b[0]+a.rot[1][1]*b[1]+a.rot[2][1]*b[2],a.rot[0][2]*b[0]+a.rot[1][2]*b[1]+a.rot[2][2]*b[2]]}function precession(a,b,c){b=precession_rot(b,c);return rotate(b,a)}
function precession_posvel(a,b,c){b=precession_rot(b,c);return RotateState(b,a)}
function precession_rot(a,b){a=a.tt/36525;var c=84381.406,d=((((3.337E-7*a-4.67E-7)*a-.00772503)*a+.0512623)*a-.025754)*a+c;c*=ASEC2RAD;var e=((((-9.51E-8*a+1.32851E-4)*a-.00114045)*a-1.0790069)*a+5038.481507)*a*ASEC2RAD;d*=ASEC2RAD;var f=((((-5.6E-8*a+1.70663E-4)*a-.00121197)*a-2.3814292)*a+10.556403)*a*ASEC2RAD;a=Math.sin(c);c=Math.cos(c);var g=Math.sin(-e);e=Math.cos(-e);var k=Math.sin(-d);d=Math.cos(-d);var h=Math.sin(f),l=Math.cos(f);f=l*e-g*h*d;var m=l*g*c+h*d*e*c-a*h*k,n=l*g*a+h*d*e*a+c*h*
k,p=-h*e-g*l*d,r=-h*g*c+l*d*e*c-a*l*k;h=-h*g*a+l*d*e*a+c*l*k;g*=k;l=-k*e*c-a*d;a=-k*e*a+d*c;if(b===PrecessDirection.Into2000)return new RotationMatrix([[f,m,n],[p,r,h],[g,l,a]]);if(b===PrecessDirection.From2000)return new RotationMatrix([[f,p,g],[m,r,l],[n,h,a]]);throw"Invalid precess direction";}function era(a){a=(.779057273264+.00273781191135448*a.ut+a.ut%1)%1*360;0>a&&(a+=360);return a}var sidereal_time_cache;
function sidereal_time(a){if(!sidereal_time_cache||sidereal_time_cache.tt!==a.tt){var b=a.tt/36525,c=15*e_tilt(a).ee,d=era(a);b=((c+.014506+((((-3.68E-8*b-2.9956E-5)*b-4.4E-7)*b+1.3915817)*b+4612.156534)*b)/3600+d)%360/15;0>b&&(b+=24);sidereal_time_cache={tt:a.tt,st:b}}return sidereal_time_cache.st}function SiderealTime(a){a=MakeTime(a);return sidereal_time(a)}exports.SiderealTime=SiderealTime;
function inverse_terra(a,b){var c=a[0]*exports.KM_PER_AU,d=a[1]*exports.KM_PER_AU;a=a[2]*exports.KM_PER_AU;var e=Math.hypot(c,d);if(1E-6>e){b=0;var f=0<a?90:-90;a=Math.abs(a)-EARTH_POLAR_RADIUS_KM}else{for(b=exports.RAD2DEG*Math.atan2(d,c)-15*b;-180>=b;)b+=360;for(;180<b;)b-=360;f=Math.atan2(a,e);for(var g,k=0;;){if(10<++k)throw"inverse_terra failed to converge.";c=Math.cos(f);d=Math.sin(f);var h=(EARTH_FLATTENING_SQUARED-1)*EARTH_EQUATORIAL_RADIUS_KM,l=c*c,m=d*d,n=l+EARTH_FLATTENING_SQUARED*m;g=
Math.sqrt(n);var p=h*d*c/g-a*c+e*d;if(1E-8>Math.abs(p))break;f-=p/(h*((l-m)/g-m*l*(EARTH_FLATTENING_SQUARED-1)/(h*n))+a*d+e*c)}f*=exports.RAD2DEG;g=EARTH_EQUATORIAL_RADIUS_KM/g;a=Math.abs(d)>Math.abs(c)?a/d-EARTH_FLATTENING_SQUARED*g:e/c-g}return new Observer(f,b,1E3*a)}
function terra(a,b){var c=a.latitude*exports.DEG2RAD,d=Math.sin(c);c=Math.cos(c);var e=1/Math.hypot(c,EARTH_FLATTENING*d),f=a.height/1E3,g=EARTH_EQUATORIAL_RADIUS_KM*e+f;b=(15*b+a.longitude)*exports.DEG2RAD;a=Math.sin(b);b=Math.cos(b);return{pos:[g*c*b/exports.KM_PER_AU,g*c*a/exports.KM_PER_AU,(EARTH_EQUATORIAL_RADIUS_KM*EARTH_FLATTENING_SQUARED*e+f)*d/exports.KM_PER_AU],vel:[-ANGVEL*g*c*a*86400/exports.KM_PER_AU,ANGVEL*g*c*b*86400/exports.KM_PER_AU,0]}}
function nutation(a,b,c){b=nutation_rot(b,c);return rotate(b,a)}function nutation_posvel(a,b,c){b=nutation_rot(b,c);return RotateState(b,a)}
function nutation_rot(a,b){a=e_tilt(a);var c=a.mobl*exports.DEG2RAD,d=a.tobl*exports.DEG2RAD,e=a.dpsi*ASEC2RAD;a=Math.cos(c);c=Math.sin(c);var f=Math.cos(d),g=Math.sin(d);d=Math.cos(e);var k=Math.sin(e);e=-k*a;var h=-k*c,l=k*f,m=d*a*f+c*g,n=d*c*f-a*g;k*=g;var p=d*a*g-c*f;a=d*c*g+a*f;if(b===PrecessDirection.From2000)return new RotationMatrix([[d,l,k],[e,m,p],[h,n,a]]);if(b===PrecessDirection.Into2000)return new RotationMatrix([[d,e,h],[l,m,n],[k,p,a]]);throw"Invalid precess direction";}
function gyration(a,b,c){return c===PrecessDirection.Into2000?precession(nutation(a,b,c),b,c):nutation(precession(a,b,c),b,c)}function gyration_posvel(a,b,c){return c===PrecessDirection.Into2000?precession_posvel(nutation_posvel(a,b,c),b,c):nutation_posvel(precession_posvel(a,b,c),b,c)}function geo_pos(a,b){var c=sidereal_time(a);b=terra(b,c).pos;return gyration(b,a,PrecessDirection.Into2000)}var Vector=function(a,b,c,d){this.x=a;this.y=b;this.z=c;this.t=d};
Vector.prototype.Length=function(){return Math.hypot(this.x,this.y,this.z)};exports.Vector=Vector;var StateVector=function(a,b,c,d,e,f,g){this.x=a;this.y=b;this.z=c;this.vx=d;this.vy=e;this.vz=f;this.t=g};exports.StateVector=StateVector;var Spherical=function(a,b,c){this.lat=VerifyNumber(a);this.lon=VerifyNumber(b);this.dist=VerifyNumber(c)};exports.Spherical=Spherical;var EquatorialCoordinates=function(a,b,c,d){this.ra=VerifyNumber(a);this.dec=VerifyNumber(b);this.dist=VerifyNumber(c);this.vec=d};
exports.EquatorialCoordinates=EquatorialCoordinates;function IsValidRotationArray(a){if(!(a instanceof Array)||3!==a.length)return!1;for(var b=0;3>b;++b){if(!(a[b]instanceof Array)||3!==a[b].length)return!1;for(var c=0;3>c;++c)if(!Number.isFinite(a[b][c]))return!1}return!0}var RotationMatrix=function(a){this.rot=a};exports.RotationMatrix=RotationMatrix;function MakeRotation(a){if(!IsValidRotationArray(a))throw"Argument must be a [3][3] array of numbers";return new RotationMatrix(a)}
exports.MakeRotation=MakeRotation;var HorizontalCoordinates=function(a,b,c,d){this.azimuth=VerifyNumber(a);this.altitude=VerifyNumber(b);this.ra=VerifyNumber(c);this.dec=VerifyNumber(d)};exports.HorizontalCoordinates=HorizontalCoordinates;var EclipticCoordinates=function(a,b,c){this.vec=a;this.elat=VerifyNumber(b);this.elon=VerifyNumber(c)};exports.EclipticCoordinates=EclipticCoordinates;function VectorFromArray(a,b){return new Vector(a[0],a[1],a[2],b)}
function vector2radec(a,b){b=VectorFromArray(a,b);var c=b.x*b.x+b.y*b.y,d=Math.sqrt(c+b.z*b.z);if(0===c){if(0===b.z)throw"Indeterminate sky coordinates";return new EquatorialCoordinates(0,0>b.z?-90:90,d,b)}var e=exports.RAD2HOUR*Math.atan2(b.y,b.x);0>e&&(e+=24);return new EquatorialCoordinates(e,exports.RAD2DEG*Math.atan2(a[2],Math.sqrt(c)),d,b)}function spin(a,b){var c=a*exports.DEG2RAD;a=Math.cos(c);c=Math.sin(c);return[a*b[0]+c*b[1],a*b[1]-c*b[0],b[2]]}
function Horizon(a,b,c,d,e){a=MakeTime(a);VerifyObserver(b);VerifyNumber(c);VerifyNumber(d);var f=Math.sin(b.latitude*exports.DEG2RAD),g=Math.cos(b.latitude*exports.DEG2RAD),k=Math.sin(b.longitude*exports.DEG2RAD),h=Math.cos(b.longitude*exports.DEG2RAD);b=Math.sin(d*exports.DEG2RAD);var l=Math.cos(d*exports.DEG2RAD),m=Math.sin(c*exports.HOUR2RAD),n=Math.cos(c*exports.HOUR2RAD),p=[g*h,g*k,f];f=[-f*h,-f*k,g];k=[k,-h,0];g=-15*sidereal_time(a);a=spin(g,p);p=spin(g,f);k=spin(g,k);b=[l*n,l*m,b];m=b[0]*
a[0]+b[1]*a[1]+b[2]*a[2];l=b[0]*p[0]+b[1]*p[1]+b[2]*p[2];p=b[0]*k[0]+b[1]*k[1]+b[2]*k[2];n=Math.hypot(l,p);0<n?(l=-exports.RAD2DEG*Math.atan2(p,l),0>l&&(l+=360)):l=0;m=exports.RAD2DEG*Math.atan2(n,m);n=d;if(e&&(d=m,e=Refraction(e,90-m),m-=e,0<e&&3E-4<m)){c=Math.sin(m*exports.DEG2RAD);n=Math.cos(m*exports.DEG2RAD);p=Math.sin(d*exports.DEG2RAD);d=Math.cos(d*exports.DEG2RAD);e=[];for(k=0;3>k;++k)e.push((b[k]-d*a[k])/p*c+a[k]*n);n=Math.hypot(e[0],e[1]);0<n?(c=exports.RAD2HOUR*Math.atan2(e[1],e[0]),0>
c&&(c+=24)):c=0;n=exports.RAD2DEG*Math.atan2(e[2],n)}return new HorizontalCoordinates(l,90-m,c,n)}exports.Horizon=Horizon;function VerifyObserver(a){if(!(a instanceof Observer))throw"Not an instance of the Observer class: "+a;VerifyNumber(a.latitude);VerifyNumber(a.longitude);VerifyNumber(a.height);if(-90>a.latitude||90<a.latitude)throw"Latitude "+a.latitude+" is out of range. Must be -90..+90.";return a}var Observer=function(a,b,c){this.latitude=a;this.longitude=b;this.height=c;VerifyObserver(this)};
exports.Observer=Observer;function SunPosition(a){a=MakeTime(a).AddDays(-1/exports.C_AUDAY);var b=CalcVsop(vsop.Earth,a),c=$jscomp.makeIterator(gyration([-b.x,-b.y,-b.z],a,PrecessDirection.From2000));b=c.next().value;var d=c.next().value,e=c.next().value,f=exports.DEG2RAD*e_tilt(a).tobl;c=Math.cos(f);f=Math.sin(f);a=new Vector(b,d,e,a);return RotateEquatorialToEcliptic(a,c,f)}exports.SunPosition=SunPosition;
function Equator(a,b,c,d,e){VerifyObserver(c);VerifyBoolean(d);VerifyBoolean(e);b=MakeTime(b);c=geo_pos(b,c);a=GeoVector(a,b,e);a=[a.x-c[0],a.y-c[1],a.z-c[2]];if(!d)return vector2radec(a,b);d=gyration(a,b,PrecessDirection.From2000);return vector2radec(d,b)}exports.Equator=Equator;function ObserverVector(a,b,c){a=MakeTime(a);var d=sidereal_time(a);b=terra(b,d).pos;c||(b=gyration(b,a,PrecessDirection.Into2000));return VectorFromArray(b,a)}exports.ObserverVector=ObserverVector;
function ObserverState(a,b,c){a=MakeTime(a);var d=sidereal_time(a);b=terra(b,d);b=new StateVector(b.pos[0],b.pos[1],b.pos[2],b.vel[0],b.vel[1],b.vel[2],a);return c?b:gyration_posvel(b,a,PrecessDirection.Into2000)}exports.ObserverState=ObserverState;function VectorObserver(a,b){var c=sidereal_time(a.t),d=[a.x,a.y,a.z];b||(d=precession(d,a.t,PrecessDirection.From2000),d=nutation(d,a.t,PrecessDirection.From2000));return inverse_terra(d,c)}exports.VectorObserver=VectorObserver;
function ObserverGravity(a,b){a=Math.sin(a*exports.DEG2RAD);a*=a;return 9.7803253359*(1+.00193185265241*a)/Math.sqrt(1-.00669437999013*a)*(1-(3.15704E-7-2.10269E-9*a)*b+7.37452E-14*b*b)}exports.ObserverGravity=ObserverGravity;function RotateEquatorialToEcliptic(a,b,c){var d=a.x,e=a.y*b+a.z*c;c=-a.y*c+a.z*b;var f=Math.hypot(d,e);b=0;0<f&&(b=exports.RAD2DEG*Math.atan2(e,d),0>b&&(b+=360));f=exports.RAD2DEG*Math.atan2(c,f);a=new Vector(d,e,c,a.t);return new EclipticCoordinates(a,f,b)}
function Ecliptic(a){var b=e_tilt(a.t),c=precession([a.x,a.y,a.z],a.t,PrecessDirection.From2000),d=$jscomp.makeIterator(nutation(c,a.t,PrecessDirection.From2000));c=d.next().value;var e=d.next().value;d=d.next().value;a=new Vector(c,e,d,a.t);b=b.tobl*exports.DEG2RAD;return RotateEquatorialToEcliptic(a,Math.cos(b),Math.sin(b))}exports.Ecliptic=Ecliptic;
function GeoMoon(a){a=MakeTime(a);var b=CalcMoon(a),c=b.distance_au*Math.cos(b.geo_eclip_lat);b=ecl2equ_vec(a,[c*Math.cos(b.geo_eclip_lon),c*Math.sin(b.geo_eclip_lon),b.distance_au*Math.sin(b.geo_eclip_lat)]);b=precession(b,a,PrecessDirection.Into2000);return new Vector(b[0],b[1],b[2],a)}exports.GeoMoon=GeoMoon;
function EclipticGeoMoon(a){var b=MakeTime(a);a=CalcMoon(b);var c=a.distance_au*Math.cos(a.geo_eclip_lat),d=[c*Math.cos(a.geo_eclip_lon),c*Math.sin(a.geo_eclip_lon),a.distance_au*Math.sin(a.geo_eclip_lat)];c=e_tilt(b);d=obl_ecl2equ_vec(c.mobl,d);d=nutation(d,b,PrecessDirection.From2000);b=VectorFromArray(d,b);c=c.tobl*exports.DEG2RAD;b=RotateEquatorialToEcliptic(b,Math.cos(c),Math.sin(c));return new Spherical(b.elat,b.elon,a.distance_au)}exports.EclipticGeoMoon=EclipticGeoMoon;
function GeoMoonState(a){a=MakeTime(a);var b=a.AddDays(-1E-5),c=a.AddDays(1E-5);b=GeoMoon(b);c=GeoMoon(c);return new StateVector((b.x+c.x)/2,(b.y+c.y)/2,(b.z+c.z)/2,(c.x-b.x)/2E-5,(c.y-b.y)/2E-5,(c.z-b.z)/2E-5,a)}exports.GeoMoonState=GeoMoonState;function GeoEmbState(a){a=MakeTime(a);var b=GeoMoonState(a),c=1+EARTH_MOON_MASS_RATIO;return new StateVector(b.x/c,b.y/c,b.z/c,b.vx/c,b.vy/c,b.vz/c,a)}exports.GeoEmbState=GeoEmbState;
function VsopFormula(a,b,c){var d=1,e=0;a=$jscomp.makeIterator(a);for(var f=a.next();!f.done;f=a.next()){var g=0;f=$jscomp.makeIterator(f.value);for(var k=f.next();!k.done;k=f.next()){var h=$jscomp.makeIterator(k.value);k=h.next().value;var l=h.next().value;h=h.next().value;g+=k*Math.cos(l+b*h)}g*=d;c&&(g%=PI2);e+=g;d*=b}return e}
function VsopDeriv(a,b){var c=1,d=0,e=0,f=0;a=$jscomp.makeIterator(a);for(var g=a.next();!g.done;g=a.next()){var k=0,h=0;g=$jscomp.makeIterator(g.value);for(var l=g.next();!l.done;l=g.next()){var m=$jscomp.makeIterator(l.value);l=m.next().value;var n=m.next().value;m=m.next().value;n+=b*m;k+=l*m*Math.sin(n);0<f&&(h+=l*Math.cos(n))}e+=f*d*h-c*k;d=c;c*=b;++f}return e}var DAYS_PER_MILLENNIUM=365250,LON_INDEX=0,LAT_INDEX=1,RAD_INDEX=2;
function VsopRotate(a){return new TerseVector(a[0]+4.4036E-7*a[1]-1.90919E-7*a[2],-4.79966E-7*a[0]+.917482137087*a[1]-.397776982902*a[2],.397776982902*a[1]+.917482137087*a[2])}function VsopSphereToRect(a,b,c){var d=c*Math.cos(b);return[d*Math.cos(a),d*Math.sin(a),c*Math.sin(b)]}function CalcVsop(a,b){var c=b.tt/DAYS_PER_MILLENNIUM,d=VsopFormula(a[LON_INDEX],c,!0),e=VsopFormula(a[LAT_INDEX],c,!1);a=VsopFormula(a[RAD_INDEX],c,!1);d=VsopSphereToRect(d,e,a);return VsopRotate(d).ToAstroVector(b)}
function CalcVsopPosVel(a,b){var c=b/DAYS_PER_MILLENNIUM,d=VsopFormula(a[LON_INDEX],c,!0),e=VsopFormula(a[LAT_INDEX],c,!1),f=VsopFormula(a[RAD_INDEX],c,!1),g=VsopDeriv(a[LON_INDEX],c),k=VsopDeriv(a[LAT_INDEX],c);c=VsopDeriv(a[RAD_INDEX],c);var h=Math.cos(d),l=Math.sin(d),m=Math.cos(e),n=Math.sin(e);a=+(c*m*h)-f*n*h*k-f*m*l*g;g=+(c*m*l)-f*n*l*k+f*m*h*g;k=+(c*n)+f*m*k;d=VsopSphereToRect(d,e,f);e=[a/DAYS_PER_MILLENNIUM,g/DAYS_PER_MILLENNIUM,k/DAYS_PER_MILLENNIUM];d=VsopRotate(d);e=VsopRotate(e);return new body_state_t(b,
d,e)}function AdjustBarycenter(a,b,c,d){d/=d+SUN_GM;b=CalcVsop(vsop[c],b);a.x+=d*b.x;a.y+=d*b.y;a.z+=d*b.z}function CalcSolarSystemBarycenter(a){var b=new Vector(0,0,0,a);AdjustBarycenter(b,a,Body.Jupiter,JUPITER_GM);AdjustBarycenter(b,a,Body.Saturn,SATURN_GM);AdjustBarycenter(b,a,Body.Uranus,URANUS_GM);AdjustBarycenter(b,a,Body.Neptune,NEPTUNE_GM);return b}
var PLUTO_NUM_STATES=51,PLUTO_TIME_STEP=29200,PLUTO_DT=146,PLUTO_NSTEPS=201,PlutoStateTable=[[-73E4,[-26.118207232108,-14.376168177825,3.384402515299],[.0016339372163656,-.0027861699588508,-.0013585880229445]],[-700800,[41.974905202127,-.448502952929,-12.770351505989],[7.3458569351457E-4,.0022785014891658,4.8619778602049E-4]],[-671600,[14.706930780744,44.269110540027,9.353698474772],[-.00210001479998,2.2295915939915E-4,7.0143443551414E-4]],[-642400,[-29.441003929957,-6.43016153057,6.858481011305],
[8.4495803960544E-4,-.0030783914758711,-.0012106305981192]],[-613200,[39.444396946234,-6.557989760571,-13.913760296463],[.0011480029005873,.0022400006880665,3.5168075922288E-4]],[-584E3,[20.2303809507,43.266966657189,7.382966091923],[-.0019754081700585,5.3457141292226E-4,7.5929169129793E-4]],[-554800,[-30.65832536462,2.093818874552,9.880531138071],[6.1010603013347E-5,-.0031326500935382,-9.9346125151067E-4]],[-525600,[35.737703251673,-12.587706024764,-14.677847247563],[.0015802939375649,.0021347678412429,
1.9074436384343E-4]],[-496400,[25.466295188546,41.367478338417,5.216476873382],[-.0018054401046468,8.328308359951E-4,8.0260156912107E-4]],[-467200,[-29.847174904071,10.636426313081,12.297904180106],[-6.3257063052907E-4,-.0029969577578221,-7.4476074151596E-4]],[-438E3,[30.774692107687,-18.236637015304,-14.945535879896],[.0020113162005465,.0019353827024189,-2.0937793168297E-6]],[-408800,[30.243153324028,38.656267888503,2.938501750218],[-.0016052508674468,.0011183495337525,8.3333973416824E-4]],[-379600,
[-27.288984772533,18.643162147874,14.023633623329],[-.0011856388898191,-.0027170609282181,-4.9015526126399E-4]],[-350400,[24.519605196774,-23.245756064727,-14.626862367368],[.0024322321483154,.0016062008146048,-2.3369181613312E-4]],[-321200,[34.505274805875,35.125338586954,.557361475637],[-.0013824391637782,.0013833397561817,8.4823598806262E-4]],[-292E3,[-23.275363915119,25.818514298769,15.055381588598],[-.0016062295460975,-.0023395961498533,-2.4377362639479E-4]],[-262800,[17.050384798092,-27.180376290126,
-13.608963321694],[.0028175521080578,.0011358749093955,-4.9548725258825E-4]],[-233600,[38.093671910285,30.880588383337,-1.843688067413],[-.0011317697153459,.0016128814698472,8.4177586176055E-4]],[-204400,[-18.197852930878,31.932869934309,15.438294826279],[-.0019117272501813,-.0019146495909842,-1.9657304369835E-5]],[-175200,[8.528924039997,-29.618422200048,-11.805400994258],[.0031034370787005,5.139363329243E-4,-7.7293066202546E-4]],[-146E3,[40.94685725864,25.904973592021,-4.256336240499],[-8.3652705194051E-4,
.0018129497136404,8.156422827306E-4]],[-116800,[-12.326958895325,36.881883446292,15.217158258711],[-.0021166103705038,-.001481442003599,1.7401209844705E-4]],[-87600,[-.633258375909,-30.018759794709,-9.17193287495],[.0032016994581737,-2.5279858672148E-4,-.0010411088271861]],[-58400,[42.936048423883,20.344685584452,-6.588027007912],[-5.0525450073192E-4,.0019910074335507,7.7440196540269E-4]],[-29200,[-5.975910552974,40.61180995846,14.470131723673],[-.0022184202156107,-.0010562361130164,3.3652250216211E-4]],
[0,[-9.875369580774,-27.978926224737,-5.753711824704],[.0030287533248818,-.0011276087003636,-.0012651326732361]],[29200,[43.958831986165,14.214147973292,-8.808306227163],[-1.4717608981871E-4,.0021404187242141,7.1486567806614E-4]],[58400,[.67813676352,43.094461639362,13.243238780721],[-.0022358226110718,-6.3233636090933E-4,4.7664798895648E-4]],[87600,[-18.282602096834,-23.30503958666,-1.766620508028],[.0025567245263557,-.0019902940754171,-.0013943491701082]],[116800,[43.873338744526,7.700705617215,
-10.814273666425],[2.3174803055677E-4,.0022402163127924,6.2988756452032E-4]],[146E3,[7.392949027906,44.382678951534,11.629500214854],[-.002193281545383,-2.1751799585364E-4,5.9556516201114E-4]],[175200,[-24.981690229261,-16.204012851426,2.466457544298],[.001819398914958,-.0026765419531201,-.0013848283502247]],[204400,[42.530187039511,.845935508021,-12.554907527683],[6.5059779150669E-4,.0022725657282262,5.1133743202822E-4]],[233600,[13.999526486822,44.462363044894,9.669418486465],[-.0021079296569252,
1.7533423831993E-4,6.9128485798076E-4]],[262800,[-29.184024803031,-7.371243995762,6.493275957928],[9.3581363109681E-4,-.0030610357109184,-.0012364201089345]],[292E3,[39.831980671753,-6.078405766765,-13.909815358656],[.0011117769689167,.0022362097830152,3.6230548231153E-4]],[321200,[20.294955108476,43.417190420251,7.450091985932],[-.0019742157451535,5.3102050468554E-4,7.5938408813008E-4]],[350400,[-30.66999230216,2.318743558955,9.973480913858],[4.5605107450676E-5,-.0031308219926928,-9.9066533301924E-4]],
[379600,[35.626122155983,-12.897647509224,-14.777586508444],[.0016015684949743,.0021171931182284,1.8002516202204E-4]],[408800,[26.133186148561,41.232139187599,5.00640132622],[-.0017857704419579,8.6046232702817E-4,8.0614690298954E-4]],[438E3,[-29.57674022923,11.863535943587,12.631323039872],[-7.2292830060955E-4,-.0029587820140709,-7.08242964503E-4]],[467200,[29.910805787391,-19.159019294,-15.013363865194],[.0020871080437997,.0018848372554514,-3.8528655083926E-5]],[496400,[31.375957451819,38.050372720763,
2.433138343754],[-.0015546055556611,.0011699815465629,8.3565439266001E-4]],[525600,[-26.360071336928,20.662505904952,14.414696258958],[-.0013142373118349,-.0026236647854842,-4.2542017598193E-4]],[554800,[22.599441488648,-24.508879898306,-14.484045731468],[.0025454108304806,.0014917058755191,-3.0243665086079E-4]],[584E3,[35.877864013014,33.894226366071,-.224524636277],[-.0012941245730845,.0014560427668319,8.4762160640137E-4]],[613200,[-21.538149762417,28.204068269761,15.321973799534],[-.001731211740901,
-.0021939631314577,-1.631691327518E-4]],[642400,[13.971521374415,-28.339941764789,-13.083792871886],[.0029334630526035,9.1860931752944E-4,-5.9939422488627E-4]],[671600,[39.526942044143,28.93989736011,-2.872799527539],[-.0010068481658095,.001702113288809,8.3578230511981E-4]],[700800,[-15.576200701394,34.399412961275,15.466033737854],[-.0020098814612884,-.0017191109825989,7.0414782780416E-5]],[73E4,[4.24325283709,-30.118201690825,-10.707441231349],[.0031725847067411,1.609846120227E-4,-9.0672150593868E-4]]],
TerseVector=function(a,b,c){this.x=a;this.y=b;this.z=c};TerseVector.prototype.clone=function(){return new TerseVector(this.x,this.y,this.z)};TerseVector.prototype.ToAstroVector=function(a){return new Vector(this.x,this.y,this.z,a)};TerseVector.zero=function(){return new TerseVector(0,0,0)};TerseVector.prototype.quadrature=function(){return this.x*this.x+this.y*this.y+this.z*this.z};TerseVector.prototype.add=function(a){return new TerseVector(this.x+a.x,this.y+a.y,this.z+a.z)};
TerseVector.prototype.sub=function(a){return new TerseVector(this.x-a.x,this.y-a.y,this.z-a.z)};TerseVector.prototype.incr=function(a){this.x+=a.x;this.y+=a.y;this.z+=a.z};TerseVector.prototype.decr=function(a){this.x-=a.x;this.y-=a.y;this.z-=a.z};TerseVector.prototype.mul=function(a){return new TerseVector(a*this.x,a*this.y,a*this.z)};TerseVector.prototype.div=function(a){return new TerseVector(this.x/a,this.y/a,this.z/a)};
TerseVector.prototype.mean=function(a){return new TerseVector((this.x+a.x)/2,(this.y+a.y)/2,(this.z+a.z)/2)};TerseVector.prototype.neg=function(){return new TerseVector(-this.x,-this.y,-this.z)};var body_state_t=function(a,b,c){this.tt=a;this.r=b;this.v=c};body_state_t.prototype.clone=function(){return new body_state_t(this.tt,this.r,this.v)};body_state_t.prototype.sub=function(a){return new body_state_t(this.tt,this.r.sub(a.r),this.v.sub(a.v))};
function BodyStateFromTable(a){var b=$jscomp.makeIterator(a);a=b.next().value;var c=$jscomp.makeIterator(b.next().value),d=c.next().value,e=c.next().value;c=c.next().value;var f=$jscomp.makeIterator(b.next().value);b=f.next().value;var g=f.next().value;f=f.next().value;return new body_state_t(a,new TerseVector(d,e,c),new TerseVector(b,g,f))}function AdjustBarycenterPosVel(a,b,c,d){d/=d+SUN_GM;b=CalcVsopPosVel(vsop[c],b);a.r.incr(b.r.mul(d));a.v.incr(b.v.mul(d));return b}
function AccelerationIncrement(a,b,c){a=c.sub(a);c=a.quadrature();return a.mul(b/(c*Math.sqrt(c)))}
var major_bodies_t=function(a){var b=new body_state_t(a,new TerseVector(0,0,0),new TerseVector(0,0,0));this.Jupiter=AdjustBarycenterPosVel(b,a,Body.Jupiter,JUPITER_GM);this.Saturn=AdjustBarycenterPosVel(b,a,Body.Saturn,SATURN_GM);this.Uranus=AdjustBarycenterPosVel(b,a,Body.Uranus,URANUS_GM);this.Neptune=AdjustBarycenterPosVel(b,a,Body.Neptune,NEPTUNE_GM);this.Jupiter.r.decr(b.r);this.Jupiter.v.decr(b.v);this.Saturn.r.decr(b.r);this.Saturn.v.decr(b.v);this.Uranus.r.decr(b.r);this.Uranus.v.decr(b.v);
this.Neptune.r.decr(b.r);this.Neptune.v.decr(b.v);this.Sun=new body_state_t(a,b.r.mul(-1),b.v.mul(-1))};major_bodies_t.prototype.Acceleration=function(a){var b=AccelerationIncrement(a,SUN_GM,this.Sun.r);b.incr(AccelerationIncrement(a,JUPITER_GM,this.Jupiter.r));b.incr(AccelerationIncrement(a,SATURN_GM,this.Saturn.r));b.incr(AccelerationIncrement(a,URANUS_GM,this.Uranus.r));b.incr(AccelerationIncrement(a,NEPTUNE_GM,this.Neptune.r));return b};
var body_grav_calc_t=function(a,b,c,d){this.tt=a;this.r=b;this.v=c;this.a=d};body_grav_calc_t.prototype.clone=function(){return new body_grav_calc_t(this.tt,this.r.clone(),this.v.clone(),this.a.clone())};var grav_sim_t=function(a,b){this.bary=a;this.grav=b};function UpdatePosition(a,b,c,d){return new TerseVector(b.x+a*(c.x+a*d.x/2),b.y+a*(c.y+a*d.y/2),b.z+a*(c.z+a*d.z/2))}function UpdateVelocity(a,b,c){return new TerseVector(b.x+a*c.x,b.y+a*c.y,b.z+a*c.z)}
function GravSim(a,b){var c=a-b.tt,d=new major_bodies_t(a),e=UpdatePosition(c,b.r,b.v,b.a),f=d.Acceleration(e).mean(b.a);e=UpdatePosition(c,b.r,b.v,f);b=b.v.add(f.mul(c));c=d.Acceleration(e);a=new body_grav_calc_t(a,e,b,c);return new grav_sim_t(d,a)}var pluto_cache=[];function ClampIndex(a,b){a=Math.floor(a);return 0>a?0:a>=b?b-1:a}
function GravFromState(a){var b=BodyStateFromTable(a);a=new major_bodies_t(b.tt);var c=b.r.add(a.Sun.r),d=b.v.add(a.Sun.v),e=a.Acceleration(c);b=new body_grav_calc_t(b.tt,c,d,e);return new grav_sim_t(a,b)}
function GetSegment(a,b){var c=PlutoStateTable[0][0];if(b<c||b>PlutoStateTable[PLUTO_NUM_STATES-1][0])return null;b=ClampIndex((b-c)/PLUTO_TIME_STEP,PLUTO_NUM_STATES-1);if(!a[b]){c=a[b]=[];c[0]=GravFromState(PlutoStateTable[b]).grav;c[PLUTO_NSTEPS-1]=GravFromState(PlutoStateTable[b+1]).grav;var d,e=c[0].tt;for(d=1;d<PLUTO_NSTEPS-1;++d)c[d]=GravSim(e+=PLUTO_DT,c[d-1]).grav;e=c[PLUTO_NSTEPS-1].tt;var f=[];f[PLUTO_NSTEPS-1]=c[PLUTO_NSTEPS-1];for(d=PLUTO_NSTEPS-2;0<d;--d)f[d]=GravSim(e-=PLUTO_DT,f[d+
1]).grav;for(d=PLUTO_NSTEPS-2;0<d;--d)e=d/(PLUTO_NSTEPS-1),c[d].r=c[d].r.mul(1-e).add(f[d].r.mul(e)),c[d].v=c[d].v.mul(1-e).add(f[d].v.mul(e)),c[d].a=c[d].a.mul(1-e).add(f[d].a.mul(e))}return a[b]}function CalcPlutoOneWay(a,b,c){a=GravFromState(a);for(var d=Math.ceil((b-a.grav.tt)/c),e=0;e<d;++e)a=GravSim(e+1===d?b:a.grav.tt+c,a.grav);return a}
function CalcPluto(a,b){var c;if(c=GetSegment(pluto_cache,a.tt)){var d=ClampIndex((a.tt-c[0].tt)/PLUTO_DT,PLUTO_NSTEPS-1);var e=c[d];var f=c[d+1],g=e.a.mean(f.a);d=UpdatePosition(a.tt-e.tt,e.r,e.v,g);c=UpdateVelocity(a.tt-e.tt,e.v,g);var k=UpdatePosition(a.tt-f.tt,f.r,f.v,g);f=UpdateVelocity(a.tt-f.tt,f.v,g);g=(a.tt-e.tt)/PLUTO_DT;e=d.mul(1-g).add(k.mul(g));c=c.mul(1-g).add(f.mul(g))}else{var h=a.tt<PlutoStateTable[0][0]?CalcPlutoOneWay(PlutoStateTable[0],a.tt,-PLUTO_DT):CalcPlutoOneWay(PlutoStateTable[PLUTO_NUM_STATES-
1],a.tt,+PLUTO_DT);e=h.grav.r;c=h.grav.v;h=h.bary}b&&(h||(h=new major_bodies_t(a.tt)),e=e.sub(h.Sun.r),c=c.sub(h.Sun.v));return new StateVector(e.x,e.y,e.z,c.x,c.y,c.z,a)}
var Rotation_JUP_EQJ=new RotationMatrix([[.999432765338654,-.0336771074697641,0],[.0303959428906285,.902057912352809,.430543388542295],[-.0144994559663353,-.430299169409101,.902569881273754]]),JupiterMoonModel=[{mu:2.82489428433814E-7,al:[1.446213296021224,3.5515522861824],a:[[.0028210960212903,0,0]],l:[[-1.925258348666E-4,4.9369589722645,.01358483658305],[-9.70803596076E-5,4.3188796477322,.01303413843243],[-8.988174165E-5,1.9080016428617,.00305064867158],[-5.53101050262E-5,1.4936156681569,.01293892891155]],
z:[[.0041510849668155,4.089939635545,-.01290686414666],[6.260521444113E-4,1.446188898627,3.5515522949802],[3.52747346169E-5,2.1256287034578,1.2727416567E-4]],zeta:[[3.142172466014E-4,2.7964219722923,-.002315096098],[9.04169207946E-5,1.0477061879627,-5.6920638196E-4]]},{mu:2.82483274392893E-7,al:[-.3735263437471362,1.76932271112347],a:[[.0044871037804314,0,0],[4.324367498E-7,1.819645606291,1.7822295777568]],l:[[8.576433172936E-4,4.3188693178264,.01303413830805],[4.549582875086E-4,1.4936531751079,.01293892881962],
[3.248939825174E-4,1.8196494533458,1.7822295777568],[-3.074250079334E-4,4.9377037005911,.01358483286724],[1.982386144784E-4,1.907986905476,.00305101212869],[1.834063551804E-4,2.1402853388529,.00145009789338],[-1.434383188452E-4,5.622214036663,.89111478887838],[-7.71939140944E-5,4.300272437235,2.6733443704266]],z:[[-.0093589104136341,4.0899396509039,-.01290686414666],[2.988994545555E-4,5.9097265185595,1.7693227079462],[2.13903639035E-4,2.1256289300016,1.2727418407E-4],[1.980963564781E-4,2.743516829265,
6.7797343009E-4],[1.210388158965E-4,5.5839943711203,3.20566149E-5],[8.37042048393E-5,1.6094538368039,-.90402165808846],[8.23525166369E-5,1.4461887708689,3.5515522949802]],zeta:[[.0040404917832303,1.0477063169425,-5.692064054E-4],[2.200421034564E-4,3.3368857864364,-1.2491307307E-4],[1.662544744719E-4,2.4134862374711,0],[5.90282470983E-5,5.9719930968366,-3.056160225E-5]]},{mu:2.82498184184723E-7,al:[.2874089391143348,.878207923589328],a:[[.0071566594572575,0,0],[1.393029911E-6,1.1586745884981,2.6733443704266]],
l:[[2.310797886226E-4,2.1402987195942,.00145009784384],[-1.828635964118E-4,4.3188672736968,.01303413828263],[1.512378778204E-4,4.9373102372298,.01358483481252],[-1.163720969778E-4,4.300265986149,2.6733443704266],[-9.55478069846E-5,1.4936612842567,.01293892879857],[8.15246854464E-5,5.6222137132535,.89111478887838],[-8.01219679602E-5,1.2995922951532,1.0034433456729],[-6.07017260182E-5,.64978769669238,.50172167043264]],z:[[.0014289811307319,2.1256295942739,1.2727413029E-4],[7.71093122676E-4,5.5836330003496,
3.20643411E-5],[5.925911780766E-4,4.0899396636448,-.01290686414666],[2.045597496146E-4,5.2713683670372,-.12523544076106],[1.785118648258E-4,.28743156721063,.8782079244252],[1.131999784893E-4,1.4462127277818,3.5515522949802],[-6.5877816921E-5,2.2702423990985,-1.7951364394537],[4.97058888328E-5,5.9096792204858,1.7693227129285]],zeta:[[.0015932721570848,3.3368862796665,-1.2491307058E-4],[8.533093128905E-4,2.4133881688166,0],[3.513347911037E-4,5.9720789850127,-3.056101771E-5],[-1.441929255483E-4,1.0477061764435,
-5.6920632124E-4]]},{mu:2.82492144889909E-7,al:[-.3620341291375704,.376486233433828],a:[[.0125879701715314,0,0],[3.595204947E-6,.64965776007116,.50172168165034],[2.7580210652E-6,1.808423578151,3.1750660413359]],l:[[5.586040123824E-4,2.1404207189815,.00145009793231],[-3.805813868176E-4,2.7358844897853,2.972965062E-5],[2.205152863262E-4,.649796525964,.5017216724358],[1.877895151158E-4,1.8084787604005,3.1750660413359],[7.66916975242E-5,6.2720114319755,1.3928364636651],[7.47056855106E-5,1.2995916202344,
1.0034433456729]],z:[[.0073755808467977,5.5836071576084,3.206509914E-5],[2.065924169942E-4,5.9209831565786,.37648624194703],[1.589869764021E-4,.28744006242623,.8782079244252],[-1.561131605348E-4,2.1257397865089,1.2727441285E-4],[1.486043380971E-4,1.4462134301023,3.5515522949802],[6.35073108731E-5,5.9096803285954,1.7693227129285],[5.99351698525E-5,4.1125517584798,-2.7985797954589],[5.40660842731E-5,5.5390350845569,.00286834082283],[-4.89596900866E-5,4.6218149483338,-.62695712529519]],zeta:[[.0038422977898495,
2.4133922085557,0],[.0022453891791894,5.9721736773277,-3.056125525E-5],[-2.604479450559E-4,3.3368746306409,-1.2491309972E-4],[3.3211214323E-5,5.5604137742337,.00290037688507]]}],JupiterMoonsInfo=function(a,b,c,d){this.io=a;this.europa=b;this.ganymede=c;this.callisto=d};exports.JupiterMoonsInfo=JupiterMoonsInfo;
function JupiterMoon_elem2pv(a,b,c){var d=c[0],e=c[1],f=c[2],g=c[3],k=c[4];c=c[5];var h=Math.sqrt(b/(d*d*d));b=e+f*Math.sin(e)-g*Math.cos(e);do{var l=Math.cos(b);var m=Math.sin(b);l=(e-b+f*m-g*l)/(1-f*l-g*m);b+=l}while(1E-12<=Math.abs(l));l=Math.cos(b);m=Math.sin(b);b=g*l-f*m;var n=-f*l-g*m,p=1/(1+n),r=1/(1+Math.sqrt(1-f*f-g*g));e=d*(l-f-r*g*b);b=d*(m-g+r*f*b);g=h*p*d*(-m-r*g*n);d=h*p*d*(+l+r*f*n);f=2*Math.sqrt(1-k*k-c*c);h=1-2*c*c;l=1-2*k*k;m=2*c*k;return new StateVector(e*h+b*m,e*m+b*l,(k*b-e*c)*
f,g*h+d*m,g*m+d*l,(k*d-g*c)*f,a)}
function CalcJupiterMoon(a,b){for(var c=a.tt+18262.5,d=[0,b.al[0]+c*b.al[1],0,0,0,0],e=$jscomp.makeIterator(b.a),f=e.next();!f.done;f=e.next()){var g=$jscomp.makeIterator(f.value);f=g.next().value;var k=g.next().value;g=g.next().value;d[0]+=f*Math.cos(k+c*g)}e=$jscomp.makeIterator(b.l);for(f=e.next();!f.done;f=e.next())g=$jscomp.makeIterator(f.value),f=g.next().value,k=g.next().value,g=g.next().value,d[1]+=f*Math.sin(k+c*g);d[1]%=PI2;0>d[1]&&(d[1]+=PI2);e=$jscomp.makeIterator(b.z);for(f=e.next();!f.done;f=
e.next())g=$jscomp.makeIterator(f.value),f=g.next().value,k=g.next().value,g=g.next().value,k+=c*g,d[2]+=f*Math.cos(k),d[3]+=f*Math.sin(k);e=$jscomp.makeIterator(b.zeta);for(f=e.next();!f.done;f=e.next())g=$jscomp.makeIterator(f.value),f=g.next().value,k=g.next().value,g=g.next().value,k+=c*g,d[4]+=f*Math.cos(k),d[5]+=f*Math.sin(k);a=JupiterMoon_elem2pv(a,b.mu,d);return RotateState(Rotation_JUP_EQJ,a)}
function JupiterMoons(a){a=new AstroTime(a);return new JupiterMoonsInfo(CalcJupiterMoon(a,JupiterMoonModel[0]),CalcJupiterMoon(a,JupiterMoonModel[1]),CalcJupiterMoon(a,JupiterMoonModel[2]),CalcJupiterMoon(a,JupiterMoonModel[3]))}exports.JupiterMoons=JupiterMoons;
function HelioVector(a,b){b=MakeTime(b);if(a in vsop)return CalcVsop(vsop[a],b);if(a===Body.Pluto)return a=CalcPluto(b,!0),new Vector(a.x,a.y,a.z,b);if(a===Body.Sun)return new Vector(0,0,0,b);if(a===Body.Moon){a=CalcVsop(vsop.Earth,b);var c=GeoMoon(b);return new Vector(a.x+c.x,a.y+c.y,a.z+c.z,b)}if(a===Body.EMB){a=CalcVsop(vsop.Earth,b);c=GeoMoon(b);var d=1+EARTH_MOON_MASS_RATIO;return new Vector(a.x+c.x/d,a.y+c.y/d,a.z+c.z/d,b)}if(a===Body.SSB)return CalcSolarSystemBarycenter(b);if(c=UserDefinedStar(a))return a=
new Spherical(c.dec,15*c.ra,c.dist),VectorFromSphere(a,b);throw'HelioVector: Unknown body "'+a+'"';}exports.HelioVector=HelioVector;function HelioDistance(a,b){var c=UserDefinedStar(a);if(c)return c.dist;b=MakeTime(b);return a in vsop?VsopFormula(vsop[a][RAD_INDEX],b.tt/DAYS_PER_MILLENNIUM,!1):HelioVector(a,b).Length()}exports.HelioDistance=HelioDistance;
function CorrectLightTravel(a,b){for(var c=b,d=0,e=0;10>e;++e){var f=a(c);d=f.Length()/exports.C_AUDAY;if(1<d)throw"Object is too distant for light-travel solver.";var g=b.AddDays(-d);d=Math.abs(g.tt-c.tt);if(1E-9>d)return f;c=g}throw"Light-travel time solver did not converge: dt = "+d;}exports.CorrectLightTravel=CorrectLightTravel;var BodyPosition=function(a,b,c,d){this.observerBody=a;this.targetBody=b;this.aberration=c;this.observerPos=d};
BodyPosition.prototype.Position=function(a){this.aberration&&(this.observerPos=HelioVector(this.observerBody,a));var b=HelioVector(this.targetBody,a);return new Vector(b.x-this.observerPos.x,b.y-this.observerPos.y,b.z-this.observerPos.z,a)};
function BackdatePosition(a,b,c,d){VerifyBoolean(d);a=MakeTime(a);if(UserDefinedStar(c)){c=HelioVector(c,a);if(d)return b=HelioState(b,a),d=new Vector(c.x-b.x,c.y-b.y,c.z-b.z,a),c=exports.C_AUDAY/d.Length(),new Vector(d.x+b.vx/c,d.y+b.vy/c,d.z+b.vz/c,a);b=HelioVector(b,a);return new Vector(c.x-b.x,c.y-b.y,c.z-b.z,a)}var e=d?new Vector(0,0,0,a):HelioVector(b,a);var f=new BodyPosition(b,c,d,e);return CorrectLightTravel(function(g){return f.Position(g)},a)}exports.BackdatePosition=BackdatePosition;
function GeoVector(a,b,c){VerifyBoolean(c);b=MakeTime(b);switch(a){case Body.Earth:return new Vector(0,0,0,b);case Body.Moon:return GeoMoon(b);default:return a=BackdatePosition(b,Body.Earth,a,c),a.t=b,a}}exports.GeoVector=GeoVector;function ExportState(a,b){return new StateVector(a.r.x,a.r.y,a.r.z,a.v.x,a.v.y,a.v.z,b)}
function BaryState(a,b){b=MakeTime(b);if(a===Body.SSB)return new StateVector(0,0,0,0,0,0,b);if(a===Body.Pluto)return CalcPluto(b,!1);var c=new major_bodies_t(b.tt);switch(a){case Body.Sun:return ExportState(c.Sun,b);case Body.Jupiter:return ExportState(c.Jupiter,b);case Body.Saturn:return ExportState(c.Saturn,b);case Body.Uranus:return ExportState(c.Uranus,b);case Body.Neptune:return ExportState(c.Neptune,b);case Body.Moon:case Body.EMB:var d=CalcVsopPosVel(vsop[Body.Earth],b.tt);a=a===Body.Moon?
GeoMoonState(b):GeoEmbState(b);return new StateVector(a.x+c.Sun.r.x+d.r.x,a.y+c.Sun.r.y+d.r.y,a.z+c.Sun.r.z+d.r.z,a.vx+c.Sun.v.x+d.v.x,a.vy+c.Sun.v.y+d.v.y,a.vz+c.Sun.v.z+d.v.z,b)}if(a in vsop)return a=CalcVsopPosVel(vsop[a],b.tt),new StateVector(c.Sun.r.x+a.r.x,c.Sun.r.y+a.r.y,c.Sun.r.z+a.r.z,c.Sun.v.x+a.v.x,c.Sun.v.y+a.v.y,c.Sun.v.z+a.v.z,b);throw'BaryState: Unsupported body "'+a+'"';}exports.BaryState=BaryState;
function HelioState(a,b){b=MakeTime(b);switch(a){case Body.Sun:return new StateVector(0,0,0,0,0,0,b);case Body.SSB:return a=new major_bodies_t(b.tt),new StateVector(-a.Sun.r.x,-a.Sun.r.y,-a.Sun.r.z,-a.Sun.v.x,-a.Sun.v.y,-a.Sun.v.z,b);case Body.Mercury:case Body.Venus:case Body.Earth:case Body.Mars:case Body.Jupiter:case Body.Saturn:case Body.Uranus:case Body.Neptune:return a=CalcVsopPosVel(vsop[a],b.tt),ExportState(a,b);case Body.Pluto:return CalcPluto(b,!0);case Body.Moon:case Body.EMB:var c=CalcVsopPosVel(vsop.Earth,
b.tt);a=a==Body.Moon?GeoMoonState(b):GeoEmbState(b);return new StateVector(a.x+c.r.x,a.y+c.r.y,a.z+c.r.z,a.vx+c.v.x,a.vy+c.v.y,a.vz+c.v.z,b);default:if(UserDefinedStar(a))return a=HelioVector(a,b),new StateVector(a.x,a.y,a.z,0,0,0,b);throw'HelioState: Unsupported body "'+a+'"';}}exports.HelioState=HelioState;
function QuadInterp(a,b,c,d,e){var f=(e+c)/2-d;c=(e-c)/2;if(0==f){if(0==c)return null;d=-d/c;if(-1>d||1<d)return null}else{d=c*c-4*f*d;if(0>=d)return null;e=Math.sqrt(d);d=(-c+e)/(2*f);e=(-c-e)/(2*f);if(-1<=d&&1>=d){if(-1<=e&&1>=e)return null}else if(-1<=e&&1>=e)d=e;else return null}return{t:a+d*b,df_dt:(2*f*d+c)/b}}
function Search(a,b,c,d){var e=VerifyNumber(d&&d.dt_tolerance_seconds||1);e=Math.abs(e/SECONDS_PER_DAY);var f=d&&d.init_f1||a(b),g=d&&d.init_f2||a(c),k=NaN,h=0;d=d&&d.iter_limit||20;for(var l=!0;;){if(++h>d)throw"Excessive iteration in Search()";var m=InterpolateTime(b,c,.5),n=m.ut-b.ut;if(Math.abs(n)<e)return m;l?k=a(m):l=!0;var p=QuadInterp(m.ut,c.ut-m.ut,f,k,g);if(p){var r=MakeTime(p.t),q=a(r);if(0!==p.df_dt){if(Math.abs(q/p.df_dt)<e)return r;p=1.2*Math.abs(q/p.df_dt);if(p<n/10&&(n=r.AddDays(-p),
r=r.AddDays(+p),0>(n.ut-b.ut)*(n.ut-c.ut)&&0>(r.ut-b.ut)*(r.ut-c.ut))){p=a(n);var t=a(r);if(0>p&&0<=t){f=p;g=t;b=n;c=r;k=q;l=!1;continue}}}}if(0>f&&0<=k)c=m,g=k;else if(0>k&&0<=g)b=m,f=k;else return null}}exports.Search=Search;function LongitudeOffset(a){for(;-180>=a;)a+=360;for(;180<a;)a-=360;return a}function NormalizeLongitude(a){for(;0>a;)a+=360;for(;360<=a;)a-=360;return a}
function SearchSunLongitude(a,b,c){VerifyNumber(a);VerifyNumber(c);b=MakeTime(b);c=b.AddDays(c);return Search(function(d){d=SunPosition(d);return LongitudeOffset(d.elon-a)},b,c,{dt_tolerance_seconds:.01})}exports.SearchSunLongitude=SearchSunLongitude;
function PairLongitude(a,b,c){if(a===Body.Earth||b===Body.Earth)throw"The Earth does not have a longitude as seen from itself.";c=MakeTime(c);a=GeoVector(a,c,!1);a=Ecliptic(a);b=GeoVector(b,c,!1);b=Ecliptic(b);return NormalizeLongitude(a.elon-b.elon)}exports.PairLongitude=PairLongitude;function AngleFromSun(a,b){if(a==Body.Earth)throw"The Earth does not have an angle as seen from itself.";var c=MakeTime(b);b=GeoVector(Body.Sun,c,!0);a=GeoVector(a,c,!0);return AngleBetween(b,a)}
exports.AngleFromSun=AngleFromSun;function EclipticLongitude(a,b){if(a===Body.Sun)throw"Cannot calculate heliocentric longitude of the Sun.";a=HelioVector(a,b);return Ecliptic(a).elon}exports.EclipticLongitude=EclipticLongitude;
function VisualMagnitude(a,b,c,d){var e=0,f=0,g=0;switch(a){case Body.Mercury:a=-.6;e=4.98;f=-4.88;g=3.02;break;case Body.Venus:163.6>b?(a=-4.47,e=1.03,f=.57,g=.13):(a=.98,e=-1.02);break;case Body.Mars:a=-1.52;e=1.6;break;case Body.Jupiter:a=-9.4;e=.5;break;case Body.Uranus:a=-7.19;e=.25;break;case Body.Neptune:a=-6.87;break;case Body.Pluto:a=-1;e=4;break;default:throw"VisualMagnitude: unsupported body "+a;}b/=100;return a+b*(e+b*(f+b*g))+5*Math.log10(c*d)}
function SaturnMagnitude(a,b,c,d,e){d=Ecliptic(d);var f=28.06*exports.DEG2RAD,g=exports.DEG2RAD*d.elat;e=Math.asin(Math.sin(g)*Math.cos(f)-Math.cos(g)*Math.sin(f)*Math.sin(exports.DEG2RAD*d.elon-exports.DEG2RAD*(169.51+3.82E-5*e.tt)));d=Math.sin(Math.abs(e));a=-9+.044*a+d*(-2.6+1.2*d)+5*Math.log10(b*c);return{mag:a,ring_tilt:exports.RAD2DEG*e}}function MoonMagnitude(a,b,c){a*=exports.DEG2RAD;var d=a*a;a=-12.717+1.49*Math.abs(a)+.0431*d*d;return a+=5*Math.log10(c/(385000.6/exports.KM_PER_AU)*b)}
var IlluminationInfo=function(a,b,c,d,e,f,g,k){this.time=a;this.mag=b;this.phase_angle=c;this.helio_dist=d;this.geo_dist=e;this.gc=f;this.hc=g;this.ring_tilt=k;this.phase_fraction=(1+Math.cos(exports.DEG2RAD*c))/2};exports.IlluminationInfo=IlluminationInfo;
function Illumination(a,b){if(a===Body.Earth)throw"The illumination of the Earth is not defined.";var c=MakeTime(b),d=CalcVsop(vsop.Earth,c);if(a===Body.Sun){var e=new Vector(-d.x,-d.y,-d.z,c);b=new Vector(0,0,0,c);d=0}else a===Body.Moon?(e=GeoMoon(c),b=new Vector(d.x+e.x,d.y+e.y,d.z+e.z,c)):(b=HelioVector(a,b),e=new Vector(b.x-d.x,b.y-d.y,b.z-d.z,c)),d=AngleBetween(e,b);var f=e.Length(),g=b.Length();if(a===Body.Sun)a=SUN_MAG_1AU+5*Math.log10(f);else if(a===Body.Moon)a=MoonMagnitude(d,g,f);else if(a===
Body.Saturn){var k=SaturnMagnitude(d,g,f,e,c);a=k.mag;k=k.ring_tilt}else a=VisualMagnitude(a,d,g,f);return new IlluminationInfo(c,a,d,g,f,e,b,k)}exports.Illumination=Illumination;function SynodicPeriod(a){if(a===Body.Earth)throw"The Earth does not have a synodic period as seen from itself.";if(a===Body.Moon)return MEAN_SYNODIC_MONTH;var b=Planet[a];if(!b)throw"Not a valid planet name: "+a;a=Planet.Earth.OrbitalPeriod;return Math.abs(a/(a/b.OrbitalPeriod-1))}
function SearchRelativeLongitude(a,b,c){function d(l){var m=EclipticLongitude(a,l);l=EclipticLongitude(Body.Earth,l);return LongitudeOffset(f*(l-m)-b)}VerifyNumber(b);var e=Planet[a];if(!e)throw"Cannot search relative longitude because body is not a planet: "+a;if(a===Body.Earth)throw"Cannot search relative longitude for the Earth (it is always 0)";var f=e.OrbitalPeriod>Planet.Earth.OrbitalPeriod?1:-1;e=SynodicPeriod(a);c=MakeTime(c);var g=d(c);0<g&&(g-=360);for(var k=0;100>k;++k){var h=-g/360*e;
c=c.AddDays(h);if(1>Math.abs(h)*SECONDS_PER_DAY)return c;h=g;g=d(c);30>Math.abs(h)&&h!==g&&(h/=h-g,.5<h&&2>h&&(e*=h))}throw"Relative longitude search failed to converge for "+a+" near "+c.toString()+" (error_angle = "+g+").";}exports.SearchRelativeLongitude=SearchRelativeLongitude;function MoonPhase(a){return PairLongitude(Body.Moon,Body.Sun,a)}exports.MoonPhase=MoonPhase;
function SearchMoonPhase(a,b,c){function d(k){k=MoonPhase(k);return LongitudeOffset(k-a)}VerifyNumber(a);VerifyNumber(c);b=MakeTime(b);var e=d(b);if(0>c){0>e&&(e+=360);var f=-(MEAN_SYNODIC_MONTH*e)/360;e=f+1.5;if(e<c)return null;var g=Math.max(c,f-1.5)}else{0<e&&(e-=360);f=-(MEAN_SYNODIC_MONTH*e)/360;g=f-1.5;if(g>c)return null;e=Math.min(c,f+1.5)}c=b.AddDays(g);b=b.AddDays(e);return Search(d,c,b,{dt_tolerance_seconds:.1})}exports.SearchMoonPhase=SearchMoonPhase;
var MoonQuarter=function(a,b){this.quarter=a;this.time=b};exports.MoonQuarter=MoonQuarter;function SearchMoonQuarter(a){var b=MoonPhase(a);b=(Math.floor(b/90)+1)%4;a=SearchMoonPhase(90*b,a,10);if(!a)throw"Cannot find moon quarter";return new MoonQuarter(b,a)}exports.SearchMoonQuarter=SearchMoonQuarter;function NextMoonQuarter(a){a=new Date(a.time.date.getTime()+6*MILLIS_PER_DAY);return SearchMoonQuarter(a)}exports.NextMoonQuarter=NextMoonQuarter;
var AtmosphereInfo=function(a,b,c){this.pressure=a;this.temperature=b;this.density=c};exports.AtmosphereInfo=AtmosphereInfo;function Atmosphere(a){if(!Number.isFinite(a)||-500>a||1E5<a)throw"Invalid elevation: "+a;if(11E3>=a){var b=288.15-.0065*a;a=101325*Math.pow(288.15/b,-5.25577)}else 2E4>=a?(b=216.65,a=22632*Math.exp(-1.5768832E-4*(a-11E3))):(b=216.65+.001*(a-2E4),a=5474.87*Math.pow(216.65/b,34.16319));return new AtmosphereInfo(a,b,a/b/(101325/288.15))}exports.Atmosphere=Atmosphere;
function HorizonDipAngle(a,b){var c=a.latitude*exports.DEG2RAD,d=Math.sin(c);c=Math.cos(c);var e=1/Math.hypot(c,d*EARTH_FLATTENING),f=(a.height-b)/1E3;a=.175*Math.pow(1-.0065/283.15*(a.height-2/3*b),3.256);return exports.RAD2DEG*-(Math.sqrt(2*(1-a)*b/(1E3*Math.hypot((EARTH_EQUATORIAL_RADIUS_KM*e+f)*c,(EARTH_EQUATORIAL_RADIUS_KM*e*EARTH_FLATTENING*EARTH_FLATTENING+f)*d)))/(1-a))}
function BodyRadiusAu(a){switch(a){case Body.Sun:return SUN_RADIUS_AU;case Body.Moon:return MOON_EQUATORIAL_RADIUS_AU;default:return 0}}function SearchRiseSet(a,b,c,d,e,f){f=void 0===f?0:f;if(!Number.isFinite(f)||0>f)throw"Invalid value for metersAboveGround: "+f;var g=BodyRadiusAu(a),k=Atmosphere(b.height-f);f=HorizonDipAngle(b,f)-REFRACTION_NEAR_HORIZON*k.density;return InternalSearchAltitude(a,b,c,d,e,g,f)}exports.SearchRiseSet=SearchRiseSet;
function SearchAltitude(a,b,c,d,e,f){if(!Number.isFinite(f)||-90>f||90<f)throw"Invalid altitude angle: "+f;return InternalSearchAltitude(a,b,c,d,e,0,f)}exports.SearchAltitude=SearchAltitude;var AscentInfo=function(a,b,c,d){this.tx=a;this.ty=b;this.ax=c;this.ay=d};
function FindAscent(a,b,c,d,e,f,g){if(0>f&&0<=g)return new AscentInfo(d,e,f,g);if(0<=f&&0>g)return null;if(17<a)throw"Excessive recursion in rise/set ascent search.";var k=e.ut-d.ut;if(1>k*SECONDS_PER_DAY||Math.min(Math.abs(f),Math.abs(g))>k/2*c)return null;k=new AstroTime((d.ut+e.ut)/2);var h=b(k);return FindAscent(1+a,b,c,d,k,f,h)||FindAscent(1+a,b,c,k,e,h,g)}
function MaxAltitudeSlope(a,b){if(-90>b||90<b)throw"Invalid geographic latitude: "+b;switch(a){case Body.Moon:a=4.5;var c=8.2;break;case Body.Sun:a=.8;c=.5;break;case Body.Mercury:a=-1.6;c=1;break;case Body.Venus:a=-.8;c=.6;break;case Body.Mars:a=-.5;c=.4;break;case Body.Jupiter:case Body.Saturn:case Body.Uranus:case Body.Neptune:case Body.Pluto:a=-.2;c=.2;break;case Body.Star1:case Body.Star2:case Body.Star3:case Body.Star4:case Body.Star5:case Body.Star6:case Body.Star7:case Body.Star8:a=-.008;
c=.008;break;default:throw"Body not allowed for altitude search: "+a;}b*=exports.DEG2RAD;return Math.abs((360/SOLAR_DAYS_PER_SIDEREAL_DAY-a)*Math.cos(b))+Math.abs(c*Math.sin(b))}
function InternalSearchAltitude(a,b,c,d,e,f,g){function k(q){var t=Equator(a,q,b,!0,!0);q=Horizon(q,b,t.ra,t.dec).altitude+exports.RAD2DEG*Math.asin(f/t.dist);return c*(q-g)}VerifyObserver(b);VerifyNumber(e);VerifyNumber(f);VerifyNumber(g);if(-90>g||90<g)throw"Invalid target altitude angle: "+g;for(var h=MaxAltitudeSlope(a,b.latitude),l=d=MakeTime(d),m=d,n=k(l),p=n;;){0>e?(l=m.AddDays(-.42),n=k(l)):(m=l.AddDays(.42),p=k(m));var r=FindAscent(0,k,h,l,m,n,p);if(r){if(h=Search(k,r.tx,r.ty,{dt_tolerance_seconds:.1,
init_f1:r.ax,init_f2:r.ay})){if(0>e){if(h.ut<d.ut+e)return null}else if(h.ut>d.ut+e)return null;return h}throw"Rise/set search failed after finding ascent: t1="+l+", t2="+m+", a1="+n+", a2="+p;}if(0>e){if(l.ut<d.ut+e)return null;m=l;p=n}else{if(m.ut>d.ut+e)return null;l=m;n=p}}}var HourAngleEvent=function(a,b){this.time=a;this.hor=b};exports.HourAngleEvent=HourAngleEvent;
function SearchHourAngle(a,b,c,d,e){e=void 0===e?1:e;VerifyObserver(b);d=MakeTime(d);var f=0;if(a===Body.Earth)throw"Cannot search for hour angle of the Earth.";VerifyNumber(c);if(0>c||24<=c)throw"Invalid hour angle "+c;VerifyNumber(e);if(0===e)throw"Direction must be positive or negative.";for(;;){++f;var g=sidereal_time(d),k=Equator(a,d,b,!0,!0);g=(c+k.ra-b.longitude/15-g)%24;1===f?0<e?0>g&&(g+=24):0<g&&(g-=24):-12>g?g+=24:12<g&&(g-=24);if(.1>3600*Math.abs(g))return a=Horizon(d,b,k.ra,k.dec,"normal"),
new HourAngleEvent(d,a);d=d.AddDays(g/24*SOLAR_DAYS_PER_SIDEREAL_DAY)}}exports.SearchHourAngle=SearchHourAngle;function HourAngle(a,b,c){var d=MakeTime(b);b=SiderealTime(d);a=Equator(a,d,c,!0,!0);c=(c.longitude/15+b-a.ra)%24;0>c&&(c+=24);return c}exports.HourAngle=HourAngle;var SeasonInfo=function(a,b,c,d){this.mar_equinox=a;this.jun_solstice=b;this.sep_equinox=c;this.dec_solstice=d};exports.SeasonInfo=SeasonInfo;
function Seasons(a){function b(g,k,h){k=new Date(Date.UTC(a,k-1,h));g=SearchSunLongitude(g,k,20);if(!g)throw"Cannot find season change near "+k.toISOString();return g}a instanceof Date&&Number.isFinite(a.getTime())&&(a=a.getUTCFullYear());if(!Number.isSafeInteger(a))throw"Cannot calculate seasons because year argument "+a+" is neither a Date nor a safe integer.";var c=b(0,3,10),d=b(90,6,10),e=b(180,9,10),f=b(270,12,10);return new SeasonInfo(c,d,e,f)}exports.Seasons=Seasons;
var ElongationEvent=function(a,b,c,d){this.time=a;this.visibility=b;this.elongation=c;this.ecliptic_separation=d};exports.ElongationEvent=ElongationEvent;function Elongation(a,b){b=MakeTime(b);var c=PairLongitude(a,Body.Sun,b);if(180<c){var d="morning";c=360-c}else d="evening";a=AngleFromSun(a,b);return new ElongationEvent(b,d,a,c)}exports.Elongation=Elongation;
function SearchMaxElongation(a,b){function c(l){var m=l.AddDays(-.005);l=l.AddDays(.005);m=AngleFromSun(a,m);l=AngleFromSun(a,l);return(m-l)/.01}b=MakeTime(b);var d={Mercury:{s1:50,s2:85},Venus:{s1:40,s2:50}}[a];if(!d)throw"SearchMaxElongation works for Mercury and Venus only.";for(var e=0;2>=++e;){var f=EclipticLongitude(a,b),g=EclipticLongitude(Body.Earth,b),k=LongitudeOffset(f-g),h=f=g=void 0;k>=-d.s1&&k<+d.s1?(h=0,g=+d.s1,f=+d.s2):k>=+d.s2||k<-d.s2?(h=0,g=-d.s2,f=-d.s1):0<=k?(h=-SynodicPeriod(a)/
4,g=+d.s1,f=+d.s2):(h=-SynodicPeriod(a)/4,g=-d.s2,f=-d.s1);k=b.AddDays(h);g=SearchRelativeLongitude(a,g,k);f=SearchRelativeLongitude(a,f,g);k=c(g);if(0<=k)throw"SearchMaxElongation: internal error: m1 = "+k;h=c(f);if(0>=h)throw"SearchMaxElongation: internal error: m2 = "+h;k=Search(c,g,f,{init_f1:k,init_f2:h,dt_tolerance_seconds:10});if(!k)throw"SearchMaxElongation: failed search iter "+e+" (t1="+g.toString()+", t2="+f.toString()+")";if(k.tt>=b.tt)return Elongation(a,k);b=f.AddDays(1)}throw"SearchMaxElongation: failed to find event after 2 tries.";
}exports.SearchMaxElongation=SearchMaxElongation;
function SearchPeakMagnitude(a,b){function c(h){var l=h.AddDays(-.005);h=h.AddDays(.005);l=Illumination(a,l).mag;return(Illumination(a,h).mag-l)/.01}if(a!==Body.Venus)throw"SearchPeakMagnitude currently works for Venus only.";b=MakeTime(b);for(var d=0;2>=++d;){var e=EclipticLongitude(a,b),f=EclipticLongitude(Body.Earth,b),g=LongitudeOffset(e-f),k=e=f=void 0;-10<=g&&10>g?(k=0,f=10,e=30):30<=g||-30>g?(k=0,f=-30,e=-10):0<=g?(k=-SynodicPeriod(a)/4,f=10,e=30):(k=-SynodicPeriod(a)/4,f=-30,e=-10);g=b.AddDays(k);
f=SearchRelativeLongitude(a,f,g);e=SearchRelativeLongitude(a,e,f);g=c(f);if(0<=g)throw"SearchPeakMagnitude: internal error: m1 = "+g;k=c(e);if(0>=k)throw"SearchPeakMagnitude: internal error: m2 = "+k;g=Search(c,f,e,{init_f1:g,init_f2:k,dt_tolerance_seconds:10});if(!g)throw"SearchPeakMagnitude: failed search iter "+d+" (t1="+f.toString()+", t2="+e.toString()+")";if(g.tt>=b.tt)return Illumination(a,g);b=e.AddDays(1)}throw"SearchPeakMagnitude: failed to find event after 2 tries.";}
exports.SearchPeakMagnitude=SearchPeakMagnitude;var ApsisKind;(function(a){a[a.Pericenter=0]="Pericenter";a[a.Apocenter=1]="Apocenter"})(ApsisKind=exports.ApsisKind||(exports.ApsisKind={}));var Apsis=function(a,b,c){this.time=a;this.kind=b;this.dist_au=c;this.dist_km=c*exports.KM_PER_AU};exports.Apsis=Apsis;
function SearchLunarApsis(a){function b(k){var h=k.AddDays(-5E-4);k=k.AddDays(5E-4);h=CalcMoon(h).distance_au;return(CalcMoon(k).distance_au-h)/.001}function c(k){return-b(k)}a=MakeTime(a);for(var d=b(a),e=0;5*e<2*MEAN_SYNODIC_MONTH;++e){var f=a.AddDays(5),g=b(f);if(0>=d*g){if(0>d||0<g){a=Search(b,a,f,{init_f1:d,init_f2:g});if(!a)throw"SearchLunarApsis INTERNAL ERROR: perigee search failed!";d=CalcMoon(a).distance_au;return new Apsis(a,0,d)}if(0<d||0>g){a=Search(c,a,f,{init_f1:-d,init_f2:-g});if(!a)throw"SearchLunarApsis INTERNAL ERROR: apogee search failed!";
d=CalcMoon(a).distance_au;return new Apsis(a,1,d)}throw"SearchLunarApsis INTERNAL ERROR: cannot classify apsis event!";}a=f;d=g}throw"SearchLunarApsis INTERNAL ERROR: could not find apsis within 2 synodic months of start date.";}exports.SearchLunarApsis=SearchLunarApsis;
function NextLunarApsis(a){var b=SearchLunarApsis(a.time.AddDays(11));if(1!==b.kind+a.kind)throw"NextLunarApsis INTERNAL ERROR: did not find alternating apogee/perigee: prev="+a.kind+" @ "+a.time.toString()+", next="+b.kind+" @ "+b.time.toString();return b}exports.NextLunarApsis=NextLunarApsis;
function PlanetExtreme(a,b,c,d){for(var e=b===ApsisKind.Apocenter?1:-1;;){d/=9;if(d<1/1440)return c=c.AddDays(d/2),a=HelioDistance(a,c),new Apsis(c,b,a);for(var f=-1,g=0,k=0;10>k;++k){var h=c.AddDays(k*d);h=e*HelioDistance(a,h);if(0==k||h>g)f=k,g=h}c=c.AddDays((f-1)*d);d*=2}}
function BruteSearchPlanetApsis(a,b){var c=b.AddDays(-30/360*Planet[a].OrbitalPeriod),d=b.AddDays(.75*Planet[a].OrbitalPeriod),e=c,f=c,g=-1,k=-1;d=(d.ut-c.ut)/99;for(var h=0;100>h;++h){var l=c.AddDays(h*d),m=HelioDistance(a,l);0===h?k=g=m:(m>k&&(k=m,f=l),m<g&&(g=m,e=l))}c=PlanetExtreme(a,0,e.AddDays(-2*d),4*d);a=PlanetExtreme(a,1,f.AddDays(-2*d),4*d);if(c.time.tt>=b.tt)return a.time.tt>=b.tt&&a.time.tt<c.time.tt?a:c;if(a.time.tt>=b.tt)return a;throw"Internal error: failed to find Neptune apsis.";
}
function SearchPlanetApsis(a,b){function c(m){var n=m.AddDays(-5E-4);m=m.AddDays(5E-4);n=HelioDistance(a,n);return(HelioDistance(a,m)-n)/.001}function d(m){return-c(m)}b=MakeTime(b);if(a===Body.Neptune||a===Body.Pluto)return BruteSearchPlanetApsis(a,b);for(var e=Planet[a].OrbitalPeriod,f=e/6,g=c(b),k=0;k*f<2*e;++k){var h=b.AddDays(f),l=c(h);if(0>=g*l){e=f=void 0;if(0>g||0<l)f=c,e=ApsisKind.Pericenter;else if(0<g||0>l)f=d,e=ApsisKind.Apocenter;else throw"Internal error with slopes in SearchPlanetApsis";b=
Search(f,b,h);if(!b)throw"Failed to find slope transition in planetary apsis search.";g=HelioDistance(a,b);return new Apsis(b,e,g)}b=h;g=l}throw"Internal error: should have found planetary apsis within 2 orbital periods.";}exports.SearchPlanetApsis=SearchPlanetApsis;
function NextPlanetApsis(a,b){if(b.kind!==ApsisKind.Pericenter&&b.kind!==ApsisKind.Apocenter)throw"Invalid apsis kind: "+b.kind;var c=b.time.AddDays(.25*Planet[a].OrbitalPeriod);a=SearchPlanetApsis(a,c);if(1!==a.kind+b.kind)throw"Internal error: previous apsis was "+b.kind+", but found "+a.kind+" for next apsis.";return a}exports.NextPlanetApsis=NextPlanetApsis;
function InverseRotation(a){return new RotationMatrix([[a.rot[0][0],a.rot[1][0],a.rot[2][0]],[a.rot[0][1],a.rot[1][1],a.rot[2][1]],[a.rot[0][2],a.rot[1][2],a.rot[2][2]]])}exports.InverseRotation=InverseRotation;
function CombineRotation(a,b){return new RotationMatrix([[b.rot[0][0]*a.rot[0][0]+b.rot[1][0]*a.rot[0][1]+b.rot[2][0]*a.rot[0][2],b.rot[0][1]*a.rot[0][0]+b.rot[1][1]*a.rot[0][1]+b.rot[2][1]*a.rot[0][2],b.rot[0][2]*a.rot[0][0]+b.rot[1][2]*a.rot[0][1]+b.rot[2][2]*a.rot[0][2]],[b.rot[0][0]*a.rot[1][0]+b.rot[1][0]*a.rot[1][1]+b.rot[2][0]*a.rot[1][2],b.rot[0][1]*a.rot[1][0]+b.rot[1][1]*a.rot[1][1]+b.rot[2][1]*a.rot[1][2],b.rot[0][2]*a.rot[1][0]+b.rot[1][2]*a.rot[1][1]+b.rot[2][2]*a.rot[1][2]],[b.rot[0][0]*
a.rot[2][0]+b.rot[1][0]*a.rot[2][1]+b.rot[2][0]*a.rot[2][2],b.rot[0][1]*a.rot[2][0]+b.rot[1][1]*a.rot[2][1]+b.rot[2][1]*a.rot[2][2],b.rot[0][2]*a.rot[2][0]+b.rot[1][2]*a.rot[2][1]+b.rot[2][2]*a.rot[2][2]]])}exports.CombineRotation=CombineRotation;function IdentityMatrix(){return new RotationMatrix([[1,0,0],[0,1,0],[0,0,1]])}exports.IdentityMatrix=IdentityMatrix;
function Pivot(a,b,c){if(0!==b&&1!==b&&2!==b)throw"Invalid axis "+b+". Must be [0, 1, 2].";var d=VerifyNumber(c)*exports.DEG2RAD;c=Math.cos(d);d=Math.sin(d);var e=(b+1)%3,f=(b+2)%3,g=[[0,0,0],[0,0,0],[0,0,0]];g[e][e]=c*a.rot[e][e]-d*a.rot[e][f];g[e][f]=d*a.rot[e][e]+c*a.rot[e][f];g[e][b]=a.rot[e][b];g[f][e]=c*a.rot[f][e]-d*a.rot[f][f];g[f][f]=d*a.rot[f][e]+c*a.rot[f][f];g[f][b]=a.rot[f][b];g[b][e]=c*a.rot[b][e]-d*a.rot[b][f];g[b][f]=d*a.rot[b][e]+c*a.rot[b][f];g[b][b]=a.rot[b][b];return new RotationMatrix(g)}
exports.Pivot=Pivot;function VectorFromSphere(a,b){b=MakeTime(b);var c=a.lat*exports.DEG2RAD,d=a.lon*exports.DEG2RAD,e=a.dist*Math.cos(c);return new Vector(e*Math.cos(d),e*Math.sin(d),a.dist*Math.sin(c),b)}exports.VectorFromSphere=VectorFromSphere;function EquatorFromVector(a){var b=SphereFromVector(a);return new EquatorialCoordinates(b.lon/15,b.lat,b.dist,a)}exports.EquatorFromVector=EquatorFromVector;
function SphereFromVector(a){var b=a.x*a.x+a.y*a.y,c=Math.sqrt(b+a.z*a.z);if(0===b){if(0===a.z)throw"Zero-length vector not allowed.";var d=0;a=0>a.z?-90:90}else d=exports.RAD2DEG*Math.atan2(a.y,a.x),0>d&&(d+=360),a=exports.RAD2DEG*Math.atan2(a.z,Math.sqrt(b));return new Spherical(a,d,c)}exports.SphereFromVector=SphereFromVector;function ToggleAzimuthDirection(a){a=360-a;360<=a?a-=360:0>a&&(a+=360);return a}
function HorizonFromVector(a,b){a=SphereFromVector(a);a.lon=ToggleAzimuthDirection(a.lon);a.lat+=Refraction(b,a.lat);return a}exports.HorizonFromVector=HorizonFromVector;function VectorFromHorizon(a,b,c){b=MakeTime(b);var d=ToggleAzimuthDirection(a.lon);c=a.lat+InverseRefraction(c,a.lat);a=new Spherical(c,d,a.dist);return VectorFromSphere(a,b)}exports.VectorFromHorizon=VectorFromHorizon;
function Refraction(a,b){VerifyNumber(b);if(-90>b||90<b)return 0;if("normal"===a||"jplhor"===a){var c=b;-1>c&&(c=-1);c=1.02/Math.tan((c+10.3/(c+5.11))*exports.DEG2RAD)/60;"normal"===a&&-1>b&&(c*=(b+90)/89)}else{if(a)throw"Invalid refraction option: "+a;c=0}return c}exports.Refraction=Refraction;function InverseRefraction(a,b){if(-90>b||90<b)return 0;for(var c=b-Refraction(a,b);;){var d=c+Refraction(a,c)-b;if(1E-14>Math.abs(d))return c-b;c-=d}}exports.InverseRefraction=InverseRefraction;
function RotateVector(a,b){return new Vector(a.rot[0][0]*b.x+a.rot[1][0]*b.y+a.rot[2][0]*b.z,a.rot[0][1]*b.x+a.rot[1][1]*b.y+a.rot[2][1]*b.z,a.rot[0][2]*b.x+a.rot[1][2]*b.y+a.rot[2][2]*b.z,b.t)}exports.RotateVector=RotateVector;
function RotateState(a,b){return new StateVector(a.rot[0][0]*b.x+a.rot[1][0]*b.y+a.rot[2][0]*b.z,a.rot[0][1]*b.x+a.rot[1][1]*b.y+a.rot[2][1]*b.z,a.rot[0][2]*b.x+a.rot[1][2]*b.y+a.rot[2][2]*b.z,a.rot[0][0]*b.vx+a.rot[1][0]*b.vy+a.rot[2][0]*b.vz,a.rot[0][1]*b.vx+a.rot[1][1]*b.vy+a.rot[2][1]*b.vz,a.rot[0][2]*b.vx+a.rot[1][2]*b.vy+a.rot[2][2]*b.vz,b.t)}exports.RotateState=RotateState;
function Rotation_EQJ_ECL(){return new RotationMatrix([[1,0,0],[0,.9174821430670688,-.3977769691083922],[0,.3977769691083922,.9174821430670688]])}exports.Rotation_EQJ_ECL=Rotation_EQJ_ECL;function Rotation_ECL_EQJ(){return new RotationMatrix([[1,0,0],[0,.9174821430670688,.3977769691083922],[0,-.3977769691083922,.9174821430670688]])}exports.Rotation_ECL_EQJ=Rotation_ECL_EQJ;
function Rotation_EQJ_EQD(a){a=MakeTime(a);var b=precession_rot(a,PrecessDirection.From2000);a=nutation_rot(a,PrecessDirection.From2000);return CombineRotation(b,a)}exports.Rotation_EQJ_EQD=Rotation_EQJ_EQD;function Rotation_EQJ_ECT(a){var b=MakeTime(a);a=Rotation_EQJ_EQD(b);b=Rotation_EQD_ECT(b);return CombineRotation(a,b)}exports.Rotation_EQJ_ECT=Rotation_EQJ_ECT;function Rotation_ECT_EQJ(a){var b=MakeTime(a);a=Rotation_ECT_EQD(b);b=Rotation_EQD_EQJ(b);return CombineRotation(a,b)}
exports.Rotation_ECT_EQJ=Rotation_ECT_EQJ;function Rotation_EQD_EQJ(a){a=MakeTime(a);var b=nutation_rot(a,PrecessDirection.Into2000);a=precession_rot(a,PrecessDirection.Into2000);return CombineRotation(b,a)}exports.Rotation_EQD_EQJ=Rotation_EQD_EQJ;
function Rotation_EQD_HOR(a,b){a=MakeTime(a);var c=Math.sin(b.latitude*exports.DEG2RAD),d=Math.cos(b.latitude*exports.DEG2RAD),e=Math.sin(b.longitude*exports.DEG2RAD),f=Math.cos(b.longitude*exports.DEG2RAD);b=[d*f,d*e,c];c=[-c*f,-c*e,d];e=[e,-f,0];a=-15*sidereal_time(a);b=spin(a,b);c=spin(a,c);a=spin(a,e);return new RotationMatrix([[c[0],a[0],b[0]],[c[1],a[1],b[1]],[c[2],a[2],b[2]]])}exports.Rotation_EQD_HOR=Rotation_EQD_HOR;
function Rotation_HOR_EQD(a,b){a=Rotation_EQD_HOR(a,b);return InverseRotation(a)}exports.Rotation_HOR_EQD=Rotation_HOR_EQD;function Rotation_HOR_EQJ(a,b){a=MakeTime(a);b=Rotation_HOR_EQD(a,b);a=Rotation_EQD_EQJ(a);return CombineRotation(b,a)}exports.Rotation_HOR_EQJ=Rotation_HOR_EQJ;function Rotation_EQJ_HOR(a,b){a=Rotation_HOR_EQJ(a,b);return InverseRotation(a)}exports.Rotation_EQJ_HOR=Rotation_EQJ_HOR;
function Rotation_EQD_ECL(a){a=Rotation_EQD_EQJ(a);var b=Rotation_EQJ_ECL();return CombineRotation(a,b)}exports.Rotation_EQD_ECL=Rotation_EQD_ECL;function Rotation_ECL_EQD(a){a=Rotation_EQD_ECL(a);return InverseRotation(a)}exports.Rotation_ECL_EQD=Rotation_ECL_EQD;function Rotation_ECL_HOR(a,b){a=MakeTime(a);var c=Rotation_ECL_EQD(a);a=Rotation_EQD_HOR(a,b);return CombineRotation(c,a)}exports.Rotation_ECL_HOR=Rotation_ECL_HOR;
function Rotation_HOR_ECL(a,b){a=Rotation_ECL_HOR(a,b);return InverseRotation(a)}exports.Rotation_HOR_ECL=Rotation_HOR_ECL;function Rotation_EQJ_GAL(){return new RotationMatrix([[-.0548624779711344,.4941095946388765,-.8676668813529025],[-.8734572784246782,-.4447938112296831,-.1980677870294097],[-.483800052994852,.7470034631630423,.4559861124470794]])}exports.Rotation_EQJ_GAL=Rotation_EQJ_GAL;
function Rotation_GAL_EQJ(){return new RotationMatrix([[-.0548624779711344,-.8734572784246782,-.483800052994852],[.4941095946388765,-.4447938112296831,.7470034631630423],[-.8676668813529025,-.1980677870294097,.4559861124470794]])}exports.Rotation_GAL_EQJ=Rotation_GAL_EQJ;function Rotation_ECT_EQD(a){var b=e_tilt(MakeTime(a)).tobl*exports.DEG2RAD;a=Math.cos(b);b=Math.sin(b);return new RotationMatrix([[1,0,0],[0,+a,+b],[0,-b,+a]])}exports.Rotation_ECT_EQD=Rotation_ECT_EQD;
function Rotation_EQD_ECT(a){var b=e_tilt(MakeTime(a)).tobl*exports.DEG2RAD;a=Math.cos(b);b=Math.sin(b);return new RotationMatrix([[1,0,0],[0,+a,-b],[0,+b,+a]])}exports.Rotation_EQD_ECT=Rotation_EQD_ECT;
var ConstelNames=[["And","Andromeda"],["Ant","Antila"],["Aps","Apus"],["Aql","Aquila"],["Aqr","Aquarius"],["Ara","Ara"],["Ari","Aries"],["Aur","Auriga"],["Boo","Bootes"],["Cae","Caelum"],["Cam","Camelopardis"],["Cap","Capricornus"],["Car","Carina"],["Cas","Cassiopeia"],["Cen","Centaurus"],["Cep","Cepheus"],["Cet","Cetus"],["Cha","Chamaeleon"],["Cir","Circinus"],["CMa","Canis Major"],["CMi","Canis Minor"],["Cnc","Cancer"],["Col","Columba"],["Com","Coma Berenices"],["CrA","Corona Australis"],["CrB",
"Corona Borealis"],["Crt","Crater"],["Cru","Crux"],["Crv","Corvus"],["CVn","Canes Venatici"],["Cyg","Cygnus"],["Del","Delphinus"],["Dor","Dorado"],["Dra","Draco"],["Equ","Equuleus"],["Eri","Eridanus"],["For","Fornax"],["Gem","Gemini"],["Gru","Grus"],["Her","Hercules"],["Hor","Horologium"],["Hya","Hydra"],["Hyi","Hydrus"],["Ind","Indus"],["Lac","Lacerta"],["Leo","Leo"],["Lep","Lepus"],["Lib","Libra"],["LMi","Leo Minor"],["Lup","Lupus"],["Lyn","Lynx"],["Lyr","Lyra"],["Men","Mensa"],["Mic","Microscopium"],
["Mon","Monoceros"],["Mus","Musca"],["Nor","Norma"],["Oct","Octans"],["Oph","Ophiuchus"],["Ori","Orion"],["Pav","Pavo"],["Peg","Pegasus"],["Per","Perseus"],["Phe","Phoenix"],["Pic","Pictor"],["PsA","Pisces Austrinus"],["Psc","Pisces"],["Pup","Puppis"],["Pyx","Pyxis"],["Ret","Reticulum"],["Scl","Sculptor"],["Sco","Scorpius"],["Sct","Scutum"],["Ser","Serpens"],["Sex","Sextans"],["Sge","Sagitta"],["Sgr","Sagittarius"],["Tau","Taurus"],["Tel","Telescopium"],["TrA","Triangulum Australe"],["Tri","Triangulum"],
["Tuc","Tucana"],["UMa","Ursa Major"],["UMi","Ursa Minor"],["Vel","Vela"],["Vir","Virgo"],["Vol","Volans"],["Vul","Vulpecula"]],ConstelBounds=[[83,0,8640,2112],[83,2880,5220,2076],[83,7560,8280,2068],[83,6480,7560,2064],[15,0,2880,2040],[10,3300,3840,1968],[15,0,1800,1920],[10,3840,5220,1920],[83,6300,6480,1920],[33,7260,7560,1920],[15,0,1263,1848],[10,4140,4890,1848],[83,5952,6300,1800],[15,7260,7440,1800],[10,2868,3300,1764],[33,3300,4080,1764],[83,4680,5952,1680],[13,1116,1230,1632],[33,7350,7440,
1608],[33,4080,4320,1596],[15,0,120,1584],[83,5040,5640,1584],[15,8490,8640,1584],[33,4320,4860,1536],[33,4860,5190,1512],[15,8340,8490,1512],[10,2196,2520,1488],[33,7200,7350,1476],[15,7393.2,7416,1462],[10,2520,2868,1440],[82,2868,3030,1440],[33,7116,7200,1428],[15,7200,7393.2,1428],[15,8232,8340,1418],[13,0,876,1404],[33,6990,7116,1392],[13,612,687,1380],[13,876,1116,1368],[10,1116,1140,1368],[15,8034,8232,1350],[10,1800,2196,1344],[82,5052,5190,1332],[33,5190,6990,1332],[10,1140,1200,1320],[15,
7968,8034,1320],[15,7416,7908,1316],[13,0,612,1296],[50,2196,2340,1296],[82,4350,4860,1272],[33,5490,5670,1272],[15,7908,7968,1266],[10,1200,1800,1260],[13,8232,8400,1260],[33,5670,6120,1236],[62,735,906,1212],[33,6120,6564,1212],[13,0,492,1200],[62,492,600,1200],[50,2340,2448,1200],[13,8400,8640,1200],[82,4860,5052,1164],[13,0,402,1152],[13,8490,8640,1152],[39,6543,6564,1140],[33,6564,6870,1140],[30,6870,6900,1140],[62,600,735,1128],[82,3030,3300,1128],[13,60,312,1104],[82,4320,4350,1080],[50,2448,
2652,1068],[30,7887,7908,1056],[30,7875,7887,1050],[30,6900,6984,1044],[82,3300,3660,1008],[82,3660,3882,960],[8,5556,5670,960],[39,5670,5880,960],[50,3330,3450,954],[0,0,906,882],[62,906,924,882],[51,6969,6984,876],[62,1620,1689,864],[30,7824,7875,864],[44,7875,7920,864],[7,2352,2652,852],[50,2652,2790,852],[0,0,720,840],[44,7920,8214,840],[44,8214,8232,828],[0,8232,8460,828],[62,924,978,816],[82,3882,3960,816],[29,4320,4440,816],[50,2790,3330,804],[48,3330,3558,804],[0,258,507,792],[8,5466,5556,
792],[0,8460,8550,770],[29,4440,4770,768],[0,8550,8640,752],[29,5025,5052,738],[80,870,978,736],[62,978,1620,736],[7,1620,1710,720],[51,6543,6969,720],[82,3960,4320,696],[30,7080,7530,696],[7,1710,2118,684],[48,3558,3780,684],[29,4770,5025,684],[0,0,24,672],[80,507,600,672],[7,2118,2352,672],[37,2838,2880,672],[30,7530,7824,672],[30,6933,7080,660],[80,690,870,654],[25,5820,5880,648],[8,5430,5466,624],[25,5466,5820,624],[51,6612,6792,624],[48,3870,3960,612],[51,6792,6933,612],[80,600,690,600],[66,
258,306,570],[48,3780,3870,564],[87,7650,7710,564],[77,2052,2118,548],[0,24,51,528],[73,5730,5772,528],[37,2118,2238,516],[87,7140,7290,510],[87,6792,6930,506],[0,51,306,504],[87,7290,7404,492],[37,2811,2838,480],[87,7404,7650,468],[87,6930,7140,460],[6,1182,1212,456],[75,6792,6840,444],[59,2052,2076,432],[37,2238,2271,420],[75,6840,7140,388],[77,1788,1920,384],[39,5730,5790,384],[75,7140,7290,378],[77,1662,1788,372],[77,1920,2016,372],[23,4620,4860,360],[39,6210,6570,344],[23,4272,4620,336],[37,
2700,2811,324],[39,6030,6210,308],[61,0,51,300],[77,2016,2076,300],[37,2520,2700,300],[61,7602,7680,300],[37,2271,2496,288],[39,6570,6792,288],[31,7515,7578,284],[61,7578,7602,284],[45,4146,4272,264],[59,2247,2271,240],[37,2496,2520,240],[21,2811,2853,240],[61,8580,8640,240],[6,600,1182,238],[31,7251,7308,204],[8,4860,5430,192],[61,8190,8580,180],[21,2853,3330,168],[45,3330,3870,168],[58,6570,6718.4,150],[3,6718.4,6792,150],[31,7500,7515,144],[20,2520,2526,132],[73,6570,6633,108],[39,5790,6030,96],
[58,6570,6633,72],[61,7728,7800,66],[66,0,720,48],[73,6690,6792,48],[31,7308,7500,48],[34,7500,7680,48],[61,7680,7728,48],[61,7920,8190,48],[61,7800,7920,42],[20,2526,2592,36],[77,1290,1662,0],[59,1662,1680,0],[20,2592,2910,0],[85,5280,5430,0],[58,6420,6570,0],[16,954,1182,-42],[77,1182,1290,-42],[73,5430,5856,-78],[59,1680,1830,-96],[59,2100,2247,-96],[73,6420,6468,-96],[73,6570,6690,-96],[3,6690,6792,-96],[66,8190,8580,-96],[45,3870,4146,-144],[85,4146,4260,-144],[66,0,120,-168],[66,8580,8640,-168],
[85,5130,5280,-192],[58,5730,5856,-192],[3,7200,7392,-216],[4,7680,7872,-216],[58,6180,6468,-240],[54,2100,2910,-264],[35,1770,1830,-264],[59,1830,2100,-264],[41,2910,3012,-264],[74,3450,3870,-264],[85,4260,4620,-264],[58,6330,6360,-280],[3,6792,7200,-288.8],[35,1740,1770,-348],[4,7392,7680,-360],[73,6180,6570,-384],[72,6570,6792,-384],[41,3012,3090,-408],[58,5856,5895,-438],[41,3090,3270,-456],[26,3870,3900,-456],[71,5856,5895,-462],[47,5640,5730,-480],[28,4530,4620,-528],[85,4620,5130,-528],[41,
3270,3510,-576],[16,600,954,-585.2],[35,954,1350,-585.2],[26,3900,4260,-588],[28,4260,4530,-588],[47,5130,5370,-588],[58,5856,6030,-590],[16,0,600,-612],[11,7680,7872,-612],[4,7872,8580,-612],[16,8580,8640,-612],[41,3510,3690,-636],[35,1692,1740,-654],[46,1740,2202,-654],[11,7200,7680,-672],[41,3690,3810,-700],[41,4530,5370,-708],[47,5370,5640,-708],[71,5640,5760,-708],[35,1650,1692,-720],[58,6030,6336,-720],[76,6336,6420,-720],[41,3810,3900,-748],[19,2202,2652,-792],[41,4410,4530,-792],[41,3900,
4410,-840],[36,1260,1350,-864],[68,3012,3372,-882],[35,1536,1650,-888],[76,6420,6900,-888],[65,7680,8280,-888],[70,8280,8400,-888],[36,1080,1260,-950],[1,3372,3960,-954],[70,0,600,-960],[36,600,1080,-960],[35,1392,1536,-960],[70,8400,8640,-960],[14,5100,5370,-1008],[49,5640,5760,-1008],[71,5760,5911.5,-1008],[9,1740,1800,-1032],[22,1800,2370,-1032],[67,2880,3012,-1032],[35,1230,1392,-1056],[71,5911.5,6420,-1092],[24,6420,6900,-1092],[76,6900,7320,-1092],[53,7320,7680,-1092],[35,1080,1230,-1104],[9,
1620,1740,-1116],[49,5520,5640,-1152],[63,0,840,-1156],[35,960,1080,-1176],[40,1470,1536,-1176],[9,1536,1620,-1176],[38,7680,7920,-1200],[67,2160,2880,-1218],[84,2880,2940,-1218],[35,870,960,-1224],[40,1380,1470,-1224],[63,0,660,-1236],[12,2160,2220,-1260],[84,2940,3042,-1272],[40,1260,1380,-1276],[32,1380,1440,-1276],[63,0,570,-1284],[35,780,870,-1296],[64,1620,1800,-1296],[49,5418,5520,-1296],[84,3042,3180,-1308],[12,2220,2340,-1320],[14,4260,4620,-1320],[49,5100,5418,-1320],[56,5418,5520,-1320],
[32,1440,1560,-1356],[84,3180,3960,-1356],[14,3960,4050,-1356],[5,6300,6480,-1368],[78,6480,7320,-1368],[38,7920,8400,-1368],[40,1152,1260,-1380],[64,1800,1980,-1380],[12,2340,2460,-1392],[63,0,480,-1404],[35,480,780,-1404],[63,8400,8640,-1404],[32,1560,1650,-1416],[56,5520,5911.5,-1440],[43,7320,7680,-1440],[64,1980,2160,-1464],[18,5460,5520,-1464],[5,5911.5,5970,-1464],[18,5370,5460,-1526],[5,5970,6030,-1526],[64,2160,2460,-1536],[12,2460,3252,-1536],[14,4050,4260,-1536],[27,4260,4620,-1536],[14,
4620,5232,-1536],[18,4860,4920,-1560],[5,6030,6060,-1560],[40,780,1152,-1620],[69,1152,1650,-1620],[18,5310,5370,-1620],[5,6060,6300,-1620],[60,6300,6480,-1620],[81,7920,8400,-1620],[32,1650,2370,-1680],[18,4920,5310,-1680],[79,5310,6120,-1680],[81,0,480,-1800],[42,1260,1650,-1800],[86,2370,3252,-1800],[12,3252,4050,-1800],[55,4050,4920,-1800],[60,6480,7680,-1800],[43,7680,8400,-1800],[81,8400,8640,-1800],[81,270,480,-1824],[42,0,1260,-1980],[17,2760,4920,-1980],[2,4920,6480,-1980],[52,1260,2760,
-2040],[57,0,8640,-2160]],ConstelRot,Epoch2000,ConstellationInfo=function(a,b,c,d){this.symbol=a;this.name=b;this.ra1875=c;this.dec1875=d};exports.ConstellationInfo=ConstellationInfo;
function Constellation(a,b){VerifyNumber(a);VerifyNumber(b);if(-90>b||90<b)throw"Invalid declination angle. Must be -90..+90.";a%=24;0>a&&(a+=24);ConstelRot||(ConstelRot=Rotation_EQJ_EQD(new AstroTime(-45655.74141261017)),Epoch2000=new AstroTime(0));a=new Spherical(b,15*a,1);a=VectorFromSphere(a,Epoch2000);a=RotateVector(ConstelRot,a);a=EquatorFromVector(a);b=10/240;for(var c=b/15,d=$jscomp.makeIterator(ConstelBounds),e=d.next();!e.done;e=d.next()){e=e.value;var f=e[1]*c,g=e[2]*c;if(e[3]*b<=a.dec&&
f<=a.ra&&a.ra<g)return b=ConstelNames[e[0]],new ConstellationInfo(b[0],b[1],a.ra,a.dec)}throw"Unable to find constellation for given coordinates.";}exports.Constellation=Constellation;var EclipseKind;(function(a){a.Penumbral="penumbral";a.Partial="partial";a.Annular="annular";a.Total="total"})(EclipseKind=exports.EclipseKind||(exports.EclipseKind={}));var LunarEclipseInfo=function(a,b,c,d,e,f){this.kind=a;this.obscuration=b;this.peak=c;this.sd_penum=d;this.sd_partial=e;this.sd_total=f};
exports.LunarEclipseInfo=LunarEclipseInfo;var ShadowInfo=function(a,b,c,d,e,f,g){this.time=a;this.u=b;this.r=c;this.k=d;this.p=e;this.target=f;this.dir=g};function CalcShadow(a,b,c,d){var e=(d.x*c.x+d.y*c.y+d.z*c.z)/(d.x*d.x+d.y*d.y+d.z*d.z);return new ShadowInfo(b,e,exports.KM_PER_AU*Math.hypot(e*d.x-c.x,e*d.y-c.y,e*d.z-c.z),+SUN_RADIUS_KM-(1+e)*(SUN_RADIUS_KM-a),-SUN_RADIUS_KM+(1+e)*(SUN_RADIUS_KM+a),c,d)}
function EarthShadow(a){var b=GeoVector(Body.Sun,a,!0);b=new Vector(-b.x,-b.y,-b.z,b.t);var c=GeoMoon(a);return CalcShadow(EARTH_ECLIPSE_RADIUS_KM,a,c,b)}function MoonShadow(a){var b=GeoVector(Body.Sun,a,!0),c=GeoMoon(a),d=new Vector(-c.x,-c.y,-c.z,c.t);c.x-=b.x;c.y-=b.y;c.z-=b.z;return CalcShadow(MOON_MEAN_RADIUS_KM,a,d,c)}
function LocalMoonShadow(a,b){var c=geo_pos(a,b);b=GeoVector(Body.Sun,a,!0);var d=GeoMoon(a);c=new Vector(c[0]-d.x,c[1]-d.y,c[2]-d.z,a);d.x-=b.x;d.y-=b.y;d.z-=b.z;return CalcShadow(MOON_MEAN_RADIUS_KM,a,c,d)}function PlanetShadow(a,b,c){a=GeoVector(a,c,!0);var d=GeoVector(Body.Sun,c,!0),e=new Vector(a.x-d.x,a.y-d.y,a.z-d.z,c);d.x=-a.x;d.y=-a.y;d.z=-a.z;return CalcShadow(b,c,d,e)}function ShadowDistanceSlope(a,b){var c=1/86400,d=b.AddDays(-c);b=b.AddDays(+c);d=a(d);return(a(b).r-d.r)/c}
function PlanetShadowSlope(a,b,c){var d=1/86400,e=PlanetShadow(a,b,c.AddDays(-d));return(PlanetShadow(a,b,c.AddDays(+d)).r-e.r)/d}function PeakEarthShadow(a){var b=a.AddDays(-.03);a=a.AddDays(.03);b=Search(function(c){return ShadowDistanceSlope(EarthShadow,c)},b,a);if(!b)throw"Failed to find peak Earth shadow time.";return EarthShadow(b)}
function PeakMoonShadow(a){var b=a.AddDays(-.03);a=a.AddDays(.03);b=Search(function(c){return ShadowDistanceSlope(MoonShadow,c)},b,a);if(!b)throw"Failed to find peak Moon shadow time.";return MoonShadow(b)}function PeakPlanetShadow(a,b,c){var d=c.AddDays(-1);c=c.AddDays(1);d=Search(function(e){return PlanetShadowSlope(a,b,e)},d,c);if(!d)throw"Failed to find peak planet shadow time.";return PlanetShadow(a,b,d)}
function PeakLocalMoonShadow(a,b){function c(f){return LocalMoonShadow(f,b)}var d=a.AddDays(-.2),e=a.AddDays(.2);d=Search(function(f){return ShadowDistanceSlope(c,f)},d,e);if(!d)throw"PeakLocalMoonShadow: search failure for search_center_time = "+a;return LocalMoonShadow(d,b)}
function ShadowSemiDurationMinutes(a,b,c){var d=c/1440;c=a.AddDays(-d);d=a.AddDays(+d);c=Search(function(e){return-(EarthShadow(e).r-b)},c,a);a=Search(function(e){return+(EarthShadow(e).r-b)},a,d);if(!c||!a)throw"Failed to find shadow semiduration";return 720*(a.ut-c.ut)}function MoonEclipticLatitudeDegrees(a){a=CalcMoon(a);return exports.RAD2DEG*a.geo_eclip_lat}
function Obscuration(a,b,c){if(0>=a)throw"Radius of first disc must be positive.";if(0>=b)throw"Radius of second disc must be positive.";if(0>c)throw"Distance between discs is not allowed to be negative.";if(c>=a+b)return 0;if(0==c)return a<=b?1:b*b/(a*a);var d=(a*a-b*b+c*c)/(2*c),e=a*a-d*d;if(0>=e)return a<=b?1:b*b/(a*a);e=Math.sqrt(e);return(a*a*Math.acos(d/a)-d*e+(b*b*Math.acos((c-d)/b)-(c-d)*e))/(Math.PI*a*a)}
function SolarEclipseObscuration(a,b){var c=new Vector(a.x+b.x,a.y+b.y,a.z+b.z,a.t);a=Math.asin(SUN_RADIUS_AU/c.Length());var d=Math.asin(MOON_POLAR_RADIUS_AU/b.Length());b=AngleBetween(b,c);b=Obscuration(a,d,b*exports.DEG2RAD);return Math.min(.9999,b)}
function SearchLunarEclipse(a){a=MakeTime(a);for(var b=0;12>b;++b){var c=SearchMoonPhase(180,a,40);if(!c)throw"Cannot find full moon.";a=MoonEclipticLatitudeDegrees(c);if(1.8>Math.abs(a)&&(a=PeakEarthShadow(c),a.r<a.p+MOON_MEAN_RADIUS_KM)){b=EclipseKind.Penumbral;var d=c=0,e=0,f=ShadowSemiDurationMinutes(a.time,a.p+MOON_MEAN_RADIUS_KM,200);a.r<a.k+MOON_MEAN_RADIUS_KM&&(b=EclipseKind.Partial,e=ShadowSemiDurationMinutes(a.time,a.k+MOON_MEAN_RADIUS_KM,f),a.r+MOON_MEAN_RADIUS_KM<a.k?(b=EclipseKind.Total,
c=1,d=ShadowSemiDurationMinutes(a.time,a.k-MOON_MEAN_RADIUS_KM,e)):c=Obscuration(MOON_MEAN_RADIUS_KM,a.k,a.r));return new LunarEclipseInfo(b,c,a.time,f,e,d)}a=c.AddDays(10)}throw"Failed to find lunar eclipse within 12 full moons.";}exports.SearchLunarEclipse=SearchLunarEclipse;var GlobalSolarEclipseInfo=function(a,b,c,d,e,f){this.kind=a;this.obscuration=b;this.peak=c;this.distance=d;this.latitude=e;this.longitude=f};exports.GlobalSolarEclipseInfo=GlobalSolarEclipseInfo;
function EclipseKindFromUmbra(a){return.014<a?EclipseKind.Total:EclipseKind.Annular}
function GeoidIntersect(a){var b=EclipseKind.Partial,c=a.time,d=a.r,e=Rotation_EQJ_EQD(a.time),f=RotateVector(e,a.dir),g=RotateVector(e,a.target);f.x*=exports.KM_PER_AU;f.y*=exports.KM_PER_AU;f.z*=exports.KM_PER_AU/EARTH_FLATTENING;g.x*=exports.KM_PER_AU;g.y*=exports.KM_PER_AU;g.z*=exports.KM_PER_AU/EARTH_FLATTENING;var k=EARTH_EQUATORIAL_RADIUS_KM,h=f.x*f.x+f.y*f.y+f.z*f.z,l=-2*(f.x*g.x+f.y*g.y+f.z*g.z);k=l*l-4*h*(g.x*g.x+g.y*g.y+g.z*g.z-k*k);if(0<k){var m=(-l-Math.sqrt(k))/(2*h);b=m*f.x-g.x;h=m*
f.y-g.y;f=(m*f.z-g.z)*EARTH_FLATTENING;m=Math.hypot(b,h)*EARTH_FLATTENING_SQUARED;m=0==m?0<f?90:-90:exports.RAD2DEG*Math.atan(f/m);var n=sidereal_time(c);n=(exports.RAD2DEG*Math.atan2(h,b)-15*n)%360;-180>=n?n+=360:180<n&&(n-=360);e=InverseRotation(e);f=new Vector(b/exports.KM_PER_AU,h/exports.KM_PER_AU,f/exports.KM_PER_AU,a.time);f=RotateVector(e,f);f.x+=a.target.x;f.y+=a.target.y;f.z+=a.target.z;e=CalcShadow(MOON_POLAR_RADIUS_KM,a.time,f,a.dir);if(1E-9<e.r||0>e.r)throw"Unexpected shadow distance from geoid intersection = "+
e.r;b=EclipseKindFromUmbra(e.k);a=b===EclipseKind.Total?1:SolarEclipseObscuration(a.dir,f)}else a=void 0;return new GlobalSolarEclipseInfo(b,a,c,d,m,n)}function NextLunarEclipse(a){a=MakeTime(a);a=a.AddDays(10);return SearchLunarEclipse(a)}exports.NextLunarEclipse=NextLunarEclipse;
function SearchGlobalSolarEclipse(a){var b=a=MakeTime(a);for(a=0;12>a;++a){b=SearchMoonPhase(0,b,40);if(!b)throw"Cannot find new moon";var c=MoonEclipticLatitudeDegrees(b);if(1.8>Math.abs(c)&&(c=PeakMoonShadow(b),c.r<c.p+EARTH_MEAN_RADIUS_KM))return GeoidIntersect(c);b=b.AddDays(10)}throw"Failed to find solar eclipse within 12 full moons.";}exports.SearchGlobalSolarEclipse=SearchGlobalSolarEclipse;
function NextGlobalSolarEclipse(a){a=MakeTime(a);a=a.AddDays(10);return SearchGlobalSolarEclipse(a)}exports.NextGlobalSolarEclipse=NextGlobalSolarEclipse;var EclipseEvent=function(a,b){this.time=a;this.altitude=b};exports.EclipseEvent=EclipseEvent;var LocalSolarEclipseInfo=function(a,b,c,d,e,f,g){this.kind=a;this.obscuration=b;this.partial_begin=c;this.total_begin=d;this.peak=e;this.total_end=f;this.partial_end=g};exports.LocalSolarEclipseInfo=LocalSolarEclipseInfo;
function local_partial_distance(a){return a.p-a.r}function local_total_distance(a){return Math.abs(a.k)-a.r}
function LocalEclipse(a,b){var c=CalcEvent(b,a.time),d=a.time.AddDays(-.2),e=a.time.AddDays(.2),f=LocalEclipseTransition(b,1,local_partial_distance,d,a.time),g=LocalEclipseTransition(b,-1,local_partial_distance,a.time,e);if(a.r<Math.abs(a.k)){d=a.time.AddDays(-.01);e=a.time.AddDays(.01);var k=LocalEclipseTransition(b,1,local_total_distance,d,a.time);var h=LocalEclipseTransition(b,-1,local_total_distance,a.time,e);b=EclipseKindFromUmbra(a.k)}else b=EclipseKind.Partial;a=b===EclipseKind.Total?1:SolarEclipseObscuration(a.dir,
a.target);return new LocalSolarEclipseInfo(b,a,f,k,c,h,g)}function LocalEclipseTransition(a,b,c,d,e){d=Search(function(f){f=LocalMoonShadow(f,a);return b*c(f)},d,e);if(!d)throw"Local eclipse transition search failed.";return CalcEvent(a,d)}function CalcEvent(a,b){a=SunAltitude(b,a);return new EclipseEvent(b,a)}function SunAltitude(a,b){var c=Equator(Body.Sun,a,b,!0,!0);return Horizon(a,b,c.ra,c.dec,"normal").altitude}
function SearchLocalSolarEclipse(a,b){a=MakeTime(a);for(VerifyObserver(b);;){a=SearchMoonPhase(0,a,40);if(!a)throw"Cannot find next new moon";var c=MoonEclipticLatitudeDegrees(a);if(1.8>Math.abs(c)&&(c=PeakLocalMoonShadow(a,b),c.r<c.p&&(c=LocalEclipse(c,b),0<c.partial_begin.altitude||0<c.partial_end.altitude)))return c;a=a.AddDays(10)}}exports.SearchLocalSolarEclipse=SearchLocalSolarEclipse;function NextLocalSolarEclipse(a,b){a=MakeTime(a);a=a.AddDays(10);return SearchLocalSolarEclipse(a,b)}
exports.NextLocalSolarEclipse=NextLocalSolarEclipse;var TransitInfo=function(a,b,c,d){this.start=a;this.peak=b;this.finish=c;this.separation=d};exports.TransitInfo=TransitInfo;function PlanetShadowBoundary(a,b,c,d){a=PlanetShadow(b,c,a);return d*(a.r-a.p)}function PlanetTransitBoundary(a,b,c,d,e){c=Search(function(f){return PlanetShadowBoundary(f,a,b,e)},c,d);if(!c)throw"Planet transit boundary search failed";return c}
function SearchTransit(a,b){b=MakeTime(b);switch(a){case Body.Mercury:var c=2439.7;break;case Body.Venus:c=6051.8;break;default:throw"Invalid body: "+a;}for(;;){var d=SearchRelativeLongitude(a,0,b);if(.4>AngleFromSun(a,d)&&(b=PeakPlanetShadow(a,c,d),b.r<b.p)){d=b.time.AddDays(-1);d=PlanetTransitBoundary(a,c,d,b.time,-1);var e=b.time.AddDays(1);c=PlanetTransitBoundary(a,c,b.time,e,1);a=60*AngleFromSun(a,b.time);return new TransitInfo(d,b.time,c,a)}b=d.AddDays(10)}}exports.SearchTransit=SearchTransit;
function NextTransit(a,b){b=MakeTime(b);b=b.AddDays(100);return SearchTransit(a,b)}exports.NextTransit=NextTransit;var NodeEventKind;(function(a){a[a.Invalid=0]="Invalid";a[a.Ascending=1]="Ascending";a[a.Descending=-1]="Descending"})(NodeEventKind=exports.NodeEventKind||(exports.NodeEventKind={}));var NodeEventInfo=function(a,b){this.kind=a;this.time=b};exports.NodeEventInfo=NodeEventInfo;var MoonNodeStepDays=10;
function SearchMoonNode(a){var b=MakeTime(a),c=EclipticGeoMoon(b);for(a={};;a={$jscomp$loop$prop$kind$33:a.$jscomp$loop$prop$kind$33}){var d=b.AddDays(MoonNodeStepDays),e=EclipticGeoMoon(d);if(0>=c.lat*e.lat){a.$jscomp$loop$prop$kind$33=e.lat>c.lat?NodeEventKind.Ascending:NodeEventKind.Descending;b=Search(function(f){return function(g){return f.$jscomp$loop$prop$kind$33*EclipticGeoMoon(g).lat}}(a),b,d);if(!b)throw"Could not find moon node.";return new NodeEventInfo(a.$jscomp$loop$prop$kind$33,b)}b=
d;c=e}}exports.SearchMoonNode=SearchMoonNode;
function NextMoonNode(a){var b=a.time.AddDays(MoonNodeStepDays);b=SearchMoonNode(b);switch(a.kind){case NodeEventKind.Ascending:if(b.kind!==NodeEventKind.Descending)throw"Internal error: previous node was ascending, but this node was: "+b.kind;break;case NodeEventKind.Descending:if(b.kind!==NodeEventKind.Ascending)throw"Internal error: previous node was descending, but this node was: "+b.kind;break;default:throw"Previous node has an invalid node kind: "+a.kind;}return b}exports.NextMoonNode=NextMoonNode;
var AxisInfo=function(a,b,c,d){this.ra=a;this.dec=b;this.spin=c;this.north=d};exports.AxisInfo=AxisInfo;function EarthRotationAxis(a){var b=nutation([0,0,1],a,PrecessDirection.Into2000);b=precession(b,a,PrecessDirection.Into2000);b=new Vector(b[0],b[1],b[2],a);var c=EquatorFromVector(b);return new AxisInfo(c.ra,c.dec,190.41375788700253+360.9856122880876*a.ut,b)}
function RotationAxis(a,b){b=MakeTime(b);var c=b.tt,d=c/36525;switch(a){case Body.Sun:a=286.13;var e=63.87;c=84.176+14.1844*c;break;case Body.Mercury:a=281.0103-.0328*d;e=61.4155-.0049*d;c=329.5988+6.1385108*c+.01067257*Math.sin(exports.DEG2RAD*(174.7910857+4.092335*c))-.00112309*Math.sin(exports.DEG2RAD*(349.5821714+8.18467*c))-1.104E-4*Math.sin(exports.DEG2RAD*(164.3732571+12.277005*c))-2.539E-5*Math.sin(exports.DEG2RAD*(339.1643429+16.36934*c))-5.71E-6*Math.sin(exports.DEG2RAD*(153.9554286+20.461675*
c));break;case Body.Venus:a=272.76;e=67.16;c=160.2-1.4813688*c;break;case Body.Earth:return EarthRotationAxis(b);case Body.Moon:var f=exports.DEG2RAD*(125.045-.0529921*c),g=exports.DEG2RAD*(250.089-.1059842*c),k=exports.DEG2RAD*(260.008+13.0120009*c),h=exports.DEG2RAD*(176.625+13.3407154*c),l=exports.DEG2RAD*(357.529+.9856003*c),m=exports.DEG2RAD*(311.589+26.4057084*c),n=exports.DEG2RAD*(134.963+13.064993*c),p=exports.DEG2RAD*(276.617+.3287146*c),r=exports.DEG2RAD*(34.226+1.7484877*c),q=exports.DEG2RAD*
(15.134-.1589763*c),t=exports.DEG2RAD*(119.743+.0036096*c),H=exports.DEG2RAD*(239.961+.1643573*c),F=exports.DEG2RAD*(25.053+12.9590088*c);a=269.9949+.0031*d-3.8787*Math.sin(f)-.1204*Math.sin(g)+.07*Math.sin(k)-.0172*Math.sin(h)+.0072*Math.sin(m)-.0052*Math.sin(q)+.0043*Math.sin(F);e=66.5392+.013*d+1.5419*Math.cos(f)+.0239*Math.cos(g)-.0278*Math.cos(k)+.0068*Math.cos(h)-.0029*Math.cos(m)+9E-4*Math.cos(n)+8E-4*Math.cos(q)-9E-4*Math.cos(F);c=38.3213+(13.17635815-1.4E-12*c)*c+3.561*Math.sin(f)+.1208*
Math.sin(g)-.0642*Math.sin(k)+.0158*Math.sin(h)+.0252*Math.sin(l)-.0066*Math.sin(m)-.0047*Math.sin(n)-.0046*Math.sin(p)+.0028*Math.sin(r)+.0052*Math.sin(q)+.004*Math.sin(t)+.0019*Math.sin(H)-.0044*Math.sin(F);break;case Body.Mars:a=317.269202-.10927547*d+6.8E-5*Math.sin(exports.DEG2RAD*(198.991226+19139.4819985*d))+2.38E-4*Math.sin(exports.DEG2RAD*(226.292679+38280.8511281*d))+5.2E-5*Math.sin(exports.DEG2RAD*(249.663391+57420.7251593*d))+9E-6*Math.sin(exports.DEG2RAD*(266.18351+76560.636795*d))+.419057*
Math.sin(exports.DEG2RAD*(79.398797+.5042615*d));e=54.432516-.05827105*d+5.1E-5*Math.cos(exports.DEG2RAD*(122.433576+19139.9407476*d))+1.41E-4*Math.cos(exports.DEG2RAD*(43.058401+38280.8753272*d))+3.1E-5*Math.cos(exports.DEG2RAD*(57.663379+57420.7517205*d))+5E-6*Math.cos(exports.DEG2RAD*(79.476401+76560.6495004*d))+1.591274*Math.cos(exports.DEG2RAD*(166.325722+.5042615*d));c=176.049863+350.891982443297*c+1.45E-4*Math.sin(exports.DEG2RAD*(129.071773+19140.0328244*d))+1.57E-4*Math.sin(exports.DEG2RAD*
(36.352167+38281.0473591*d))+4E-5*Math.sin(exports.DEG2RAD*(56.668646+57420.929536*d))+1E-6*Math.sin(exports.DEG2RAD*(67.364003+76560.2552215*d))+1E-6*Math.sin(exports.DEG2RAD*(104.79268+95700.4387578*d))+.584542*Math.sin(exports.DEG2RAD*(95.391654+.5042615*d));break;case Body.Jupiter:e=exports.DEG2RAD*(99.360714+4850.4046*d);f=exports.DEG2RAD*(175.895369+1191.9605*d);g=exports.DEG2RAD*(300.323162+262.5475*d);k=exports.DEG2RAD*(114.012305+6070.2476*d);h=exports.DEG2RAD*(49.511251+64.3*d);a=268.056595-
.006499*d+1.17E-4*Math.sin(e)+9.38E-4*Math.sin(f)+.001432*Math.sin(g)+3E-5*Math.sin(k)+.00215*Math.sin(h);e=64.495303+.002413*d+5E-5*Math.cos(e)+4.04E-4*Math.cos(f)+6.17E-4*Math.cos(g)-1.3E-5*Math.cos(k)+9.26E-4*Math.cos(h);c=284.95+870.536*c;break;case Body.Saturn:a=40.589-.036*d;e=83.537-.004*d;c=38.9+810.7939024*c;break;case Body.Uranus:a=257.311;e=-15.175;c=203.81-501.1600928*c;break;case Body.Neptune:d=exports.DEG2RAD*(357.85+52.316*d);a=299.36+.7*Math.sin(d);e=43.46-.51*Math.cos(d);c=249.978+
541.1397757*c-.48*Math.sin(d);break;case Body.Pluto:a=132.993;e=-6.163;c=302.695+56.3625225*c;break;default:throw"Invalid body: "+a;}d=e*exports.DEG2RAD;f=a*exports.DEG2RAD;g=Math.cos(d);b=new Vector(g*Math.cos(f),g*Math.sin(f),Math.sin(d),b);return new AxisInfo(a/15,e,c,b)}exports.RotationAxis=RotationAxis;
function LagrangePoint(a,b,c,d){var e=MakeTime(b);b=MassProduct(c);var f=MassProduct(d);c===Body.Earth&&d===Body.Moon?(c=new StateVector(0,0,0,0,0,0,e),d=GeoMoonState(e)):(c=HelioState(c,e),d=HelioState(d,e));return LagrangePointFast(a,c,b,d,f)}exports.LagrangePoint=LagrangePoint;
function LagrangePointFast(a,b,c,d,e){if(1>a||5<a)throw"Invalid lagrange point "+a;if(!Number.isFinite(c)||0>=c)throw"Major mass must be a positive number.";if(!Number.isFinite(e)||0>=e)throw"Minor mass must be a negative number.";var f=d.x-b.x,g=d.y-b.y,k=d.z-b.z,h=f*f+g*g+k*k,l=Math.sqrt(h),m=d.vx-b.vx,n=d.vy-b.vy;d=d.vz-b.vz;if(4===a||5===a){h=g*d-k*n;c=k*m-f*d;var p=f*n-g*m,r=c*k-p*g;p=p*f-h*k;h=h*g-c*f;c=Math.sqrt(r*r+p*p+h*h);r/=c;p/=c;h/=c;f/=l;g/=l;k/=l;a=4==a?.8660254037844386:-.8660254037844386;
c=.5*f+a*r;e=.5*g+a*p;var q=.5*k+a*h,t=m*f+n*g+d*k;m=m*r+n*p+d*h;b=new StateVector(l*c,l*e,l*q,t*c+m*(.5*r-a*f),t*e+m*(.5*p-a*g),t*q+m*(.5*h-a*k),b.t)}else{r=e/(c+e)*-l;p=c/(c+e)*+l;h=(c+e)/(h*l);if(1===a||2===a)q=c/(c+e)*Math.cbrt(e/(3*c)),c=-c,1==a?(q=1-q,a=+e):(q=1+q,a=-e);else if(3===a)q=(7/12*e-c)/(e+c),c=+c,a=+e;else throw"Invalid Langrage point "+a+". Must be an integer 1..5.";e=l*q-r;do q=e-r,t=e-p,q=(h*e+c/(q*q)+a/(t*t))/(h-2*c/(q*q*q)-2*a/(t*t*t)),e-=q;while(1E-14<Math.abs(q/l));q=(e-r)/
l;b=new StateVector(q*f,q*g,q*k,q*m,q*n,q*d,b.t)}return b}exports.LagrangePointFast=LagrangePointFast;
var GravitySimulator=function(a,b,c){b=MakeTime(b);this.originBody=a;for(var d=$jscomp.makeIterator(c),e=d.next();!e.done;e=d.next())if(e.value.t.tt!==b.tt)throw"Inconsistent times in bodyStates";d=[];e=GravitySimulator.CalcSolarSystem(b);this.curr=new GravSimEndpoint(b,e,d);a=this.InternalBodyState(a);c=$jscomp.makeIterator(c);for(e=c.next();!e.done;e=c.next()){var f=e.value;e=new TerseVector(f.x+a.r.x,f.y+a.r.y,f.z+a.r.z);f=new TerseVector(f.vx+a.v.x,f.vy+a.v.y,f.vz+a.v.z);var g=TerseVector.zero();
d.push(new body_grav_calc_t(b.tt,e,f,g))}this.CalcBodyAccelerations();this.prev=this.Duplicate()};
GravitySimulator.prototype.Update=function(a){a=MakeTime(a);var b=a.tt-this.curr.time.tt;if(0===b)this.prev=this.Duplicate();else{this.Swap();this.curr.time=a;this.curr.gravitators=GravitySimulator.CalcSolarSystem(a);for(var c=0;c<this.curr.bodies.length;++c){var d=this.prev.bodies[c];this.curr.bodies[c].r=UpdatePosition(b,d.r,d.v,d.a)}this.CalcBodyAccelerations();for(c=0;c<this.curr.bodies.length;++c){d=this.prev.bodies[c];var e=this.curr.bodies[c],f=d.a.mean(e.a);e.tt=a.tt;e.r=UpdatePosition(b,
d.r,d.v,f);e.v=UpdateVelocity(b,d.v,f)}this.CalcBodyAccelerations()}b=[];c=this.InternalBodyState(this.originBody);d=$jscomp.makeIterator(this.curr.bodies);for(e=d.next();!e.done;e=d.next())e=e.value,b.push(new StateVector(e.r.x-c.r.x,e.r.y-c.r.y,e.r.z-c.r.z,e.v.x-c.v.x,e.v.y-c.v.y,e.v.z-c.v.z,a));return b};GravitySimulator.prototype.Swap=function(){var a=this.curr;this.curr=this.prev;this.prev=a};
GravitySimulator.prototype.SolarSystemBodyState=function(a){a=this.InternalBodyState(a);var b=this.InternalBodyState(this.originBody);return ExportState(a.sub(b),this.curr.time)};GravitySimulator.prototype.InternalBodyState=function(a){if(a===Body.SSB)return new body_state_t(this.curr.time.tt,TerseVector.zero(),TerseVector.zero());var b=this.curr.gravitators[a];if(b)return b;throw"Invalid body: "+a;};
GravitySimulator.CalcSolarSystem=function(a){var b={},c=new body_state_t(a.tt,TerseVector.zero(),TerseVector.zero());b[Body.Mercury]=AdjustBarycenterPosVel(c,a.tt,Body.Mercury,MERCURY_GM);b[Body.Venus]=AdjustBarycenterPosVel(c,a.tt,Body.Venus,VENUS_GM);b[Body.Earth]=AdjustBarycenterPosVel(c,a.tt,Body.Earth,EARTH_GM+MOON_GM);b[Body.Mars]=AdjustBarycenterPosVel(c,a.tt,Body.Mars,MARS_GM);b[Body.Jupiter]=AdjustBarycenterPosVel(c,a.tt,Body.Jupiter,JUPITER_GM);b[Body.Saturn]=AdjustBarycenterPosVel(c,a.tt,
Body.Saturn,SATURN_GM);b[Body.Uranus]=AdjustBarycenterPosVel(c,a.tt,Body.Uranus,URANUS_GM);b[Body.Neptune]=AdjustBarycenterPosVel(c,a.tt,Body.Neptune,NEPTUNE_GM);for(var d in b)b[d].r.decr(c.r),b[d].v.decr(c.v);b[Body.Sun]=new body_state_t(a.tt,c.r.neg(),c.v.neg());return b};
GravitySimulator.prototype.CalcBodyAccelerations=function(){for(var a=$jscomp.makeIterator(this.curr.bodies),b=a.next();!b.done;b=a.next())b=b.value,b.a=TerseVector.zero(),GravitySimulator.AddAcceleration(b.a,b.r,this.curr.gravitators[Body.Sun].r,SUN_GM),GravitySimulator.AddAcceleration(b.a,b.r,this.curr.gravitators[Body.Mercury].r,MERCURY_GM),GravitySimulator.AddAcceleration(b.a,b.r,this.curr.gravitators[Body.Venus].r,VENUS_GM),GravitySimulator.AddAcceleration(b.a,b.r,this.curr.gravitators[Body.Earth].r,
EARTH_GM+MOON_GM),GravitySimulator.AddAcceleration(b.a,b.r,this.curr.gravitators[Body.Mars].r,MARS_GM),GravitySimulator.AddAcceleration(b.a,b.r,this.curr.gravitators[Body.Jupiter].r,JUPITER_GM),GravitySimulator.AddAcceleration(b.a,b.r,this.curr.gravitators[Body.Saturn].r,SATURN_GM),GravitySimulator.AddAcceleration(b.a,b.r,this.curr.gravitators[Body.Uranus].r,URANUS_GM),GravitySimulator.AddAcceleration(b.a,b.r,this.curr.gravitators[Body.Neptune].r,NEPTUNE_GM)};
GravitySimulator.AddAcceleration=function(a,b,c,d){var e=c.x-b.x,f=c.y-b.y;b=c.z-b.z;c=e*e+f*f+b*b;d/=c*Math.sqrt(c);a.x+=e*d;a.y+=f*d;a.z+=b*d};GravitySimulator.prototype.Duplicate=function(){var a={};for(b in this.curr.gravitators)a[b]=this.curr.gravitators[b].clone();var b=[];for(var c=$jscomp.makeIterator(this.curr.bodies),d=c.next();!d.done;d=c.next())b.push(d.value.clone());return new GravSimEndpoint(this.curr.time,a,b)};
$jscomp.global.Object.defineProperties(GravitySimulator.prototype,{OriginBody:{configurable:!0,enumerable:!0,get:function(){return this.originBody}},Time:{configurable:!0,enumerable:!0,get:function(){return this.curr.time}}});exports.GravitySimulator=GravitySimulator;var GravSimEndpoint=function(a,b,c){this.time=a;this.gravitators=b;this.bodies=c};


return exports;
})();

/**
 * 占星排盘引擎（纯 JS）。
 *
 * 行星位置来自内联的 astronomy-engine（VSOP87/ELP2000 截断），与 Swiss Ephemeris
 * 交叉校验最大偏差 13 角秒。宫位系统自行实现：Placidus 按「半弧三等分」
 * 定义做数值求根，并与 swisseph 校准。
 */


const DEG = Math.PI / 180;
const RAD = 180 / Math.PI;

const SIGN_ZH = [
  '白羊座', '金牛座', '双子座', '巨蟹座', '狮子座', '处女座',
  '天秤座', '天蝎座', '射手座', '摩羯座', '水瓶座', '双鱼座',
];
const SIGN_EN = [
  'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
  'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces',
];
const SIGN_GLYPH = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'];

const PLANETS = [
  { key: 'Sun', zh: '太阳', en: 'Sun', glyph: '☉' },
  { key: 'Moon', zh: '月亮', en: 'Moon', glyph: '☽' },
  { key: 'Mercury', zh: '水星', en: 'Mercury', glyph: '☿' },
  { key: 'Venus', zh: '金星', en: 'Venus', glyph: '♀' },
  { key: 'Mars', zh: '火星', en: 'Mars', glyph: '♂' },
  { key: 'Jupiter', zh: '木星', en: 'Jupiter', glyph: '♃' },
  { key: 'Saturn', zh: '土星', en: 'Saturn', glyph: '♄' },
  { key: 'Uranus', zh: '天王星', en: 'Uranus', glyph: '♅' },
  { key: 'Neptune', zh: '海王星', en: 'Neptune', glyph: '♆' },
  { key: 'Pluto', zh: '冥王星', en: 'Pluto', glyph: '♇' },
];

const norm = (x) => ((x % 360) + 360) % 360;
const norm180 = (x) => {
  const v = norm(x);
  return v > 180 ? v - 360 : v;
};
const round = (x, n = 4) => Math.round(x * 10 ** n) / 10 ** n;

/* ------------------------------------------------------------------ 时间 */

function zoneOffsetMs(ts, tz) {
  const dtf = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    hour12: false,
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  });
  const parts = {};
  for (const p of dtf.formatToParts(new Date(ts))) parts[p.type] = p.value;
  const asUtc = Date.UTC(
    Number(parts.year), Number(parts.month) - 1, Number(parts.day),
    Number(parts.hour) % 24, Number(parts.minute), Number(parts.second),
  );
  return asUtc - Math.floor(ts / 1000) * 1000;
}

/** 某瞬间在指定时区的本地钟表时间分量。 */
function localParts(date, tz) {
  const dtf = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    hour12: false,
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit',
  });
  const p = {};
  for (const x of dtf.formatToParts(date)) p[x.type] = x.value;
  return {
    year: Number(p.year),
    month: Number(p.month),
    day: Number(p.day),
    hour: Number(p.hour) % 24,
    minute: Number(p.minute),
  };
}

/** IANA 时区下的本地钟表时间 -> UTC 瞬间（迭代处理历史夏令时）。 */
function localToUtc(y, mo, d, h, mi, tz) {
  const wall = Date.UTC(y, mo - 1, d, h, mi, 0);
  if (!tz || tz === 'UTC') return new Date(wall);
  let ts = wall;
  for (let i = 0; i < 5; i += 1) {
    const next = wall - zoneOffsetMs(ts, tz);
    if (next === ts) break;
    ts = next;
  }
  return new Date(ts);
}

/* ------------------------------------------------------------ 天文基础量 */

function eclipticVec(bodyKey, date) {
  const time = new A.AstroTime(date);
  const vec = A.GeoVector(A.Body[bodyKey], time, true);
  const rot = A.Rotation_EQJ_ECT(time);
  return A.RotateVector(rot, vec);
}

function eclipticCoords(bodyKey, date) {
  const sph = A.SphereFromVector(eclipticVec(bodyKey, date));
  return { lon: norm(sph.lon), lat: sph.lat };
}

function obliquity(date) {
  const m = A.Rotation_EQJ_ECT(new A.AstroTime(date)).rot;
  return Math.acos(Math.min(1, Math.abs(m[1][1]))) * RAD;
}

function localSiderealTime(date, lonEast) {
  const jd = date.getTime() / 86400000 + 2440587.5;
  const T = (jd - 2451545.0) / 36525;
  const gmst = 280.46061837 + 360.98564736629 * (jd - 2451545.0)
    + 0.000387933 * T * T - (T * T * T) / 38710000;
  return norm(norm(gmst) + lonEast);
}

function eclToEq(lon, eps) {
  const ra = norm(Math.atan2(Math.sin(lon * DEG) * Math.cos(eps * DEG), Math.cos(lon * DEG)) * RAD);
  const dec = Math.asin(Math.sin(eps * DEG) * Math.sin(lon * DEG)) * RAD;
  return { ra, dec };
}

function raToEcl(ra, eps) {
  return norm(Math.atan2(Math.sin(ra * DEG), Math.cos(ra * DEG) * Math.cos(eps * DEG)) * RAD);
}

/* ------------------------------------------------------------------ 宫位 */

function semiArcs(lon, eps, phiLat) {
  const { dec } = eclToEq(lon, eps);
  const t = Math.tan(phiLat * DEG) * Math.tan(dec * DEG);
  const ad = Math.abs(t) <= 1 ? Math.asin(t) * RAD : Math.sign(t) * 90;
  return { dsa: 90 + ad, nsa: 90 - ad };
}

/**
 * 求满足 ra - ramc - offset(dsa,nsa) = 0 (mod 360) 的黄道点。
 *
 * 约定 HA = RAMC - RA（即 LST - RA）。上升点 HA = -dsa，
 * 故 ra - ramc = +dsa。各宫：
 *   cusp11 -> offset = dsa/3, cusp12 -> 2dsa/3, ASC -> dsa,
 *   cusp2  -> dsa + nsa/3, cusp3 -> dsa + 2nsa/3
 */
function solveCusp(ramc, eps, phiLat, offsetFn) {
  const g = (lon) => {
    const { ra } = eclToEq(lon, eps);
    const { dsa, nsa } = semiArcs(lon, eps, phiLat);
    return norm180(ra - ramc - offsetFn(dsa, nsa));
  };
  const step = 0.25;
  let prevLon = 0;
  let prev = g(0);
  for (let lon = step; lon <= 360; lon += step) {
    const cur = g(lon);
    if (Math.abs(prev) < 45 && Math.abs(cur) < 45 && prev <= 0 && cur > 0) {
      let lo = prevLon;
      let hi = lon;
      for (let i = 0; i < 60; i += 1) {
        const mid = (lo + hi) / 2;
        if (g(mid) <= 0) lo = mid;
        else hi = mid;
      }
      return norm((lo + hi) / 2);
    }
    prevLon = lon;
    prev = cur;
  }
  throw new Error('宫位求解失败：该纬度下 Placidus 无解');
}

const HOUSE_SYSTEMS = ['placidus', 'whole', 'equal', 'porphyry'];

function computeHouses(date, lat, lonEast, system = 'placidus') {
  if (!HOUSE_SYSTEMS.includes(system)) {
    throw new Error(`不支持的宫位系统: ${system}（可选 ${HOUSE_SYSTEMS.join(', ')}）`);
  }
  const eps = obliquity(date);
  const ramc = localSiderealTime(date, lonEast);
  const mc = raToEcl(ramc, eps);
  const asc = solveCusp(ramc, eps, lat, (dsa) => dsa);

  if (system === 'whole') {
    const start = Math.floor(asc / 30) * 30;
    const cusps = Array.from({ length: 12 }, (_, i) => norm(start + i * 30));
    return { system, eps, ramc, mc, asc: cusps[0], cusps };
  }
  if (system === 'equal') {
    const cusps = Array.from({ length: 12 }, (_, i) => norm(asc + i * 30));
    return { system, eps, ramc, mc, asc, cusps };
  }
  if (system === 'porphyry') {
    // 三分 MC→ASC 与 ASC→IC 两段弧，对宫由 5/6/8/9 反推
    const arc1 = norm(asc - mc) / 3;
    const arc2 = norm(mc + 180 - asc) / 3;
    const cusps = new Array(12);
    cusps[9] = mc;                     // 10
    cusps[10] = norm(mc + arc1);       // 11
    cusps[11] = norm(mc + 2 * arc1);   // 12
    cusps[0] = asc;                    // 1
    cusps[1] = norm(asc + arc2);       // 2
    cusps[2] = norm(asc + 2 * arc2);   // 3
    cusps[3] = norm(mc + 180);         // 4
    cusps[4] = norm(cusps[10] + 180);  // 5
    cusps[5] = norm(cusps[11] + 180);  // 6
    cusps[6] = norm(cusps[0] + 180);   // 7
    cusps[7] = norm(cusps[1] + 180);   // 8
    cusps[8] = norm(cusps[2] + 180);   // 9
    return { system, eps, ramc, mc, asc, cusps };
  }

  const c11 = solveCusp(ramc, eps, lat, (dsa) => dsa / 3);
  const c12 = solveCusp(ramc, eps, lat, (dsa) => (2 * dsa) / 3);
  const c2 = solveCusp(ramc, eps, lat, (dsa, nsa) => dsa + nsa / 3);
  const c3 = solveCusp(ramc, eps, lat, (dsa, nsa) => dsa + (2 * nsa) / 3);

  const cusps = new Array(12);
  cusps[0] = asc;                     // 1
  cusps[1] = c2;                      // 2
  cusps[2] = c3;                      // 3
  cusps[3] = norm(mc + 180);          // 4
  cusps[10] = c11;                    // 11
  cusps[11] = c12;                    // 12
  cusps[4] = norm(c11 + 180);         // 5
  cusps[5] = norm(c12 + 180);         // 6
  cusps[6] = norm(asc + 180);         // 7
  cusps[7] = norm(c2 + 180);          // 8
  cusps[8] = norm(c3 + 180);          // 9
  cusps[9] = mc;                      // 10
  return { system, eps, ramc, mc, asc, cusps };
}

function houseOf(lon, cusps) {
  const L = norm(lon);
  for (let i = 0; i < 12; i += 1) {
    const span = norm(cusps[(i + 1) % 12] - cusps[i]);
    if (norm(L - cusps[i]) < span) return i + 1;
  }
  return 12;
}

/* ------------------------------------------------------------------ 相位 */

const ASPECTS = [
  { key: 'conjunction', zh: '合相', glyph: '☌', angle: 0 },
  { key: 'opposition', zh: '对分相', glyph: '☍', angle: 180 },
  { key: 'trine', zh: '三分相', glyph: '△', angle: 120 },
  { key: 'square', zh: '四分相', glyph: '□', angle: 90 },
  { key: 'sextile', zh: '六分相', glyph: '⚹', angle: 60 },
  { key: 'quincunx', zh: '梅花相位', glyph: '⚻', angle: 150 },
  { key: 'semisquare', zh: '半四分相', glyph: '∠', angle: 45 },
  { key: 'sesquiquadrate', zh: '补半四分相', glyph: '⚼', angle: 135 },
  { key: 'semisextile', zh: '半六分相', glyph: '⚺', angle: 30 },
];

/** 基础容许度；日月参与时放宽 2°。 */
const BASE_ORB = {
  conjunction: 8, opposition: 8, trine: 7, square: 7,
  sextile: 5, quincunx: 3, semisquare: 2, sesquiquadrate: 2, semisextile: 2,
};
const HARD = new Set(['opposition', 'square', 'quincunx', 'semisquare', 'sesquiquadrate']);
const LUMINARIES = new Set(['Sun', 'Moon']);

function findAspects(pointsA, pointsB = null) {
  const same = pointsB === null;
  const other = pointsB ?? pointsA;
  const list = [];
  for (let i = 0; i < pointsA.length; i += 1) {
    for (let j = same ? i + 1 : 0; j < other.length; j += 1) {
      const a = pointsA[i];
      const b = other[j];
      if (same && a.key === b.key) continue;
      const sep = Math.abs(norm180(b.lon - a.lon));
      for (const asp of ASPECTS) {
        let orb = BASE_ORB[asp.key];
        if (LUMINARIES.has(a.key) || LUMINARIES.has(b.key)) orb += 2;
        const diff = Math.abs(sep - asp.angle);
        if (diff <= orb) {
          list.push({
            a: a.key, b: b.key, aZh: a.zh, bZh: b.zh,
            aspect: asp.key, aspectZh: asp.zh, glyph: asp.glyph,
            angle: asp.angle,
            orb: round(diff, 2),
            hard: HARD.has(asp.key),
            exact: diff < 1,
          });
          break;
        }
      }
    }
  }
  return list.sort((x, y) => x.orb - y.orb);
}

/* ----------------------------------------------------------- 星座与平衡 */

function signOf(lon) {
  const L = norm(lon);
  const idx = Math.min(11, Math.floor(L / 30));
  return {
    index: idx,
    zh: SIGN_ZH[idx],
    en: SIGN_EN[idx],
    glyph: SIGN_GLYPH[idx],
    degree: round(L % 30, 2),
  };
}

const ELEMENTS = ['火', '土', '风', '水'];
const MODALITIES = ['基本', '固定', '变动'];

function balance(planets) {
  const elements = { 火: 0, 土: 0, 风: 0, 水: 0 };
  const modalities = { 基本: 0, 固定: 0, 变动: 0 };
  const polarity = { 阳性: 0, 阴性: 0 };
  for (const p of planets) {
    elements[ELEMENTS[p.sign.index % 4]] += 1;
    modalities[MODALITIES[p.sign.index % 3]] += 1;
    polarity[p.sign.index % 2 === 0 ? '阳性' : '阴性'] += 1;
  }
  return { elements, modalities, polarity };
}

/* -------------------------------------------------------------- 尊贵表 */

const MODERN_RULER = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury',
  'Venus', 'Pluto', 'Jupiter', 'Saturn', 'Uranus', 'Neptune'];
const TRAD_RULER = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury',
  'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter'];
const EXALT = { 0: 'Sun', 1: 'Moon', 3: 'Jupiter', 5: 'Mercury', 6: 'Saturn', 9: 'Mars', 11: 'Venus' };

const RULED_BY = (planet, table) => table
  .map((p, sign) => (p === planet ? sign : -1))
  .filter((s) => s >= 0);
const EXALTED_AT = (planet) => Object.entries(EXALT)
  .filter(([, p]) => p === planet)
  .map(([s]) => Number(s));

function dignityOf(planetKey, signIndex) {
  const out = [];
  const ruled = RULED_BY(planetKey, MODERN_RULER);
  const ruledTrad = RULED_BY(planetKey, TRAD_RULER);
  if (ruled.includes(signIndex)) out.push('入庙');
  else if (ruledTrad.includes(signIndex)) out.push('入庙(传统)');

  if ((EXALTED_AT(planetKey) ?? []).includes(signIndex)) out.push('旺相');

  const detriment = [...ruled, ...ruledTrad].map((s) => (s + 6) % 12);
  if (detriment.includes(signIndex) && !ruled.includes(signIndex)) out.push('落陷');

  const fall = EXALTED_AT(planetKey).map((s) => (s + 6) % 12);
  if (fall.includes(signIndex)) out.push('弱势');
  return out;
}

/* ------------------------------------------------------------ 月亮交点 */

/**
 * 真交点：由月球瞬时位置与速度求轨道面法线，再取与黄道的交线。
 * 速度用 ±30 分钟的差分估计。
 */
function trueNode(date) {
  const dt = 30 * 60 * 1000;
  const p0 = eclipticVec('Moon', new Date(date.getTime() - dt));
  const p1 = eclipticVec('Moon', new Date(date.getTime() + dt));
  const r = { x: p1.x - p0.x, y: p1.y - p0.y, z: p1.z - p0.z };
  const m = eclipticVec('Moon', date);
  // 轨道面法线 h = m × r
  const h = {
    x: m.y * r.z - m.z * r.y,
    y: m.z * r.x - m.x * r.z,
    z: m.x * r.y - m.y * r.x,
  };
  // 交线方向 = ẑ × h  = (-h.y, h.x, 0)
  let lon = Math.atan2(h.x, -h.y) * RAD;
  return norm(lon);
}

/* ------------------------------------------------------------ 主计算入口 */

function computeChart(input) {
  const {
    year, month, day, hour = 0, minute = 0,
    tz = 'Asia/Shanghai', lat, lon,
    houseSystem = 'placidus',
  } = input;

  for (const [k, v] of Object.entries({ year, month, day, lat, lon })) {
    if (!Number.isFinite(Number(v))) throw new Error(`缺少或非法的参数: ${k}`);
  }
  const Y = Number(year);
  const M = Number(month);
  const D = Number(day);
  if (!Number.isInteger(Y) || Y < 1 || Y > 9999) throw new Error(`年份超出范围: ${year}`);
  if (!Number.isInteger(M) || M < 1 || M > 12) throw new Error(`月份须在 1-12: ${month}`);
  if (!Number.isInteger(D) || D < 1 || D > 31) throw new Error(`日期须在 1-31: ${day}`);
  // 拒绝 2 月 30 日这类不存在的日期（Date.UTC 会静默滚到下个月）
  const probe = new Date(Date.UTC(Y, M - 1, D));
  if (probe.getUTCMonth() !== M - 1 || probe.getUTCDate() !== D) {
    throw new Error(`该日期不存在: ${Y}-${M}-${D}`);
  }
  if (Math.abs(lat) > 66.5 && houseSystem === 'placidus') {
    throw new Error('Placidus 在 |纬度| > 66.5° 处无定义，请改用 whole 或 equal');
  }

  const date = localToUtc(Number(year), Number(month), Number(day), Number(hour), Number(minute), tz);
  if (Number.isNaN(date.getTime())) throw new Error('本地时间无法解析');

  const houses = computeHouses(date, Number(lat), Number(lon), houseSystem);
  const cusps = houses.cusps;

  const planets = PLANETS.map((p) => {
    const { lon: L, lat: B } = eclipticCoords(p.key, date);
    const later = eclipticCoords(p.key, new Date(date.getTime() + 3600 * 1000));
    const speed = norm180(later.lon - L);
    const sign = signOf(L);
    return {
      key: p.key, zh: p.zh, en: p.en, glyph: p.glyph,
      lon: round(L), lat: round(B),
      sign,
      retrograde: speed < 0,
      speed: round(speed, 3),
      house: houseOf(L, cusps),
      dignity: dignityOf(p.key, sign.index),
    };
  });

  const nn = trueNode(date);
  const nodes = [
    { key: 'NorthNode', zh: '北交点', glyph: '☊', lon: round(nn), sign: signOf(nn), house: houseOf(nn, cusps) },
    { key: 'SouthNode', zh: '南交点', glyph: '☋', lon: round(norm(nn + 180)), sign: signOf(norm(nn + 180)), house: houseOf(norm(nn + 180), cusps) },
  ];

  const angles = [
    { key: 'ASC', zh: '上升', en: 'Ascendant', lon: round(houses.asc), sign: signOf(houses.asc) },
    { key: 'MC', zh: '天顶', en: 'Midheaven', lon: round(houses.mc), sign: signOf(houses.mc) },
    { key: 'DSC', zh: '下降', en: 'Descendant', lon: round(norm(houses.asc + 180)), sign: signOf(norm(houses.asc + 180)) },
    { key: 'IC', zh: '天底', en: 'Imum Coeli', lon: round(norm(houses.mc + 180)), sign: signOf(norm(houses.mc + 180)) },
  ];

  const aspectPoints = [
    ...planets.map((p) => ({ key: p.key, zh: p.zh, lon: p.lon })),
    { key: 'ASC', zh: '上升', lon: houses.asc },
    { key: 'MC', zh: '天顶', lon: houses.mc },
  ];

  return {
    meta: {
      utc: date.toISOString(),
      localInput: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')} `
        + `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')} ${tz}`,
      lat: Number(lat), lon: Number(lon),
      houseSystem,
      obliquity: round(houses.eps, 4),
      siderealTimeDeg: round(houses.ramc, 4),
    },
    planets,
    nodes,
    angles,
    houses: {
      system: houses.system,
      cusps: cusps.map((c, i) => ({ house: i + 1, lon: round(c), sign: signOf(c) })),
    },
    aspects: findAspects(aspectPoints),
    balance: balance(planets),
  };
}



/* 璇剧▼鐭ヨ瘑搴擄細44 鏉＄粍浠舵蹇碉紝鏉ヨ嚜銆婄幇浠ｅ崰鏄熺郴缁熻绋嬨€嬭浆鍐?*/
const CONCEPTS = [
 {
  "term": "上升",
  "category": "angle",
  "covered": true,
  "meaning": "上升点就是「人格面具」：你借上升星座的特质自然地戴上它来示人、跟别人打交道，也就是「你想让别人看到你的状态」。它也是「从妈妈肚子里生出来的时候呢你眼睛上戴的一个眼镜」，是你一生看世界的视角；但它不是最真实的你，最真实的是月亮。最关键的一层是命主星：上升星座的守护星「等同于是我们的命主星」，而命主星是主宰整张本命盘基调的那颗行星，所以上升绝不只是外壳。",
  "keywords": [
   "人格面具",
   "命主星",
   "基调",
   "外壳",
   "三点定位"
  ],
  "usage": "判读先用上升＋太阳＋月亮做「三点定位」定住这个人的骨骼框架，再谈其他行星（皮肤、头发这类细节）；随后必须落到命主星及其落位——上升天秤以金星为命主星、天秤的金星偏「美好和和平」，上升双子的命主星水星偏变动、学习、沟通，第一印象与整盘基调都跟着它走。识人也用得上：上升与太阳同星座时，外在第一印象与核心价值一致。",
  "evidence": "上升星座的这个星座的守护星呢等同于是我们的命主星",
  "caveats": "讲者明确否定「30岁之后会越来越像上升星座」：不是人变成了上升，而是成年人越来越学会戴面具、知道如何伪装自己。上升与下降完全是两回事，不能拿上升去判断伴侣或相亲对象。素材把「上升」大量转写为「上身」、「命主星」写作「命主心」，需按上下文校正。",
  "source": {
   "page": 7,
   "part": "现代占星初级课（3）",
   "t": 257
  }
 },
 {
  "term": "下降",
  "category": "angle",
  "covered": true,
  "meaning": "下降点就是上升的对宫、第七宫的宫头，与上升正好相差180度。下降星座「折射出你的婚姻的基调」：上升狮子必然下降水瓶，关系里要距离感、要空间，「既是爱人也可以是朋友」；上升白羊必然下降天秤，对外阳光积极冲动，对内却关注对方、愿意达成平和、依附于对方。上升与下降是一条走线、一个翘翘板，怎么把它平衡掉，是所有人都要做的课题。",
  "keywords": [
   "第七宫",
   "下降星座",
   "婚姻的基调",
   "翘翘板",
   "180度"
  ],
  "usage": "看婚姻与一对一关系先看下降星座，再落到七宫里的行星；行运触及下降点等于触动七宫——行进火星过下降点就是触动婚姻宫，行运太阳与四轴成相位则对应自我认知、配偶、合作伙伴等变化。合盘里对方的行星落在下降点上会直接影响婚姻脉络（案例中男孩的月亮落在女孩的下降点，女孩就不自觉地想依附）。",
  "evidence": "下降点所落的这个星座啊下降星座他会折射出你的婚姻的基调",
  "caveats": "讲者强调上升与下降完全不同，「你们看到的都是上身」是错的（「上身」即上升），不能拿上升星座判断伴侣或相亲对象。下降点没有独立定义段，是在讲七宫时带出来的；素材里另有一处只是说木星落在四宫「几乎是连接到了一个下降点」，属顺带提及，未展开。",
  "source": {
   "page": 13,
   "part": "现代占星初级课（8）",
   "t": 803
  }
 },
 {
  "term": "天底",
  "category": "angle",
  "covered": true,
  "meaning": "天底就是第四宫的宫头——「四公的公头他就是代表著我们天底的位置」，代表内心的根源、基因与内在感受：对家、对根的安全感，甚至包括对死亡、对「以后的一个归属感」的问题。四宫对应巨蟹座、由月亮守护，所以天底本身就带着内在情绪议题。它和上升、下降、天顶合成四轴，四轴永远互相呈90度，家庭这一块与自我、关系、事业三块彼此无法协调。",
  "keywords": [
   "第四宫",
   "宫头",
   "根源",
   "归属感",
   "四轴"
  ],
  "usage": "判读时把天底／四宫当作内心的根：凡涉及家庭、房子、原生家庭、归属与死亡的议题都回到天底与四宫来看；它不单独使用，要和上升、下降、天顶一起看四个领域的分工。",
  "evidence": "我们的四公他是天底的位置四公的公头他就是代表著我们天底的位置而四公他就很像什么他代表著我们内心的一个根源",
  "caveats": "素材里「天底」只出现三次、两个窗口，都与四宫合在一起讲，没有独立定义段，也没有天底—天顶轴线的专门说明；「四公」是「四宫」的转写错误。上一轮本条即已有窗口（p12/t4），本轮沿用该窗口，另把四轴互呈90度那句（p22/t2478）补进概括。",
  "source": {
   "page": 12,
   "part": "现代占星初级课（7）",
   "t": 4
  }
 },
 {
  "term": "天顶",
  "category": "angle",
  "covered": true,
  "meaning": "天顶对应第十宫，讲者把天顶与十宫当同一个位置讲（原话被转写为「这就是公投就是时公」，即宫头、十宫），指事业、口碑与名誉那一块舞台。天顶星座定事业的基调：天顶白羊的人对事业、口碑、名誉「愿意去闯」，像战士一样停不下来；天顶狮子的事业基调是「我要站在台前」、要去做管理；天顶天蝎像冥王星落十宫，对事业口碑有极度的欲望，适合从商但容易跟领导出问题。四轴（上升、下降、天底、天顶）永远互相呈90度，所以自我、关系、事业、家庭四个领域无法协调。",
  "keywords": [
   "十宫",
   "事业基调",
   "口碑",
   "名誉",
   "四轴"
  ],
  "usage": "看事业、社会形象与口碑先看天顶星座，再对照十宫；天顶与十宫的行星会互相映照（天顶狮子≈太阳落十宫）。合盘里也用天顶：女生的天顶落在男生的七宫时，谈的是她的职业与他以后的发展。行运外行星合天顶是重要节点（天王星走到29度合天顶），但要求出生时间精准——「一度就是一年」，时间有误差，推大事件就误差一年。",
  "evidence": "狮子是什么就是我的事业基调是我要站在台前啊",
  "caveats": "天顶在素材里没有独立定义段，是讲十宫、四轴与合盘时零散带出的；其中公投、时公是宫头、十宫的转写错误，天顶＝十宫那一句被识别得很难读。天顶星座的读法全部以白羊、狮子、双子、天蝎的例子给出，没有通则式定义；另有一处只说天顶双子的人工作上「要做大改变」，未展开。上一轮因无窗口被判未覆盖，本轮素材已有天顶窗口，据实改判。",
  "source": {
   "page": 14,
   "part": "现代占星初级课（9）",
   "t": 2266
  }
 },
 {
  "term": "三分相",
  "category": "aspect",
  "covered": true,
  "meaning": "三分相在课程口语里叫「三合」，与六合一起归在「六十度的组合也就是三合或者是六合的组合」这一档，被当作顺畅、好的一类相位（课程讲行星组合时按合相、吉相位、凶相位三组来排）。它在素材里主要以格局成分出现：讲「翘翘板和散落形的格局」时说「有两个三分相、两个六分相」，整体仍属吉凶参半的配置，顺畅面只够抵掉一部分凶相位。三合本身不保证好运：太阳三宫、冥王九宫「三合九」，顺畅放大的反而是欲望，什么都想往最高处爬，反而容易招来大变故与自我认知的动摇。",
  "keywords": [
   "三合",
   "三合九",
   "六合",
   "顺畅",
   "格局"
  ],
  "usage": "判读时先把三合、六合当成可借力的一档，再看是哪两颗星、落在哪两个宫：太阳与冥王三合，顺出来的反而是向上爬的执念，出事时动摇的是自我认知。也要先排除构不成的组合——水星与金星夹角不超过72度，这一对不可能出现四分、对分或三分相。",
  "evidence": "我们三合九来看好了你就会发现什么你就会发现你的欲望太强大了",
  "caveats": "「三合」在素材里有两义：既指两颗行星之间的相位，也指宫位之间的三合关系（三宫与九宫「三合九」说的是宫位而不是行星），同一词两义容易读错。讲者把60度说成「三合或者是六合」，口径混在一起，不能当精确定义用。三分相没有独立定义段，「只要是有相位那么一定就是好的」是就水星金星这一对说的，讲者没有推广到所有三分相。",
  "source": {
   "page": 29,
   "part": "9.9_现代占星中级课（9）",
   "t": 925
  }
 },
 {
  "term": "六分相",
  "category": "aspect",
  "covered": true,
  "meaning": "六分相是60度相位，课程口语叫「六合」——原话是「六十度的组合也就是三合或者是六合的组合」，与三合归在同一档顺畅的相位。它在格局里以数量出现：讲「翘翘板和散落形的格局」时说「有两个三分相、两个六分相」，属吉凶参半的配置，顺畅面只能抵掉一部分凶相位。但六合不保证轻松：素材里一个人是月冥六分相，事发那一刻已经站到楼顶要跳楼，最后自己想着「算了吧」才没有跳下去。",
  "keywords": [
   "六合",
   "60度",
   "三合",
   "格局",
   "吉凶参半"
  ],
  "usage": "判读时把六分相看作相对柔和、可以借力的一档，但仍要结合行星性质——月冥六分相的情绪强度并不小，只是最后能自己化解。它也是课程按角度分档读盘的一个档位：合相、60度、90／180度各有各的读法，六合常与三合一起被算进格局的顺畅面。",
  "evidence": "是六十度的组合也就是三合或者是六合的组合",
  "caveats": "素材中六分相只出现三次，且都夹在别的论述里，没有独立定义段；讲者把60度说成「三合或者是六合」，与120度的三合混在一起。案例显示六合未必挡得住极端情绪，与通俗认为六合一定吉利的印象相反。",
  "source": {
   "page": 29,
   "part": "9.9_现代占星中级课（9）",
   "t": 455
  }
 },
 {
  "term": "合相",
  "category": "aspect",
  "covered": true,
  "meaning": "合相指两颗行星度数重合、叠在一起。课程按度数差判强弱：木星七度、天王星六度，「只差一点点」，就被称为「精准合相」。合相本身没有固定吉凶——太阳与海王的合相被明说是「中性的相位」，金木合相会放大愉悦感、感情与桃花，土星合太阳则让核心价值出现「非常大的束缚感和责任感」。合相也被当作时间标记：木星与土星每20年合相一次，标志一次时代框架的洗牌。",
  "keywords": [
   "精准合相",
   "中性的相位",
   "束缚感",
   "放大",
   "来回的触及"
  ],
  "usage": "判读时先确认是哪两颗星，再套该组合的读法：金木合相＝桃花与愉悦被放大，土日合相＝责任与匮乏感，太海合相＝自我定位包上一层「泡泡」般的魔幻性。强度看度数差（六度七度即精准合相）；行运要分入相、出相与合相，同一个触及点会「来回的触及」几次。讲者强调能量爆棚时改变也可能只落在灵性层面，生活表面看不出动静。",
  "evidence": "木星这边是七度天王星是六度六跟七就基本上只差一点点所以我们把它称之为精准合相",
  "caveats": "讲者把自己正经历的月土合相、金冥合相称作「非常强的合相」，但同时说生活上没有任何变化、改变全在灵性层面与觉知度——合相未必显化为外在事件。合相吉凶取决于行星：太海被称中性、土日是被束缚、金木是放大桃花，而金木那条还加了前提「你的金星本来没问题」，本命金星受克时被放大的是虐。",
  "source": {
   "page": 18,
   "part": "实时课",
   "t": 3796
  }
 },
 {
  "term": "四分相",
  "category": "aspect",
  "covered": true,
  "meaning": "四分相是90度相位。一般书籍把它写成「小凶」，讲者明确不同意——他和同行讨论过，认定「九十度的四分相它是最凶的」，并借东方命理的相刑作比：像父母不能自己选，这种刑没办法和解。具体表现完全看行星：火星与土星四分相那几个月，社会层面出现很多斗争；土星四分天王星＝天王星想要改革；月亮与冥王的四分或对冲是「非常负面的爆发」——生病、精神问题、被强烈干涉；二宫的太阳被十一宫的土星四分，则是被朋友圈消耗、破财、找不到自我价值。四分相也用于宫位（四宫与七宫的四分相），因此事件会固定在某两个生活领域。",
  "keywords": [
   "90度",
   "最凶",
   "相刑",
   "张力",
   "爆发"
  ],
  "usage": "判读时先定两颗星的性质（火土＝斗争、土天＝改革、月冥＝情绪被侵犯、月海＝被骗且不认为自己被骗、月天＝讲者说自己反而没感觉），再看落宫定位领域；行运四分相要按月份逐段核对日期，课程正是把二月底、六月份、十二月份这些月份一一列出来的。",
  "evidence": "我们认为九十度的四分相它是最凶的",
  "caveats": "吉凶口径不一致：书籍写「小凶」，讲者坚持「最凶」；而讲他自己正在经历的月天四分相时又说「没有什么太大的感觉」，与「最凶」的判断有落差。素材中四分相也指宫位角度（四与七的四分相），不限于行星之间；「相行」是相刑的转写混乱。",
  "source": {
   "page": 22,
   "part": "1.1_现代占星中级课（1）",
   "t": 2303
  }
 },
 {
  "term": "对分相",
  "category": "aspect",
  "covered": true,
  "meaning": "对分相是两颗星相隔180度、落在彼此正对面，课程口语叫「对冲」。它的核心是拉扯与冲突：讲者说婚姻宫一定是跟本命宫对冲的，「任何的一段关系他最后形成婚姻关系的时候他一定是跟你自身是发生冲突的」。冲突强弱看行星——海王冲月亮的那两年，案例中的当事人被骗了一百多万；水星与冥王对冲，会把「自己最黑化的那一面」激发出来，把人逼进想不通的思维死角。但在风筝格局里，那唯一的对冲让整体成为吉凶参半的格局（素材转写为「急胸参半」），反而能逢凶化吉。",
  "keywords": [
   "对冲",
   "180度",
   "互相拉扯",
   "负面相位",
   "逢凶化吉"
  ],
  "usage": "判读时把对冲看成两端拉扯：一端是自己，一端是对方或外部领域，先看被对冲的两颗星落在哪两个宫，冲突就落在哪个生活领域（水星五宫狮子冲十一宫天王＝感情里既要自主又要变动）。行运对冲按容许度算时间窗：「前三后三」，最多一周；水木对冲期间「不适合做任何决定」。对冲若与四分相凑成T三角（金火对冲、月亮同时四分），三颗星的压力会集中到直角顶点那颗星，课程称它为「众中之众」。",
  "evidence": "它的容许度前后的话看行运也就是没有必要拉拉拉的特别久就前三后三",
  "caveats": "课程没有给对冲统一的吉凶结论：风筝格局里的那一个对冲被算作吉凶参半且能逢凶化吉；讲者也说人这一生不完整、要靠另一半投射出来，所以对冲不必然是坏事。转写口径混乱：同一段里先说「180度就是对冲」，接着又说「加360度就是加10度就是同样的一种感觉」，度数说法不可靠。另有一处（讲月亮与冥王那一节）把月冥的对冲与四分并列，说会出现非常负面的爆发；也有把太冥180度说成「有含义的一个相位」的例子。",
  "source": {
   "page": 31,
   "part": "11.11_现代占星中级课（11）",
   "t": 2760
  }
 },
 {
  "term": "梅花相位",
  "category": "aspect",
  "covered": true,
  "meaning": "梅花相位是150度的相位。课程只在一句问答里带过：它「也不是很舒服」，正因为它不让人爽，才会被关注到——「我们自然会关注到不是让我们很爽的那一面」。讲者的态度是「不用特别在乎」，真要细看也「没有办法看」，因为相位太多；紧接着就把话题收回到主要相位上。",
  "keywords": [
   "梅花相位",
   "150",
   "不舒服",
   "不用特别在乎"
  ],
  "usage": "素材没有给出判读用法，只交代了度数与体感（不舒服）。它被放在「整合的一些主要的相位」之外，所以按讲者的做法：解盘先看主要相位，梅花相位属于「没有办法看」、不必特别在乎的那一类。",
  "evidence": "梅花相位是150这梅花相位呢为什么会关注到呢因为梅花相位他也不是很舒服啊",
  "caveats": "整份素材只有一处窗口、四次提及，全挤在同一段随口问答里，没有展开吉凶、容许度或具体行星组合；讲者自己明说「不用特别在乎」，课程实际上没有把它当判读重点。上一轮因无窗口被判未覆盖，本轮有窗口，按现有内容据实覆盖，但内容仅止于 150 度、不舒服、不必细究三件事。",
  "source": {
   "page": 22,
   "part": "1.1_现代占星中级课（1）",
   "t": 1680
  }
 },
 {
  "term": "第一宫",
  "category": "house",
  "covered": true,
  "meaning": "第一宫是「命宫」、本命宫，回答「我是谁、我如何定义自己」；宫头就是上升点，宫头星座的守护星即命主星，定下整张盘的基调。课程把一宫讲成人生舞台与场所，落在其中的行星决定「我这个人」怎么呈现：太阳一宫自我意识强、木星一宫乐观膨胀、土星一宫自卑受限、天王一宫叛逆爱自由、海王一宫敏感有想象力、冥王一宫把真实内在藏得很深。她也说一宫的行星气质很接近上升星座，并把它对应到三十岁之前（尤其童年）的状态。",
  "keywords": [
   "命宫",
   "本命宫",
   "我是谁",
   "上升点",
   "命主星",
   "人生舞台"
  ],
  "usage": "判读人格与外在呈现先看一宫与上升点：宫头星座定基调，宫头守护星为命主星；再看落一宫的行星与宫内星体数量（群星一宫的人「比较的自我」）。讲者示范时把太阳、金星、火星、木星、土星、天王、海王、冥王落一宫各给了一种自我呈现的画像，并提醒一宫行星的表现很像上升星座。",
  "evidence": "我们的第一宫呢,它代表的是我们个人命宫的场所啊,所以第一宫它会代表着我是谁啊",
  "caveats": "讲者用「三十岁之前」描述一宫，同时又强调「三十岁之后越来越像上升星座」这句话是错的（那是上升点条目的纠偏），两处要合起来看：一宫讲的是早期状态与人格面具，不是年纪越大越像。冥王一宫与难产、上一世被抛弃的解释，她自陈「他没有任何的可参照性是我自己的认知讲的一个故事」，属个人模型而非课程定论。",
  "source": {
   "page": 4,
   "part": "4.小白营（第4天）",
   "t": 499
  }
 },
 {
  "term": "第七宫",
  "category": "house",
  "covered": true,
  "meaning": "第七宫是婚姻宫、合作宫，也是「公开的敌人」与一对一关系的宫位，回答「我们是谁」——从「我」变成「我们」。七宫与一宫对冲，所以任何关系走到婚姻都必然要与自身拉扯；下降点落在七宫，下降星座折射婚姻的基调。太阳七宫借两性/合作关系认识与肯定自己（她称为「一副型人格」），木星七宫对婚姻不焦虑且易有好合作，土星七宫对婚姻严谨、保守、偏晚婚。",
  "keywords": [
   "婚姻宫",
   "合作宫",
   "公开的敌人",
   "我们是谁",
   "下降点",
   "一对一关系"
  ],
  "usage": "判读婚姻与合作用七宫、下降点与七宫宫头星座；土星七宫常被说「30岁之前不要结婚」，行运月亮进七宫则用来推结婚或离婚的时间点（实例按月数与年数推算）。合盘看两人行星落对方七宫来判断关系的承诺程度。",
  "evidence": "七宫和五宫是完全不一样的宫威哦因为五宫是恋爱宫七宫呢是婚姻宫这两个宫位是分开的",
  "caveats": "课程明确纠偏「五宫是恋爱宫，七宫是婚姻宫，两个宫位是分开的」，不要把恋爱直接当婚姻看。土星七宫有两种说法并存：一方面「30岁之前不要结婚」，另一方面她又说土星七宫「反而结婚的概率要高」、看到土星七宫「其实不需要特别的去担心」，并用自己的经历说土星进七宫只让她对两性关系更成熟。行运月亮进七宫推婚期，她也提醒出生时间误差会带来一年的误差。",
  "source": {
   "page": 4,
   "part": "4.小白营（第4天）",
   "t": 743
  }
 },
 {
  "term": "第三宫",
  "category": "house",
  "covered": true,
  "meaning": "第三宫对应双子座，管个人心智、交流沟通、说话与思维方式、学习能力，也管兄弟姐妹与短途旅行。太阳三宫靠说话与学习呈现价值（编剧、写作、销售），水星与金星三宫嘴甜、适合讲师与文字创作，火星三宫讲话带火药味、易争执，木星三宫热爱学习。课程拿三宫和九宫对比：三宫是「聪明」的宫位、学的是专业技能与兴趣，九宫是「智慧」的宫位、学的是考研拔高与身心灵。",
  "keywords": [
   "个人心智",
   "交流",
   "沟通",
   "学习能力",
   "兄弟姐妹",
   "短途旅行"
  ],
  "usage": "判读沟通与学习时看三宫与落宫行星；行运行星过三宫是学专业技能或兴趣，过九宫才是考研、培训、拔高。讲者强调三宫在「风元素时代」很重要，并提醒太阳三宫想满足自己，要先看火星（行动力）与月亮（情绪）支不支持。",
  "evidence": "三宫它更多的会代表我们的个人心智啊我们的交流啊沟通啊",
  "caveats": "讲者明确说「木星落在三宫的人他们其实是很热爱学习但是不等于学习好」；太阳三宫学习耐力差要另看火星与月亮。三宫与九宫只是「聪明/智慧」的分工，不是好坏高下。素材没有给三宫一句单独定义，领域是从各行星落三宫的讲解里归纳出来的；「我最近遇到几个三宫很强的人」是讲者的近期个人体会。",
  "source": {
   "page": 11,
   "part": "现代占星初级课（6）下",
   "t": 861
  }
 },
 {
  "term": "第九宫",
  "category": "house",
  "covered": true,
  "meaning": "第九宫管哲学、信仰、心性、格局与眼界的宽度，也管海外、出国、贸易与高阶学习；课程说它是通向十宫的「踏板」——知识改变命运，先有格局与智慧，才上得去十宫的社会高度。群星九宫的人「心气很高」，看不上低端的东西；火星进九宫可能是旅行、攀登，也可能是信仰冲突。三宫是聪明的宫位，九宫是智慧的宫位。",
  "keywords": [
   "哲学",
   "信仰",
   "格局",
   "眼界",
   "海外",
   "踏板"
  ],
  "usage": "判读学业与格局看九宫：行运过九宫是考研、培训、拔高与身心灵进阶；土星九宫的人会非常严谨地对待扩张（如开公司扩张、怕做不好），木星九宫则对扩张很有信心。判读行运时必须结合本命格局：群星白羊的人火星进九宫很想开创，太阳巨蟹又被土星克的人则只想缩着；七十岁老人的「山峰」可能只是一次体检。",
  "evidence": "九宫我一直都认为它是跟哲学、信仰、心性以及你的格局程度相关的一个宫位",
  "caveats": "课程明确纠偏「土星落在九宫不等于这个人就学习不好」，她说见过很多土星九宫的人是博士，认为学历不高的说法是误解。九宫到底「玄」不玄，她自己也说「很多人不理解九宫讲的那么玄，其实讲白了九宫就是这个东西」，即用生活化的扩张与瓶颈来解释。九宫的单句定义出自「我一直都认为」，是讲者立场而非教材定义。",
  "source": {
   "page": 14,
   "part": "现代占星初级课（9）",
   "t": 207
  }
 },
 {
  "term": "第二宫",
  "category": "house",
  "covered": true,
  "meaning": "第二宫是正财宫，回答「我拥有什么」，讲个人资产、赚钱与花钱的能力，是钱进来的地方——课程说现代人靠钱生存，所以二宫成了个人资产与获得财富的方式。太阳二宫通过财富确认价值（多在银行、金融行业）、月亮二宫的安全感直接来自钱且收入不稳、水星二宫精于算钱理财、金星二宫用钱表达爱、火星二宫赚钱欲望强。讲者提醒二宫要和八宫（偏财）、六宫（技能）、十宫（社会地位）一起看赚钱路径。",
  "keywords": [
   "正财宫",
   "我拥有什么",
   "金钱",
   "安全感",
   "赚钱能力"
  ],
  "usage": "看财运先看二宫与落宫行星，再看宫主星飞到哪里：实例中二宫宫头双鱼、守护星木星飞六宫，判断「靠专业技能赚钱」；二宫八宫皆空、六宫强，则不走投资偏财而靠六宫技能。行星落二宫各有画像：太阳重价值、月亮把情感投射到财产、水星会算账、金星为美花钱、火星有赚钱欲望、木星对钱不焦虑、土星花钱谨慎、天王大起大落、海王没边界易被骗。",
  "evidence": "太阳落在二宫的人,他们也会通过财富的方式去赚钱",
  "caveats": "课程明确纠偏「土星落在二宫它不等于没钱」「一定不要认为土星就等于你没有钱，木星就等于你有钱」（见初级课6下二宫讲行星的段落，不在本条窗口内），并举上市公司老总土星二宫为例；木星二宫的陷阱是「我都不会没有钱」，但实际未必有大钱。本条窗口只截到二宫前半段，土星/木星/天王/海王的判词出自同一讲后半段。讲者自陈对金钱算术不擅长、「我是没有办法做到这一点的」，描述带个人偏好。",
  "source": {
   "page": 10,
   "part": "现代占星初级课（6）上",
   "t": 2913
  }
 },
 {
  "term": "第五宫",
  "category": "house",
  "covered": true,
  "meaning": "第五宫是恋爱宫、喜乐宫（对应狮子座），管「我的快乐是什么」：恋爱、玩乐、孩子（子嗣宫）、创造力与营销；课程强调五宫是「没有承诺的」「不用负责任的两性关系」，像一场绚烂但短暂的烟火。太阳五宫孩子气、快乐至上，月亮五宫没有爱情不行、有恋爱脑，金星五宫桃花多为玩乐桃花，火星五宫恋爱中有火药味与控制欲，土星五宫不容易开心、对生孩子很严谨。",
  "keywords": [
   "恋爱宫",
   "喜乐宫",
   "快乐",
   "没有承诺",
   "孩子",
   "玩乐"
  ],
  "usage": "判读恋爱与快乐看五宫：五宫被激活既可能是恋爱，也可能是怀孕生子（已婚者）；桃花旺不旺、是不是玩乐桃花看落宫行星；五宫也拿来判断婚外情的性质——五宫的婚外情是「很上头的玩乐」。",
  "evidence": "五宫是什么五宫是没有承诺的快乐的恋爱对不对",
  "caveats": "课程明确区分「五宫是恋爱宫，七宫是婚姻宫，这两个宫位是分开的」，不能把五宫当婚姻宫用；婚外情五宫、八宫、十二宫都要看，八宫的那份感情「更深刻、更灵魂」，与五宫的玩乐不同。土星五宫她特意补一句「并不是说你好像子嗣帮不到」，不要直接断无子。讲五宫时常被识别成「武功、蜈蚣」，是本素材的声音识别问题。",
  "source": {
   "page": 13,
   "part": "现代占星初级课（8）",
   "t": 266
  }
 },
 {
  "term": "第八宫",
  "category": "house",
  "covered": true,
  "meaning": "第八宫是偏财宫，也是资源、生死与「一切的元欲」的宫位，对应天蝎座，课程称它为「小凶宫」：管别人的钱（父母、伴侣、合作伙伴给的偏财）、保险与资源对接，也管生死、黑暗、控制与灵魂层面的东西。太阳八宫早年易有与父亲相关的挫折、极重视资源，月亮八宫情感需求极深、宿命感强，月亮进八宫是需要自我疗愈的状态。八宫强的人也常做保险、神秘学与巫术。",
  "keywords": [
   "偏财宫",
   "资源",
   "生死",
   "小凶宫",
   "疗愈",
   "灵魂"
  ],
  "usage": "判读偏财与资源看八宫、八宫宫头与宫主星飞宫；实例中八宫强、十宫空，判断偏财领域强。判读感情深浅也用它：八宫的感情比五宫「更深刻、更灵魂」，所以八宫的婚外情不只是玩乐。行运或次限行星过八宫（如月亮进八宫）会被读成一段需要疗愈的时期。",
  "evidence": "那么同时它也会代表著我们的资源主宰著我们的生死还有我们的这种偏财部分的对接",
  "caveats": "课程把八宫与十二宫对举并纠偏：「八宫如果代表的是鬼，十二宫代表的是灵，灵跟鬼不是一个东西」，八宫是「小凶宫」、十二宫是「大凶宫」，不能混为一谈。八宫不等于只讲死亡：她说八宫强的人其实很怕死、身体敏感。她反复强调度数：实例中太阳卡在七宫与八宫之间（0度23分/0度28分），必须两宫都考虑。八宫素材她自陈「八宫很难讲」。",
  "source": {
   "page": 4,
   "part": "4.小白营（第4天）",
   "t": 1005
  }
 },
 {
  "term": "第六宫",
  "category": "house",
  "covered": true,
  "meaning": "第六宫是工作宫，也是身体（肉身）的宫位：管日常工作、雇佣关系（员工、同事）、专业技能与生活琐碎，还管健康与「一地鸡毛」的日常。太阳六宫是「完美的工作者」、靠做事体现价值且关注健康，月亮六宫的情绪与身体互相牵动、工作不顺身体就出问题，水星六宫适合精密专业的技术活，土星六宫身体不会太好。课程还用它讲两性关系：过了五宫的恋爱，进六宫就是同居、过日子、接受对方的不完美。",
  "keywords": [
   "工作宫",
   "肉身",
   "雇佣关系",
   "专业技能",
   "日常琐碎",
   "健康"
  ],
  "usage": "判读工作与健康看六宫及落宫行星；赚钱路径上六宫强的人靠技能赚钱（实例：二宫八宫空、六宫强，判断「靠专业技能、往身心灵方向发展」）。在两性关系与合盘里，六宫代表能不能落地、能不能接纳对方的一地鸡毛。",
  "evidence": "六宫他其实是一个代表着我们身体的一个领域的宫位而六宫的身体呢指的是我们的肉身",
  "caveats": "课程特意把六宫和十宫分开：「六宫是你的工作技能、工作机会、雇佣关系」「十宫是你的事业的方向、名声名誉」，不要一讲事业就只找六宫。六宫的身体指「肉身、物理状态的身体」，十二宫才是「灵魂的身体」。讲者自陈「我六宫不好，因为我凶星全在六宫」并由此自称生活白痴，属个人体感；凶星在六宫不等于命不好。",
  "source": {
   "page": 12,
   "part": "现代占星初级课（7）",
   "t": 3742
  }
 },
 {
  "term": "第十一宫",
  "category": "house",
  "covered": true,
  "meaning": "第十一宫是「我的快乐」落在群体上的宫位：团队、团体、社交、圈子与朋友；课程说它古代叫「福德宫」（不是十二宫），因为贵人与朋友才是福德。太阳十一宫通过社会活动找到自己、适合当团队领袖，月亮十一宫从朋友与团体找归属感但圈子容易变，木星十一宫遇到的每个人都真心帮你，土星十一宫可能没什么朋友、还会被朋友拖累，天王十一宫朋友种类多。它也是人际关系宫位。",
  "keywords": [
   "团队",
   "团体",
   "社交",
   "圈子",
   "福德宫",
   "贵人"
  ],
  "usage": "判读人际与贵人看十一宫：木星十一宫不等于朋友多，而是「你遇到的每一个人他们都真心实意的能够去帮到你」；土星十一宫反过来，朋友可能相互利用。合盘里群星落十一宫，会让对方觉得这人社交魅力强、在人群里很闪眼。十一宫与五宫都叫「快乐」，五宫是个人的玩乐，十一宫是团体与圈子的快乐。",
  "evidence": "十一宫就是我们的快乐是什么对不对啊我们的快乐指的是我的团队我的团体我的社交我的圈子",
  "caveats": "课程特意纠正「福德宫并不是我们所谓的十二宫而是十一宫」。木星十一宫不等于朋友多、土星十一宫也不是直接断「没朋友」，她的判据是「帮不帮得到」：木星带来真心帮你的人，土星则可能相互利用、被朋友拖累。月亮十一宫「被克就没有女性缘」是讲者的经验判断，未给机制。十一宫与五宫都被称为「快乐」，容易混，讲者用「个人玩乐 vs 团队圈子」区分。",
  "source": {
   "page": 10,
   "part": "现代占星初级课（6）上",
   "t": 1317
  }
 },
 {
  "term": "第十二宫",
  "category": "house",
  "covered": true,
  "meaning": "第十二宫是「灵」的宫位，课程称「大凶宫」：管潜意识、业力、灵魂的身体（相对六宫的肉身）、慈善奉献与隐密之事，也管抽象而非具体的事。木星十二宫的人心善、愿意奉献（讲者自陈自己木星十二宫庙旺、从小觉得「我有一个使命」），海王十二宫灵气强，水星十二宫思维易固执混乱。群星落十二宫会「开启你的一个心灵之旅」，但不等于爱情、也不落地。",
  "keywords": [
   "灵",
   "大凶宫",
   "潜意识",
   "业力",
   "慈善",
   "奉献"
  ],
  "usage": "判读灵性、业力与隐密之事看十二宫：太阳或月亮落八宫、十二宫会被读成与父系、母系的家族业力有关；合盘里十二宫强要防地下情、一夜情与「藏在心里不公开」的关系；行运天王落十二宫可能出现莫名的官司纠纷。讲者用十二宫解释「身心灵」里的「灵」（六宫是身）。",
  "evidence": "如果这个人群星都落在你的十二宫的话那么这个人往往他会开启你的一个心灵之旅",
  "caveats": "八宫与十二宫对举：八宫是「鬼」、十二宫是「灵」，八宫是「小凶宫」、十二宫是「大凶宫」，不能混。讲者自陈「群星十二宫的人的盘我不怎么喜欢看」，理由是修行到位看不准、没到位对方不会打开——这是明确的个人偏好与不可验证的说法。「心灵之旅不等于爱情」「能不能落地是一个问号」也是课程自己留的保留。",
  "source": {
   "page": 35,
   "part": "2.2_现代占星高级课（2）",
   "t": 1760
  }
 },
 {
  "term": "第十宫",
  "category": "house",
  "covered": true,
  "meaning": "第十宫是事业宫、天顶所在，管事业方向、名声名誉、社会地位与身份象征，回答「我要成为一个什么样的人」；课程强调它和六宫不同：六宫是工作技能与雇佣关系，十宫才是事业方向与彰显自我的方式。十宫强的人非常「要面」，宫头星座决定事业基调（天顶白羊愿意闯、天顶狮子要站在台前）。太阳十宫极渴望被外界认可、从小被赋予期望值，月亮十宫的安全感来自社会口碑，木星十宫天生口碑好，土星十宫不讨喜、要靠努力晚成，天王十宫待不久，海王十宫方向感模糊，冥王十宫权力欲强。",
  "keywords": [
   "事业宫",
   "天顶",
   "名声",
   "名誉",
   "社会地位",
   "要面"
  ],
  "usage": "判读事业与社会形象看十宫、天顶星座与落宫行星；也用四宫与十宫的对立看「家与外面」的拉扯（四宫不好，十宫很难）。行运木星过十宫是口碑与机会的年份，土星过十宫则要熬。实例里十宫空宫时「可以相对来讲弱化一点」，转看宫主星飞宫。",
  "evidence": "十宫是我们俗称的叫事业宫那么我们一个人的人生可以走到什么样的一个顶端呢",
  "caveats": "课程明确纠偏「很多人会觉得你的太阳落十宫以后一定是一个在外面很有名望的人，错」——她说太阳十宫的人其实从小被赋予关注点与期望值，四宫反而常是空的、太在乎外面的面子。她也提醒四宫与十宫是对立面，「四宫不好的人，十宫很难」，不能只看十宫断事业高低。天顶与十宫宫头是同一个点，不要重复计算。",
  "source": {
   "page": 4,
   "part": "4.小白营（第4天）",
   "t": 880
  }
 },
 {
  "term": "第四宫",
  "category": "house",
  "covered": true,
  "meaning": "第四宫是天底所在，是原生家庭、家族、房产与「根」的宫位，回答「我来源于哪里、我的家在哪里」，也管内在安全感与归属感；四宫宫头对应巨蟹座，本身就是情绪议题。太阳四宫要家族认可才找到自己、月亮四宫的安全感就在原生家庭、水星四宫家里交流多也易争吵、火星四宫家中有火药味、土星四宫对家焦虑且觉得家族是负担。课程还说四宫是「无法选」的，四宫不好十宫就很难。",
  "keywords": [
   "原生家庭",
   "天底",
   "根",
   "家族",
   "房产",
   "安全感"
  ],
  "usage": "判读家庭与安全感看四宫、四宫宫头（天底）与落宫行星；四宫与十宫互为对立面，四宫的状态会直接反映到十宫与事业上。在两性关系课程里四宫被当作「一切关系的起点」（像子宫，是第一次得到爱的地方），所以合盘也看四宫。",
  "evidence": "他代表著我们内心的一个根源一个基因以及一个内在的感受",
  "caveats": "课程明确纠偏「冥王星在四宫不等于家族关系不好」（初级课7四宫冥王段），讲者自陈刚学占星时被「冥王四宫＝家族有隐藏秘密、父母关系不好」的说法误导，后来才发现冥王讲的是潜意识层面的东西。土星四宫她建议「28岁之前尽量不要结婚」、30岁以后再说，属个人建议而非定论。四宫题材她自陈「四宫的问题是很复杂的」，且反复以自己与孩子的盘举例，带个人色彩。",
  "source": {
   "page": 12,
   "part": "现代占星初级课（7）",
   "t": 0
  }
 },
 {
  "term": "冥王星",
  "category": "planet",
  "covered": true,
  "meaning": "冥王星是「行星当中最黑暗的大佬」，符号是灵魂在物质与精神之间，象征「智」的巨大转变；它代表人性当中最黑暗的那一面、这一世背负的业力，以及深埋潜意识、大脑无法分辨的伤痛。它同时代表重生、痛苦的过程与极端的状态。天文学上它离太阳最远、体积太小已被除名，轨道偏椭圆，旁边还有未知行星带干扰它的运转。",
  "keywords": [
   "最黑暗的大佬",
   "业力",
   "重生",
   "极端",
   "生死"
  ],
  "usage": "判读看冥王星落宫：一个人一生所有的故事基本就在冥王星走过的那几个宫位（最多只走四个宫）。冥王星有「反噬／复制」的作用——你越怕什么就越想得到什么，得到之后同样的事件会再复制一次，抓得越紧流失得越快。行运：冥王星走最慢（约 258 年绕日一圈），一生大概只走一波，四五十岁走到的人要注意投资金钱的大起大落；它触及本命行星时会带来情感、事业与安全感的重新洗牌与「断舍离」。天体层面，天王合冥王再有火星触及，容易发生突发而严重的车祸。",
  "evidence": "冥王星它是我们行星当中的最黑暗的大佬",
  "caveats": "讲者自陈「我一直都会比较害怕冥王星」，并用自己冥王四宫的经历（快速成家又失去）作为解读来源，也公开质疑「冥王四宫＝家族有很多隐藏的黑暗秘密」这类通行讲法。冥王星 258 年、80 岁能看到三世属玄学说法，讲者自己说「大家要去感受就好」。冥王星的庙旺落陷未讲。",
  "source": {
   "page": 3,
   "part": "3.小白营（第3天）",
   "t": 806
  }
 },
 {
  "term": "土星",
  "category": "planet",
  "covered": true,
  "meaning": "土星符号是灵魂受到物质的捆绑、充满困难，课程把它称为「凶星」——没有人喜欢被束缚、被规章制度捆绑，但这是一个结构的社会、物质的社会，所以必然要被收割、被压抑。它与木星正好相反，是「压缩」：限制、结构、责任、焦虑与匮乏感的来源，守护摩羯座。",
  "keywords": [
   "凶星",
   "束缚",
   "压抑",
   "责任",
   "压缩",
   "土星回归"
  ],
  "usage": "判读看土星落宫定「负担与匮乏」落在哪个领域（土星四宫＝对家的概念无比焦虑害怕、家里难给支持、很早独立；土星八宫＝怕死亡、把这块压抑框住反而镇得住，但偏财运不佳）。行运周期：土星一个星座约三年、影响是慢慢渐进的，触及本命行星时影响约半年到一年；28 到 30 岁之间会经历第一次土星回归，讲者因此建议土星四宫的人 30 岁以后再结婚。社会层面看土星换座：土星由摩羯进水瓶，对应政治框架、房产等结构的重组与瓦解、土元素时代结束。",
  "evidence": "土星它的这个符号是灵魂受到了物质的捆绑充满著困难所以土星在我们占星旋律把它称之为叫凶星",
  "caveats": "土星四宫「28 岁前不要结婚、30 岁以后」是讲者的建议而非定论。土星八宫「命很硬」的观察来自他见过的警察与黑社会个案，样本很小。土星的庙旺落陷未系统讲，只提到它守护摩羯座。",
  "source": {
   "page": 3,
   "part": "3.小白营（第3天）",
   "t": 653
  }
 },
 {
  "term": "天王星",
  "category": "planet",
  "covered": true,
  "meaning": "天王星象征「精神上的物质将灵魂分开」，代表解开过去、迈向未来；课程形容它是「非常叛逆的角色」，很喜欢打破传统、走向新时代、证明自己的特别。它代表创新、除旧、革命与独特性，守护水瓶座；落座落宫显示每个人心里那颗「叛逆的小种子」落在哪个领域，那个领域就会起伏、不一定平稳。",
  "keywords": [
   "叛逆",
   "打破传统",
   "创新",
   "突变",
   "除旧",
   "水瓶座"
  ],
  "usage": "外行星以宫位为主（七年内出生的人天王星同一个星座，看星座无意义），先看天王星落宫定「突变与打破传统」的领域（天王在正财宫＝赚钱上有叛逆感、收入起伏）。行运：天王星 84.5 年绕日一圈、一个星座约七年，被行运天王触及的内行星会出现「突然性」——突然的碰撞、突然的破财、突然的一夜情、突然的桃花，而且反反复复；天王星金牛（2019 到 2024、2025 左右）对应女性主义抬头与金融市场被颠覆。土天四分则象征改革与守旧结构的对抗。",
  "evidence": "天王星它是一个非常叛逆的角色它很喜欢去打破传统",
  "caveats": "课程自己交代三王星在古典占星里没有，是后来科技发达才发现的，属体系差异。用「八月初出生的狮子座被天王星刑」解释个体差异是事例归纳；讲者反复强调天王星的影响反反复复，要结合本命盘与具体度数、出生年份才能断。",
  "source": {
   "page": 3,
   "part": "3.小白营（第3天）",
   "t": 694
  }
 },
 {
  "term": "太阳",
  "category": "planet",
  "covered": true,
  "meaning": "太阳是太阳系的中心点，符号（圆中一点）代表在混沌中创造生命、心灵与创造资源的中心点。占星上太阳就是「核心价值」，像一辆车的引擎、一个人的心脏；在太阳、月亮、上升的「三点定位」里，太阳永远是那个中心点。课程也把太阳读成父亲的指引点，说人必须活出自己的太阳，才找得到个人价值与个人意识的核心。",
  "keywords": [
   "核心价值",
   "中心点",
   "发光发热",
   "三点定位",
   "引擎",
   "父亲"
  ],
  "usage": "判读先看太阳星座＝核心价值，再看落宫定价值感的寄托处（太阳二宫＝价值感与金钱挂钩；太阳七宫＝靠两性关系、合作关系、一对一关系来认识与肯定自己；太阳十宫＝通过事业找价值感、极度渴望被外面认可）。太阳被克就「很难活出自己的价值感」，可解释「我一点都不像我的太阳星座」。推运：太阳弧（素材转写作「太阳湖」）具有太阳的性质、直接对应现实中的大事件——太阳与海王合相那年工作大变动，与土星合相那年很辛苦、身体不好，与冥王成相位要留意父亲的安危与家庭重大变故；太阳弧触及四轴则对应自我认知、童年、配偶与合作伙伴关系的变化。",
  "evidence": "太阳星座就是我们的核心价值因为它是发光发热的这种发电站的感觉",
  "caveats": "讲者强调太阳弧偏「表面的大事件」、欠缺心理深度，要看情绪与心理状态得用次限盘。「太阳＝父亲」、太阳符号通东方太极，都是课程自己的讲法。素材把「太阳弧」转写成「太阳湖」，本条按原样注明。",
  "source": {
   "page": 2,
   "part": "2.小白营（第2天）",
   "t": 425
  }
 },
 {
  "term": "月亮",
  "category": "planet",
  "covered": true,
  "meaning": "月亮代表浪漫、阴柔与滋养，是情感与灵魂层面的连接；课程说「月亮星座才是一个人真实的样子」，因为一个人幸不幸福、快不快乐、灵魂深处的安全感够不够，主要是看月亮。它与太阳（核心价值）、上升（人格面具）并列为「三点定位」，共同定出一个人的骨架。",
  "keywords": [
   "情绪",
   "安全感",
   "真实的样子",
   "滋养",
   "阴晴圆缺",
   "三点定位"
  ],
  "usage": "判读看月亮落座与落宫：落宫定安全感从哪里来（月亮二宫＝安全感来自钱，妈妈也看重钱），落座定情绪怎么表达、稳不稳定。庙旺：课程在「妙旺落陷」的框架里把月亮金牛标为「旺」，因为金牛是固定土象，把月亮本身的变动压稳了。性别差异：女盘月亮比太阳更重要、会复制母亲；男盘月亮则投射成「会去找什么类型的老婆」。周期：本命月相由月牙到满月再回月牙约 29.5 天，情绪必随之起伏；次限盘以月亮为主，「一度等于一个月」，月亮走一个星座约 30 个月（两年半）。",
  "evidence": "一个人你有没有幸福感你过得到底快不快乐你的灵魂深处的安全感到底足不足主要是看你的月亮",
  "caveats": "「月亮落在什么星座大于太阳落在什么星座」是讲者对女盘的个人看法，不是通则。材料里同时出现 29.5 天的月相周期与次限「一度＝一个月」的换算，属两种不同技法，不能混用。讲者自陈课程时间有限、只能讲几个关键词，月亮在各星座的庙旺落陷并未逐一交代。",
  "source": {
   "page": 2,
   "part": "2.小白营（第2天）",
   "t": 506
  }
 },
 {
  "term": "木星",
  "category": "planet",
  "covered": true,
  "meaning": "木星是课程里的「大吉星」：它是最大的星体，所以代表无限的膨胀、蔓延与宽容，也代表幸运感与乐观，并守护射手座。木星落宫可以「肤浅地」理解成这个宫有一颗吉星庇护、该领域会有很好的资源与帮助（木星七宫婚姻有助、木星二宫财运吉、木星四宫父母给的东西吉）。",
  "keywords": [
   "大吉星",
   "膨胀",
   "乐观",
   "幸运感",
   "庇护"
  ],
  "usage": "外行星以宫位为主判读——同一年出生的人木星落在同一个星座，讲星座没有意义；先看木星落宫定「吉」的领域，反过来看木星落什么星座可反推出生年份（木星 12 年一圈、一个星座约一年）。吉凶：古典占星称木星为大吉星，木星落十二宫会弱化十二宫这个「大凶宫」的能量。庙旺：讲者的木星落巨蟹，他自陈「我的木星呢是庙的位置」，也是比较旺的位置。行运：木星一个星座约一年，要碰到本命行星（触及点）才启动，影响约半年到一年；木天相位会利好资本市场、科技与新能源。",
  "evidence": "木星呢其实在我们占星学当中呢把它比喻成是一颗大极星",
  "caveats": "「木星落十二宫像上一世做了好事、今生背后有个小天使」是讲者转述的古典占星说法，而他自己正是木星巨蟹（庙）落十二宫，带自陈的自我投射。木星「大吉」在别处又被修正为要看整盘配置（本命木星不好，犯太岁反而放大坏事），两种口径并存。转写把「大吉星」记作「大极星」。",
  "source": {
   "page": 9,
   "part": "现代占星初级课（5）",
   "t": 3456
  }
 },
 {
  "term": "水星",
  "category": "planet",
  "covered": true,
  "meaning": "水星符号是半圆、圆圈加十字，象征精神连接物质与灵魂的三者结合；它代表每一个人的智力、表达能力与思维能力，也代表说话方式、逻辑、沟通、学习与讯息传播——讲白了就是「你的智力」。课程还把它读成一个人的治理水平、表达方式与价值观。",
  "keywords": [
   "智力",
   "沟通",
   "思维",
   "水逆",
   "表达"
  ],
  "usage": "判读看水星落座落宫，因为水星就是「大脑」落在哪个宫（水星二宫＝每天想的都是赚钱的事，会靠写东西、文案、沟通、思考来赚钱）。吉凶：课程没给水星庙旺落陷，但指出水星与金星的相位不可能超过 72 度，所以水金只有合相或 60 度、只要有相位一定是好的。组合：水木让人思维发散、创作不受框限，水土要「通过某种克制或压抑才能够去获得一些信息的确定」，水土和谐可做科研甚至做到权威，水土不好则学习能力与沟通能力都差。行运：水星离太阳最近、速度最快（88 天绕日一圈），每年三到四次、每次约二十天的水逆只是站在地球上的视觉倒退。",
  "evidence": "水星它更多的简单的解释它就代表了我们每一个人的智力表达能力以及思维能力",
  "caveats": "课程反复澄清水逆不是行星真的逆行，而是站在地球上看它的视觉效果；「水逆倒霉」被归因为思绪混乱与信息网络蔓延导致失控，没有统计依据。水星的庙旺落陷与吉凶属性没有系统讲，只有「水金有相位就是好的」这种片段带过。",
  "source": {
   "page": 3,
   "part": "3.小白营（第3天）",
   "t": 196
  }
 },
 {
  "term": "海王星",
  "category": "planet",
  "covered": true,
  "meaning": "海王星「特别像一个滤镜」（像美颜相机里的滤镜），符号是灵魂与物质的混合体，所以它模糊、虚化，把你美颜了就看不清真实的自己。它代表朦胧、梦幻、直觉、想象力、包容与同情，也代表自我欺骗与没有界限；课程认为它只在一个层面比较好——灵性的层面、情绪的层面，以及艺术与内在能量释放的层面。",
  "keywords": [
   "滤镜",
   "模糊",
   "梦幻",
   "直觉",
   "自我欺骗",
   "灵性"
  ],
  "usage": "判读看海王星落宫定「模糊的领域」（海王在正财宫＝对钱没概念、花钱没数；海王在婚姻宫＝自动给婚姻铺一幅美好画卷、自我欺骗、对另一半过度容忍）。行运：海王星一个星座待约 13 到 14 年，触及本命行星会让人在很长一段时间里找不清方向、自我放逐、看不清现实（海王冲月亮易被骗、被灵性圈子牵着走；海王冲金星则毫无界限地爱上一个人、被欺骗也觉得对方好）。课程说三王星会「丧失一种业力的牵制」，一旦被激活，人就好像没有自我控制能力。",
  "evidence": "海王星它特别像一个滤镜那这个标志就特别像是我们的一个叉子它是灵魂与物质的混合体",
  "caveats": "海王星绕日周期材料里有 164 年与 185 年两种说法，「一个星座 13 到 14 年」与「甚至可以待到十年之久」也并存。相关论述多靠个案（客户父亲被骗、月亮双鱼被海王对冲骗了一百多万），讲者自己也说接下来的解释「比较偏玄学部分，大家要去感受就好」。海王守护双鱼是从形象与天文类比推出来的，未讲庙旺落陷。",
  "source": {
   "page": 3,
   "part": "3.小白营（第3天）",
   "t": 754
  }
 },
 {
  "term": "火星",
  "category": "planet",
  "covered": true,
  "meaning": "火星代表原始的欲望与野性，也带有「破局破格」的冲突性，是动力、愤怒与竞争；它守护白羊座，火星落白羊是「本色出演」，是最能发挥火星力量的配置。火星逆行时，长期被压着、被压抑的愤怒会集中爆发——课程说逆行其实是在「处理过去那些让你愤怒的事情」。",
  "keywords": [
   "欲望",
   "冲突",
   "破局",
   "逆行",
   "野性"
  ],
  "usage": "判读看火星落座落宫定冲突与竞争发生在哪个领域（火星八宫＝偏财、共同资源、生死突发，容易与合作方或另一半为钱争执，做股票金融尤其要小心在这一领域大破财）。火星被土星冲克时能量很难发挥出去，讲者说「任何的问题可能最终都要回到你的火星上去调整」，要靠工作与专业技能去释放火星。日夜盘：日生盘放大火星、弱化土星，夜生盘反之。行运：火星逆行落在不同星座主题完全不同（火天蝎＝性丑闻、暗箱操作，火白羊＝明面上的言语与冲突）。",
  "evidence": "火星它本身是带有破局破格的这样一些问题",
  "caveats": "火星逆行对应社会事件（2018 火天蝎逆行、2020 火白羊逆行）是讲者事后举例归纳，不是严格因果。火星八宫讲到死亡与生死，讲者自己也提醒「不要自己往上面套」。火星的庙旺落陷与吉凶没有系统讲，只提到它守护白羊是「本色出演」。",
  "source": {
   "page": 13,
   "part": "现代占星初级课（8）",
   "t": 3731
  }
 },
 {
  "term": "金星",
  "category": "planet",
  "covered": true,
  "meaning": "金星是「一颗非常美丽的星体」，但天文环境极差，所以课程说它「如同爱情一般非常的美丽，但它却会伤害你」；符号是精神之圆在上、物质十字在下，因此真正的爱情一定是精神凌驾于物质之上。它主宰感情、一切美丽与让人开心的事物，是「你快乐的来源」，也是你赚钱与审美的来源；落座决定你的恋爱方式、你会喜欢什么样的人。",
  "keywords": [
   "爱情",
   "快乐",
   "美丽",
   "小吉星",
   "精神凌驾于物质",
   "恋爱的方式"
  ],
  "usage": "判读必须分男女盘：男盘金星＝会喜欢什么星座特质的女孩子，女盘金星＝喜欢上一个人之后会呈现出来的金星特质。落宫定快乐与赚钱的领域（金星二宫＝钱花在变美上、靠花钱表达爱、也常在美业或服装生意上赚钱）。吉凶：课程称金星为「小吉星」，金星落二宫财运不会特别差。庙旺：金星金牛是「旺」的位置（金星也守护金牛），但讲者说金星金牛过重会偏物质与肉体欲望。金星本命受克时，好坏相位都只是把那股力道放大。",
  "evidence": "金星它代表的就是你快乐的来源是在什么地方",
  "caveats": "讲者明确反对用金星落座判「渣」——「每一个金星都会出渣男渣女」，所以他不认为有哪个金星更渣。金星金牛「很旺」却仍偏欲望，是他对通行说法的修正。课程提过「同性恋的问题往往在金星上是能够看得出来的」，但只抛结论、没有展开。",
  "source": {
   "page": 8,
   "part": "现代占星初级课（4）",
   "t": 3397
  }
 },
 {
  "term": "双子座",
  "category": "sign",
  "covered": true,
  "meaning": "双子座是第三个星座，风元素中的变动型、阳性星座，守护星是水星，课程用「上小学之前的宝宝」来比喻它。它聪明、好学、学习能力强、能说会道、爱交流也爱八卦，缺点则是狡猾、不靠谱、浮躁、好动和不稳定。基本含义是「从一个点出发，多样化地往外连接」，很变动；代表身体部位是支气管到肺部的连接处。",
  "keywords": [
   "变动",
   "水星",
   "沟通",
   "八卦",
   "花心",
   "不稳定"
  ],
  "usage": "判读时作为「多点连接、不断变化」的原型：上升双子命主星是水星，人生基调被水星影响，渴望学习、沟通、探索，不会安于现状；水星落双子是庙位，信息接收与学习极快；木星进入双子预示信息交流与知识分享的时代大爆发。",
  "evidence": "它的基本含义就是从一个点出发多样化的往外连接然后很变动",
  "caveats": "讲者明说双子座名声一直不好（花心、爱撩、爱说话）「是有原因的」——风元素本就爱聊天好动，加上变动型；另一处又提醒星座只是「性格脚本」，行星才是演员，不要把星座特质直接等同于人。",
  "source": {
   "page": 6,
   "part": "现代占星初级课（2）",
   "t": 1354
  }
 },
 {
  "term": "双鱼座",
  "category": "sign",
  "covered": true,
  "meaning": "双鱼座是第十二个、也是最后一个星座，符号标志着复杂，符号能量带有很强大的灵性，符号特点是两条鱼被一道直线串联、绑在一起。课程说它是能贯穿前面所有星座的一个星座：一条是美人鱼，可以无限慈悲、美丽、包容，另一条是鲨鱼。它不靠大脑而靠所有感知去判断，是一种混沌的状态，对应第十二宫（占星学里最凶、也是业力宫位）；上升双鱼由海王星守护，世界观偏童话梦幻，感知力超强。",
  "keywords": [
   "复杂",
   "灵性",
   "混沌",
   "两条鱼",
   "感知",
   "十二宫"
  ],
  "usage": "判读时作为「感知与消融」的原型：上升双鱼守护星是海王星，基调偏童话梦幻、感知力极强；月亮双鱼富同情心、吸收大量情感、直觉强但控制不住情绪；群星双鱼落八宫会同时放大八宫与双鱼的能量（生死、蔓延）；二宫宫头双鱼时，古典看木星、现代看海王星，两条守护链都要追。",
  "evidence": "双鱼座呢它的符号标志着复杂它的符号能量呢是带有很强大的灵性的",
  "caveats": "讲者特意纠正「双鱼是中央空调」的说法，认为双鱼并不是对谁都好，而是根本摸不透、是混沌的；又自陈「我很惧怕月双鱼，因为我妈妈就是月双鱼」，解读带个人经验。",
  "source": {
   "page": 1,
   "part": "1.小白营（第1天）",
   "t": 1014
  }
 },
 {
  "term": "处女座",
  "category": "sign",
  "covered": true,
  "meaning": "处女座是第六个星座，符号像一个美丽的少女，符号能量代表分析力。它追求完美，所以对事情吹毛求疵，也很有服务他人的意识；最大优点是很懂照顾别人、尤其是日常生活细节，最大问题是用自己的完美主义标准去要求别人，让对方感到压力。守护星是水星，属土元素；讲者说它是「市面上被黑得最多」的星座。",
  "keywords": [
   "完美主义",
   "分析力",
   "服务",
   "细节",
   "吹毛求疵"
  ],
  "usage": "判读时作为「细节、分析、服务」的原型：上升处女命主星是水星，第一印象是细致、带服务意识、有条理；水星处女承继水星的逻辑性，擅长在大量信息里分辨分析、整理文案；火星处女适合匠人式的极致工作，发脾气时爱指责挑剔；六宫、十宫宫头落处女时以水星飞宫作连接。",
  "evidence": "那处女座他其实总是追求完美你可以去思考一下一个美丽的少女她是不是非常的洁净",
  "caveats": "讲者自陈「我是基础处女座很多的一个人」，身边处女成分强的朋友、前任多，故对处女座比较了解，解读带亲近色彩；另说处女与射手是敌人——一个看细节、一个看大局。",
  "source": {
   "page": 1,
   "part": "1.小白营（第1天）",
   "t": 638
  }
 },
 {
  "term": "天秤座",
  "category": "sign",
  "covered": true,
  "meaning": "天秤座是第七个星座，符号象征平衡，符号能量是衡量的状态，像秤砣或天平，标志秋天到来。它对应第七宫婚姻宫，核心含义是「从我变成我们」——从自我的状态变成「我们好才是都好」，所以不喜欢争吵、自私和粗糙，希望和平美好、大家都好。它属风元素、开创型星座，守护星是金星，很会聊天、很会做人；但也常为了平衡而委屈自己，容易做老好人。",
  "keywords": [
   "平衡",
   "衡量",
   "从我变成我们",
   "和平",
   "老好人",
   "金星"
  ],
  "usage": "判读时作为「关系与平衡」的原型：上升天秤命主星是金星，会把自己打理得干净好看、男生绅士女生淑女，且能极快分辨圈子里谁跟谁关系好；火星落天秤是落线，很难拍板做决定；水星天秤易选择困难、擅长沟通公关。",
  "evidence": "天秤座告诉我们你要从我变成我们了你要从一个自我的状态变成了一个我们好才是都好的一个状态",
  "caveats": "讲者纠正「天秤座有选择困难症」的说法：其实是水星天秤难做决定，因为想法太偏平衡；又说天秤的金星偏美好与和平层面，与金牛的金星偏物质层面不一样；上升天秤「一般来说不会特别难看」的前提是金星与一宫未被克。",
  "source": {
   "page": 6,
   "part": "现代占星初级课（2）",
   "t": 2744
  }
 },
 {
  "term": "天蝎座",
  "category": "sign",
  "covered": true,
  "meaning": "天蝎座是第八个星座，符号象征神秘感，符号能量带攻击性与尖锐性（高高翘起、带钩的蝎尾）。课程的底层逻辑是：它是一只体积很小的蝎子，虽有毒却无力与牛、狮子相比，所以必须不断观望四周的危机，因而缺乏安全感、对危机极敏感，思考力与反侦察能力很强，是天生的警察和侦探；优点是直觉敏锐、冷静、重生、意志力强、观察仔细，缺点是阴沉、残忍、猜忌、独断。",
  "keywords": [
   "神秘感",
   "安全感",
   "危机感",
   "腹黑",
   "侦探",
   "重生"
  ],
  "usage": "判读时作为「危机与洞察」的原型：上升天蝎像戴着黑色墨镜看世界；月亮天蝎不信任任何人、多疑且易抑郁；水星天蝎凭直觉、一针见血、说话刻薄；火星天蝎为庙位、快狠准、喜欢背后观察再计划；天顶天蝎对名声与社会地位有极度欲望、适合从商但易与领导起冲突。",
  "evidence": "天蝎座的人往往会比较的缺乏安全感对周边的危机会比较的敏感",
  "caveats": "讲者明说「我个人会有个人色彩在里面，我会比较喜欢天蝎的感觉」，自陈偏好；又把天蝎的胆怯转成正向解读——正因为胆怯才谨慎，「某一些特质还是可以被去学习的」。",
  "source": {
   "page": 1,
   "part": "1.小白营（第1天）",
   "t": 764
  }
 },
 {
  "term": "射手座",
  "category": "sign",
  "covered": true,
  "meaning": "射手座是第九个星座，符号象征坦率，符号能量是探索和观望，记忆特点是射出的利剑。这支箭朝远方飞、从不打算停下来，所以它向往自由、不愿为任何人停留，追求真理、看世界的变化并找出背后的哲学观点。它属火元素、变动型，守护星是木星：优点是乐观、有大局观、思维逻辑层次高，负面是看得太远而忽略细节、像电波一样没有温度。",
  "keywords": [
   "自由",
   "探索",
   "利剑",
   "乐观",
   "大局观",
   "花心"
  ],
  "usage": "判读时作为「向远方、要成长」的原型：上升射手命主星是木星（最大的一颗吉星），基调乐观，像戴黄色墨镜看世界，父母给的宽容度高；月亮射手的安全感来自事业与名望；水星射手是落线，逻辑发散但学习能力强；金星射手喜欢能一起成长、格局大的人。",
  "evidence": "那射手座的符号象征着坦率它的符号能量是探索和观望它的记忆特点是射出的利剑",
  "caveats": "讲者自陈「我自己本人就是水射手，太阳又是射手」，解读带个人色彩；并特意为射手的「花心」给出客观解释：变动型星座不会在任何地方稳定，加上火元素行为动力多变，与双子「好奇式」的花心不同。",
  "source": {
   "page": 1,
   "part": "1.小白营（第1天）",
   "t": 857
  }
 },
 {
  "term": "巨蟹座",
  "category": "sign",
  "covered": true,
  "meaning": "巨蟹座是第四个星座，符号是两个螃蟹的钳夹在一起，标志夏天到来。螃蟹横着走、遇危险就缩回壳里，所以它天生需要安全感，要「把家带着走」；看似壳硬、可能显得冷漠，内心却充满善意和温情，渴望在任何场所照顾大家、在感情里建立家的氛围。守护星是月亮，属水元素、开创型，代表胸部和胃部；正面很会照顾人、顾家、善解人意、节约，负面是脆弱、多疑、嫉妒、情绪化、情感需求大。",
  "keywords": [
   "安全感",
   "壳",
   "家",
   "多疑",
   "月亮",
   "水元素"
  ],
  "usage": "判读时作为「安全感与家」的原型：上升巨蟹命主星是月亮，世界观是需要充满爱与疗愈、以感觉为主，外貌偏圆润娃娃脸；月亮落巨蟹是庙位、共情强但容易玻璃心；四宫对应巨蟹座，是内心的根源与情绪；宫头落巨蟹时以月亮飞宫去连接其他宫位。",
  "evidence": "对于巨蟹座来说牠们天生是需要有一定的安全感的那么就是牠们背上的壳牠们需要把家带著走",
  "caveats": "讲者自陈上升狮子、风火强，共情能力没有那么强，对巨蟹式情绪的表达可能偏客观；又用「很水元素很女人的特质」来解释巨蟹的多疑与嫉妒，属其个人表述。",
  "source": {
   "page": 1,
   "part": "1.小白营（第1天）",
   "t": 479
  }
 },
 {
  "term": "摩羯座",
  "category": "sign",
  "covered": true,
  "meaning": "摩羯座是第十个星座，属土元素里的开创型——在土元素的稳重安稳中它是愿意去闯、去打拼的那一个。它由土星守护，而土星是占星中的凶星、代表业力，所以上升摩羯的命主星土星即「今生的业」。特质是很能忍、有耐力、认真、守制度、一步一个脚印，肯吃苦也习惯性忍耐，因此被称为工作狂；同时会自我压抑、不愿变通，深层需求是被认可。",
  "keywords": [
   "忍耐",
   "一步一个脚印",
   "工作狂",
   "制度",
   "业力",
   "自我压抑"
  ],
  "usage": "判读时作为「结构与耐力」的原型：上升摩羯命主星是土星，外形精瘦、骨骼感明显；水星摩羯思维保守传统、守规则、适合行政与公职；摩羯座对应政治、制度与框架，土星、木星过摩羯时社会制度层面出现重组与瓦解。",
  "evidence": "他们习惯性的忍耐甚至可以说在他们的骨子里他们就觉得说人生就是需要去一步一个脚印需要去出苦头",
  "caveats": "讲者说「摩羯座说他是工作狂是有一定依据的」，把工作狂归因于愿意接受制度、想被认可；但也指出这种忍耐会消耗自己，且摩羯重的人自我压抑、不愿变通。",
  "source": {
   "page": 6,
   "part": "现代占星初级课（2）",
   "t": 4136
  }
 },
 {
  "term": "水瓶座",
  "category": "sign",
  "covered": true,
  "meaning": "水瓶座是第十一个星座，属风元素中的固定型：风元素里最固定稳定、已在高层面而不愿变通。课程说它是十二星座里唯一没有生命特征、最孤单的一个星座，但它自己不觉得孤单，因为已经脱离肉身，是一种灵体、电波、能量、磁场，是「上帝视角」，所以超脱、抽离、反传统，见解与思维方式独特，能看到大多数人看不到的一面（很多科学家水瓶特质强）。缺点是让人感觉怪异、冷漠，过于理性而没有人情味。",
  "keywords": [
   "电波",
   "独特",
   "反传统",
   "冷漠",
   "上帝视角",
   "固定型"
  ],
  "usage": "判读时作为「抽离与革新」的原型：上升水瓶偏独立、个人化；月亮水瓶让人觉得得不到情感回馈；金星水瓶有疏离感，跟谁都可以暧昧又像朋友；天王星守护水瓶座，代表创新、除旧、革命与独特性；木星、土星过水瓶对应风元素时代与高科技创新的爆发。",
  "evidence": "水瓶座是我们十二星座里面唯一的一个没有生命特征以及最孤单的一个星座",
  "caveats": "讲者用调侃语气说水瓶「神经病、你们是外星人吧」，并说水瓶与巨蟹、天蝎、双鱼在一起会把对方搞死，属其个人风格化表述；另强调水瓶「不会觉得自己孤单」是它自己的视角。",
  "source": {
   "page": 6,
   "part": "现代占星初级课（2）",
   "t": 4289
  }
 },
 {
  "term": "狮子座",
  "category": "sign",
  "covered": true,
  "meaning": "狮子座是第五个星座，符号象征权力，这个权力意味着「我是国王」。课程把它对应到青春期阶段，底层需求是渴望被认可、被平等看待，所以要面子、爱被瞩目、渴望成为中心点和焦点，表达常带夸张。它属火元素、固定型（比较固执），守护星是太阳——太阳是中心点、核心价值，与狮子「称王」是本色出演。",
  "keywords": [
   "权力",
   "中心点",
   "面子",
   "渴望被认可",
   "青春期",
   "太阳"
  ],
  "usage": "判读时作为「要被看见、要当中心」的原型：上升狮子命主星是太阳，价值感在于展现自己、气场强、渴望成为焦点；月亮狮子需要领导力与话语权、要得到认可才有安全感，其母亲也渴望被认可、略强势；天顶狮子的职业基调是站到台前、做管理；第五宫等同于狮子座。",
  "evidence": "狮子座是我们的第五个星座他的符号象征着权力",
  "caveats": "讲者自陈「我自己就是非常典型的上升狮子，而且上升狮子很重」，对狮子的解读带个人经验；又提醒狮子座要顺着他的毛摸，一反抗、让他没面子他就会暴，顺着他就是小猫。",
  "source": {
   "page": 1,
   "part": "1.小白营（第1天）",
   "t": 576
  }
 },
 {
  "term": "白羊座",
  "category": "sign",
  "covered": true,
  "meaning": "课程把白羊座定为十二星座的第一个、起始星座，符号像公羊头角也像春天的小草，在四季划分上代表春分，所以它是全新开端、新生的状态，带着上进心、积极和向阳的劲头。基本含义是「以我为中心，带领大家一起行动」。它属火元素、开创型、阳性星座，由火星守护；正面是积极向阳有活力，负面是过于冲动、自我，可能伤到别人。",
  "keywords": [
   "全新的开端",
   "春分",
   "以我为中心",
   "冲动",
   "火元素",
   "开创型"
  ],
  "usage": "判读时用来定位「我要去闯」的原型：太阳落白羊者的核心性格是发挥冲劲、想到就去做，但要提醒别过于冲动；火星落白羊是庙位（本色出演）、能量被 double，做事一马当先却耐力不足；上升白羊给人的第一印象是在乎个人状态、想闯想突破。",
  "evidence": "白羊座的基本含义呢就是以我为中心带领大家一起去行动",
  "caveats": "讲者强调同一事件一定同时有正面与负面特质，白羊的负面（冲动、自我、伤到别人）与其正面同等重要；又说火星白羊若与冥王星成相位，较易出现家暴或暴力倾向，但那是「脾气上来打一下」，不是长期虐待。",
  "source": {
   "page": 6,
   "part": "现代占星初级课（2）",
   "t": 730
  }
 },
 {
  "term": "金牛座",
  "category": "sign",
  "covered": true,
  "meaning": "金牛座是第二个星座，被讲者称为「物质的星座」，它主宰人类生存的基本补给（食物、金钱），所以「金牛爱钱」是正常的事。形象上是一头踏实、稳重、慢悠悠规划物质生活的牛，因此固执、占有欲强、喜欢享乐与守着自己的财。基本含义是把所有分散的能量合为自己的东西、死死守住。它属土元素、固定型、阴性星座，守护星是金星，代表身体部位是甲状腺与脖颈。",
  "keywords": [
   "物质的星座",
   "补给",
   "固执",
   "占有欲",
   "死死的守住",
   "固定型"
  ],
  "usage": "判读时作为「守住资源」的原型：金星落金牛为入庙，代表魅力与爱情、感情较稳定；月亮落金牛是旺位，情绪波动小、物质安全感需求高（「金钱比爱情更给他富足感」）；火星金牛原始欲望与肉体占有欲强；天王星过金牛则对应女性主义与金融市场被颠覆。",
  "evidence": "金牛座基本含义是什么就是把所有分散的能量合为自己的东西死死的守住",
  "caveats": "讲者主动澄清外界「金牛座很爱钱」的印象：课程给的解释是它主宰人类生存的基本补给，所以爱钱很正常；同时把固执、占有欲、过于物化金钱列为它的负面呈现。",
  "source": {
   "page": 6,
   "part": "现代占星初级课（2）",
   "t": 964
  }
 }
];


/* 涓浗澶ч檰鍦板悕绱㈠紩锛?placeCount 鏉★紝鍒板幙绾?*/
const PLACES = [["上海市",31.236,121.481],["上海市 嘉定区",31.38,121.273],["上海市 奉贤区",30.924,121.481],["上海市 宝山区",31.41,121.497],["上海市 崇明区",31.336,121.41],["上海市 徐汇区",31.195,121.443],["上海市 普陀区",31.255,121.404],["上海市 杨浦区",31.266,121.533],["上海市 松江区",31.037,121.234],["上海市 浦东新区",31.227,121.55],["上海市 虹口区",31.27,121.512],["上海市 金山区",30.748,121.348],["上海市 长宁区",31.227,121.43],["上海市 闵行区",31.119,121.389],["上海市 青浦区",31.155,121.131],["上海市 静安区",31.234,121.453],["上海市 黄浦区",31.237,121.492],["云南省 临沧市",23.89,100.095],["云南省 临沧市 临翔区",23.901,100.088],["云南省 临沧市 云县",24.443,100.13],["云南省 临沧市 凤庆县",24.586,99.935],["云南省 临沧市 双江拉祜族佤族布朗族傣族自治县",23.48,99.834],["云南省 临沧市 永德县",24.025,99.265],["云南省 临沧市 沧源佤族自治县",23.153,99.253],["云南省 临沧市 耿马傣族佤族自治县",23.543,99.404],["云南省 临沧市 镇康县",23.768,98.832],["云南省 丽江市",26.861,100.232],["云南省 丽江市 华坪县",26.635,101.272],["云南省 丽江市 古城区",26.883,100.232],["云南省 丽江市 宁蒗彝族自治县",27.288,100.859],["云南省 丽江市 永胜县",26.69,100.758],["云南省 丽江市 玉龙纳西族自治县",26.827,100.244],["云南省 保山市",25.139,99.177],["云南省 保山市 施甸县",24.729,99.195],["云南省 保山市 昌宁县",24.834,99.612],["云南省 保山市 腾冲市",25.027,98.498],["云南省 保山市 隆阳区",25.127,99.172],["云南省 保山市 龙陵县",24.593,98.696],["云南省 大理白族自治州",25.598,100.237],["云南省 大理白族自治州 云龙县",25.892,99.377],["云南省 大理白族自治州 剑川县",26.543,99.912],["云南省 大理白族自治州 南涧彝族自治县",25.049,100.516],["云南省 大理白族自治州 大理市",25.598,100.237],["云南省 大理白族自治州 宾川县",25.835,100.578],["云南省 大理白族自治州 巍山彝族回族自治县",25.233,100.313],["云南省 大理白族自治州 弥渡县",25.349,100.498],["云南省 大理白族自治州 永平县",25.47,99.547],["云南省 大理白族自治州 洱源县",26.12,99.969],["云南省 大理白族自治州 漾濞彝族自治县",25.676,99.964],["云南省 大理白族自治州 祥云县",25.49,100.557],["云南省 大理白族自治州 鹤庆县",26.566,100.182],["云南省 德宏傣族景颇族自治州",24.438,98.591],["云南省 德宏傣族景颇族自治州 梁河县",24.811,98.303],["云南省 德宏傣族景颇族自治州 瑞丽市",24.438,98.591],["云南省 德宏傣族景颇族自治州 盈江县",24.712,97.938],["云南省 德宏傣族景颇族自治州 芒市",24.438,98.591],["云南省 德宏傣族景颇族自治州 陇川县",24.189,97.799],["云南省 怒江傈僳族自治州",25.824,98.863],["云南省 怒江傈僳族自治州 兰坪白族普米族自治县",26.459,99.423],["云南省 怒江傈僳族自治州 泸水市",25.829,98.865],["云南省 怒江傈僳族自治州 福贡县",26.908,98.876],["云南省 怒江傈僳族自治州 贡山独龙族怒族自治县",27.823,98.736],["云南省 文山壮族苗族自治州",23.406,104.223],["云南省 文山壮族苗族自治州 丘北县",24.057,104.173],["云南省 文山壮族苗族自治州 富宁县",23.631,105.637],["云南省 文山壮族苗族自治州 广南县",24.052,105.062],["云南省 文山壮族苗族自治州 文山市",23.392,104.239],["云南省 文山壮族苗族自治州 砚山县",23.611,104.344],["云南省 文山壮族苗族自治州 西畴县",23.443,104.679],["云南省 文山壮族苗族自治州 马关县",23.019,104.4],["云南省 文山壮族苗族自治州 麻栗坡县",23.132,104.71],["云南省 昆明市",24.874,102.852],["云南省 昆明市 东川区",26.089,103.194],["云南省 昆明市 五华区",25.05,102.713],["云南省 昆明市 呈贡区",24.892,102.827],["云南省 昆明市 安宁市",24.926,102.484],["云南省 昆明市 官渡区",25.021,102.75],["云南省 昆明市 宜良县",24.925,103.148],["云南省 昆明市 富民县",25.228,102.504],["云南省 昆明市 寻甸回族彝族自治县",25.564,103.264],["云南省 昆明市 嵩明县",25.344,103.044],["云南省 昆明市 晋宁区",24.676,102.602],["云南省 昆明市 盘龙区",25.122,102.759],["云南省 昆明市 石林彝族自治县",24.778,103.297],["云南省 昆明市 禄劝彝族苗族自治县",25.558,102.477],["云南省 昆明市 西山区",25.043,102.672],["云南省 昭通市",27.344,103.724],["云南省 昭通市 大关县",27.754,103.898],["云南省 昭通市 威信县",27.853,105.056],["云南省 昭通市 巧家县",26.915,102.937],["云南省 昭通市 彝良县",27.632,104.054],["云南省 昭通市 昭阳区",27.326,103.713],["云南省 昭通市 水富市",28.636,104.422],["云南省 昭通市 永善县",28.235,103.645],["云南省 昭通市 盐津县",28.114,104.242],["云南省 昭通市 绥江县",28.604,103.965],["云南省 昭通市 镇雄县",27.448,104.88],["云南省 昭通市 鲁甸县",27.193,103.564],["云南省 普洱市",22.831,100.973],["云南省 普洱市 墨江哈尼族自治县",23.438,101.699],["云南省 普洱市 孟连傣族拉祜族佤族自治县",22.335,99.591],["云南省 普洱市 宁洱哈尼族彝族自治县",23.055,101.052],["云南省 普洱市 思茅区",22.792,100.984],["云南省 普洱市 景东彝族自治县",24.452,100.838],["云南省 普洱市 景谷傣族彝族自治县",23.503,100.709],["云南省 普洱市 江城哈尼族彝族自治县",22.592,101.868],["云南省 普洱市 澜沧拉祜族自治县",22.562,99.939],["云南省 普洱市 西盟佤族自治县",22.651,99.597],["云南省 普洱市 镇沅彝族哈尼族拉祜族自治县",24.01,101.116],["云南省 曲靖市",25.496,103.802],["云南省 曲靖市 会泽县",26.424,103.303],["云南省 曲靖市 宣威市",26.226,104.112],["云南省 曲靖市 富源县",25.68,104.261],["云南省 曲靖市 师宗县",24.828,103.992],["云南省 曲靖市 沾益区",25.607,103.828],["云南省 曲靖市 罗平县",24.891,104.316],["云南省 曲靖市 陆良县",25.036,103.673],["云南省 曲靖市 马龙区",25.434,103.585],["云南省 曲靖市 麒麟区",25.502,103.811],["云南省 楚雄彝族自治州",25.052,101.534],["云南省 楚雄彝族自治州 元谋县",25.711,101.88],["云南省 楚雄彝族自治州 南华县",25.199,101.28],["云南省 楚雄彝族自治州 双柏县",24.695,101.648],["云南省 楚雄彝族自治州 大姚县",25.728,101.331],["云南省 楚雄彝族自治州 姚安县",25.51,101.249],["云南省 楚雄彝族自治州 楚雄市",25.039,101.552],["云南省 楚雄彝族自治州 武定县",25.536,102.411],["云南省 楚雄彝族自治州 永仁县",26.056,101.672],["云南省 楚雄彝族自治州 牟定县",25.319,101.553],["云南省 楚雄彝族自治州 禄丰县",25.156,102.086],["云南省 玉溪市",24.358,102.554],["云南省 玉溪市 元江哈尼族彝族傣族自治县",23.608,101.999],["云南省 玉溪市 华宁县",24.199,102.935],["云南省 玉溪市 峨山彝族自治县",24.175,102.413],["云南省 玉溪市 新平彝族傣族自治县",24.076,101.996],["云南省 玉溪市 易门县",24.677,102.17],["云南省 玉溪市 江川区",24.293,102.761],["云南省 玉溪市 澄江县",24.679,102.915],["云南省 玉溪市 红塔区",24.36,102.552],["云南省 玉溪市 通海县",24.118,102.732],["云南省 红河哈尼族彝族自治州",23.374,102.428],["云南省 红河哈尼族彝族自治州 个旧市",23.365,103.167],["云南省 红河哈尼族彝族自治州 元阳县",23.226,102.841],["云南省 红河哈尼族彝族自治州 屏边苗族自治县",22.99,103.693],["云南省 红河哈尼族彝族自治州 建水县",23.641,102.833],["云南省 红河哈尼族彝族自治州 开远市",23.72,103.274],["云南省 红河哈尼族彝族自治州 弥勒市",24.418,103.421],["云南省 红河哈尼族彝族自治州 河口瑶族自治县",22.535,103.945],["云南省 红河哈尼族彝族自治州 泸西县",24.538,103.773],["云南省 红河哈尼族彝族自治州 石屏县",23.712,102.502],["云南省 红河哈尼族彝族自治州 红河县",23.374,102.428],["云南省 红河哈尼族彝族自治州 绿春县",23.0,102.398],["云南省 红河哈尼族彝族自治州 蒙自市",23.402,103.372],["云南省 红河哈尼族彝族自治州 金平苗族瑶族傣族自治县",22.786,103.232],["云南省 西双版纳傣族自治州",22.014,100.803],["云南省 西双版纳傣族自治州 勐海县",21.963,100.459],["云南省 西双版纳傣族自治州 勐腊县",21.465,101.572],["云南省 西双版纳傣族自治州 景洪市",22.017,100.806],["云南省 迪庆藏族自治州",27.825,99.71],["云南省 迪庆藏族自治州 德钦县",28.47,98.924],["云南省 迪庆藏族自治州 维西傈僳族自治县",27.183,99.293],["云南省 迪庆藏族自治州 香格里拉市",27.836,99.707],["内蒙古自治区 乌兰察布市",41.001,113.139],["内蒙古自治区 乌兰察布市 丰镇市",40.442,113.117],["内蒙古自治区 乌兰察布市 兴和县",40.879,113.841],["内蒙古自治区 乌兰察布市 凉城县",40.537,112.511],["内蒙古自治区 乌兰察布市 化德县",41.91,114.016],["内蒙古自治区 乌兰察布市 卓资县",40.9,112.584],["内蒙古自治区 乌兰察布市 商都县",41.568,113.585],["内蒙古自治区 乌兰察布市 四子王旗",41.539,111.712],["内蒙古自治区 乌兰察布市 察哈尔右翼中旗",41.283,112.643],["内蒙古自治区 乌兰察布市 察哈尔右翼前旗",40.791,113.222],["内蒙古自治区 乌兰察布市 察哈尔右翼后旗",41.442,113.199],["内蒙古自治区 乌兰察布市 集宁区",41.041,113.121],["内蒙古自治区 乌海市",39.662,106.8],["内蒙古自治区 乌海市 乌达区",39.511,106.733],["内蒙古自治区 乌海市 海勃湾区",39.697,106.829],["内蒙古自治区 乌海市 海南区",39.447,106.898],["内蒙古自治区 兴安盟",46.088,122.044],["内蒙古自治区 兴安盟 乌兰浩特市",46.079,122.1],["内蒙古自治区 兴安盟 扎赉特旗",46.729,122.906],["内蒙古自治区 兴安盟 科尔沁右翼中旗",45.066,121.484],["内蒙古自治区 兴安盟 科尔沁右翼前旗",46.083,121.965],["内蒙古自治区 兴安盟 突泉县",45.388,121.601],["内蒙古自治区 兴安盟 阿尔山市",47.183,119.951],["内蒙古自治区 包头市",40.663,109.847],["内蒙古自治区 包头市 东河区",40.582,110.05],["内蒙古自治区 包头市 九原区",40.613,109.97],["内蒙古自治区 包头市 包头稀土高新技术产业开发区",40.637,109.846],["内蒙古自治区 包头市 固阳县",41.04,110.066],["内蒙古自治区 包头市 土默特右旗",40.575,110.53],["内蒙古自治区 包头市 昆都仑区",40.648,109.846],["内蒙古自治区 包头市 白云鄂博矿区",41.775,109.98],["内蒙古自治区 包头市 石拐区",40.678,110.278],["内蒙古自治区 包头市 达尔罕茂明安联合旗",41.705,110.44],["内蒙古自治区 包头市 青山区",40.649,109.907],["内蒙古自治区 呼伦贝尔市",49.218,119.772],["内蒙古自治区 呼伦贝尔市 扎兰屯市",48.02,122.744],["内蒙古自治区 呼伦贝尔市 扎赉诺尔区",49.468,117.695],["内蒙古自治区 呼伦贝尔市 新巴尔虎右旗",48.677,116.831],["内蒙古自治区 呼伦贝尔市 新巴尔虎左旗",48.224,118.277],["内蒙古自治区 呼伦贝尔市 根河市",50.786,121.528],["内蒙古自治区 呼伦贝尔市 海拉尔区",49.218,119.742],["内蒙古自治区 呼伦贝尔市 满洲里市",49.604,117.385],["内蒙古自治区 呼伦贝尔市 牙克石市",49.292,120.718],["内蒙古自治区 呼伦贝尔市 莫力达瓦达斡尔族自治旗",48.483,124.525],["内蒙古自治区 呼伦贝尔市 鄂伦春自治旗",50.598,123.732],["内蒙古自治区 呼伦贝尔市 鄂温克族自治旗",49.153,119.761],["内蒙古自治区 呼伦贝尔市 阿荣旗",48.132,123.465],["内蒙古自治区 呼伦贝尔市 陈巴尔虎旗",49.335,119.43],["内蒙古自治区 呼伦贝尔市 额尔古纳市",50.248,120.187],["内蒙古自治区 呼和浩特市",40.848,111.756],["内蒙古自治区 呼和浩特市 呼和浩特经济技术开发区",40.79,111.548],["内蒙古自治区 呼和浩特市 呼和浩特金海工业园区",40.811,111.612],["内蒙古自治区 呼和浩特市 和林格尔县",40.385,111.828],["内蒙古自治区 呼和浩特市 回民区",40.815,111.63],["内蒙古自治区 呼和浩特市 土默特左旗",40.735,111.17],["内蒙古自治区 呼和浩特市 托克托县",40.283,111.201],["内蒙古自治区 呼和浩特市 新城区",40.864,111.672],["内蒙古自治区 呼和浩特市 武川县",41.102,111.457],["内蒙古自治区 呼和浩特市 清水河县",39.926,111.654],["内蒙古自治区 呼和浩特市 玉泉区",40.758,111.682],["内蒙古自治区 呼和浩特市 赛罕区",40.798,111.708],["内蒙古自治区 巴彦淖尔市",40.749,107.394],["内蒙古自治区 巴彦淖尔市 临河区",40.757,107.37],["内蒙古自治区 巴彦淖尔市 乌拉特中旗",41.593,108.52],["内蒙古自治区 巴彦淖尔市 乌拉特前旗",40.742,108.659],["内蒙古自治区 巴彦淖尔市 乌拉特后旗",41.089,107.082],["内蒙古自治区 巴彦淖尔市 五原县",41.094,108.273],["内蒙古自治区 巴彦淖尔市 杭锦后旗",40.892,107.157],["内蒙古自治区 巴彦淖尔市 磴口县",40.336,107.015],["内蒙古自治区 赤峰市",42.262,118.896],["内蒙古自治区 赤峰市 元宝山区",42.045,119.295],["内蒙古自治区 赤峰市 克什克腾旗",43.271,117.552],["内蒙古自治区 赤峰市 喀喇沁旗",41.932,118.71],["内蒙古自治区 赤峰市 宁城县",41.6,119.351],["内蒙古自治区 赤峰市 巴林右旗",43.54,118.67],["内蒙古自治区 赤峰市 巴林左旗",43.976,119.386],["内蒙古自治区 赤峰市 敖汉旗",42.297,119.928],["内蒙古自治区 赤峰市 松山区",42.292,118.939],["内蒙古自治区 赤峰市 林西县",43.624,118.062],["内蒙古自治区 赤峰市 红山区",42.27,118.964],["内蒙古自治区 赤峰市 翁牛特旗",42.942,119.013],["内蒙古自治区 赤峰市 阿鲁科尔沁旗",43.878,120.073],["内蒙古自治区 通辽市",43.658,122.251],["内蒙古自治区 通辽市 奈曼旗",42.872,120.665],["内蒙古自治区 通辽市 库伦旗",42.741,121.817],["内蒙古自治区 通辽市 开鲁县",43.606,121.325],["内蒙古自治区 通辽市 扎鲁特旗",44.562,120.919],["内蒙古自治区 通辽市 科尔沁区",43.629,122.262],["内蒙古自治区 通辽市 科尔沁左翼中旗",43.629,122.262],["内蒙古自治区 通辽市 科尔沁左翼后旗",43.629,122.262],["内蒙古自治区 通辽市 通辽经济技术开发区",43.658,122.256],["内蒙古自治区 通辽市 霍林郭勒市",45.538,119.67],["内蒙古自治区 鄂尔多斯市",39.614,109.787],["内蒙古自治区 鄂尔多斯市 东胜区",39.828,109.97],["内蒙古自治区 鄂尔多斯市 乌审旗",38.61,108.824],["内蒙古自治区 鄂尔多斯市 伊金霍洛旗",39.57,109.755],["内蒙古自治区 鄂尔多斯市 准格尔旗",39.871,111.246],["内蒙古自治区 鄂尔多斯市 康巴什区",39.616,109.87],["内蒙古自治区 鄂尔多斯市 杭锦旗",39.839,108.742],["内蒙古自治区 鄂尔多斯市 达拉特旗",40.419,110.04],["内蒙古自治区 鄂尔多斯市 鄂托克前旗",38.188,107.485],["内蒙古自治区 鄂尔多斯市 鄂托克旗",39.095,107.982],["内蒙古自治区 锡林郭勒盟",43.939,116.054],["内蒙古自治区 锡林郭勒盟 东乌珠穆沁旗",45.516,116.979],["内蒙古自治区 锡林郭勒盟 乌拉盖管委会",42.806,114.098],["内蒙古自治区 锡林郭勒盟 二连浩特市",43.649,111.958],["内蒙古自治区 锡林郭勒盟 多伦县",42.209,116.493],["内蒙古自治区 锡林郭勒盟 太仆寺旗",41.882,115.291],["内蒙古自治区 锡林郭勒盟 正蓝旗",42.247,115.999],["内蒙古自治区 锡林郭勒盟 正镶白旗",42.293,115.037],["内蒙古自治区 锡林郭勒盟 苏尼特右旗",42.747,112.649],["内蒙古自治区 锡林郭勒盟 苏尼特左旗",43.866,113.673],["内蒙古自治区 锡林郭勒盟 西乌珠穆沁旗",44.594,117.616],["内蒙古自治区 锡林郭勒盟 锡林浩特市",43.938,116.094],["内蒙古自治区 锡林郭勒盟 镶黄旗",42.238,113.855],["内蒙古自治区 锡林郭勒盟 阿巴嘎旗",44.028,114.957],["内蒙古自治区 阿拉善盟",38.858,105.735],["内蒙古自治区 阿拉善盟 内蒙古阿拉善经济开发区",38.858,105.735],["内蒙古自治区 阿拉善盟 阿拉善右旗",39.222,101.673],["内蒙古自治区 阿拉善盟 阿拉善左旗",38.839,105.673],["内蒙古自治区 阿拉善盟 额济纳旗",41.96,101.062],["北京市",39.911,116.413],["北京市 东城区",39.935,116.422],["北京市 丰台区",39.865,116.292],["北京市 大兴区",39.733,116.349],["北京市 密云区",40.523,116.92],["北京市 平谷区",40.147,117.127],["北京市 延庆区",40.439,115.991],["北京市 怀柔区",40.323,116.638],["北京市 房山区",39.754,116.149],["北京市 昌平区",40.226,116.238],["北京市 朝阳区",39.926,116.45],["北京市 海淀区",39.965,116.305],["北京市 石景山区",39.911,116.23],["北京市 西城区",39.918,116.373],["北京市 通州区",39.916,116.663],["北京市 门头沟区",39.946,116.108],["北京市 顺义区",40.136,116.661],["吉林省 吉林市",43.844,126.556],["吉林省 吉林市 丰满区",43.827,126.569],["吉林省 吉林市 吉林中国新加坡食品区",43.717,125.988],["吉林省 吉林市 吉林经济开发区",44.137,126.45],["吉林省 吉林市 吉林高新技术产业开发区",43.799,126.608],["吉林省 吉林市 昌邑区",43.888,126.581],["吉林省 吉林市 桦甸市",42.978,126.752],["吉林省 吉林市 永吉县",43.679,126.504],["吉林省 吉林市 磐石市",42.952,126.067],["吉林省 吉林市 舒兰市",44.412,126.971],["吉林省 吉林市 船营区",43.84,126.548],["吉林省 吉林市 蛟河市",43.73,127.351],["吉林省 吉林市 龙潭区",43.916,126.569],["吉林省 四平市",43.172,124.356],["吉林省 四平市 伊通满族自治县",43.351,125.311],["吉林省 四平市 公主岭市",43.511,124.829],["吉林省 四平市 双辽市",43.525,123.509],["吉林省 四平市 梨树县",43.313,124.342],["吉林省 四平市 铁东区",43.168,124.416],["吉林省 四平市 铁西区",43.153,124.352],["吉林省 延边朝鲜族自治州",42.916,129.477],["吉林省 延边朝鲜族自治州 和龙市",42.552,129.017],["吉林省 延边朝鲜族自治州 图们市",42.974,129.85],["吉林省 延边朝鲜族自治州 安图县",43.118,128.905],["吉林省 延边朝鲜族自治州 延吉市",42.913,129.521],["吉林省 延边朝鲜族自治州 敦化市",43.378,128.239],["吉林省 延边朝鲜族自治州 汪清县",43.318,129.778],["吉林省 延边朝鲜族自治州 珲春市",42.869,130.373],["吉林省 延边朝鲜族自治州 龙井市",42.772,129.433],["吉林省 松原市",45.147,124.831],["吉林省 松原市 乾安县",45.008,124.048],["吉林省 松原市 前郭尔罗斯蒙古族自治县",45.123,124.83],["吉林省 松原市 吉林松原经济开发区",45.147,124.831],["吉林省 松原市 宁江区",45.178,124.823],["吉林省 松原市 扶余市",44.994,126.057],["吉林省 松原市 长岭县",44.282,123.974],["吉林省 白城市",45.626,122.846],["吉林省 白城市 吉林白城经济开发区",45.625,122.852],["吉林省 白城市 大安市",45.513,124.299],["吉林省 白城市 洮北区",45.628,122.858],["吉林省 白城市 洮南市",45.341,122.794],["吉林省 白城市 通榆县",44.819,123.095],["吉林省 白城市 镇赉县",45.853,123.207],["吉林省 白山市",41.94,126.43],["吉林省 白山市 临江市",41.818,126.925],["吉林省 白山市 抚松县",42.227,127.455],["吉林省 白山市 江源区",42.063,126.597],["吉林省 白山市 浑江区",41.95,126.424],["吉林省 白山市 长白朝鲜族自治县",41.426,128.208],["吉林省 白山市 靖宇县",42.395,126.819],["吉林省 辽源市",42.894,125.15],["吉林省 辽源市 东丰县",42.683,125.537],["吉林省 辽源市 东辽县",42.932,124.998],["吉林省 辽源市 西安区",42.933,125.155],["吉林省 辽源市 龙山区",42.908,125.143],["吉林省 通化市",41.734,125.947],["吉林省 通化市 东昌区",41.708,125.934],["吉林省 通化市 二道江区",41.78,126.05],["吉林省 通化市 柳河县",42.291,125.751],["吉林省 通化市 梅河口市",42.545,125.718],["吉林省 通化市 辉南县",42.691,126.054],["吉林省 通化市 通化县",41.686,125.765],["吉林省 通化市 集安市",41.131,126.2],["吉林省 长春市",43.822,125.331],["吉林省 长春市 九台区",44.158,125.846],["吉林省 长春市 二道区",43.871,125.38],["吉林省 长春市 农安县",44.439,125.191],["吉林省 长春市 南关区",43.87,125.357],["吉林省 长春市 双阳区",43.531,125.671],["吉林省 长春市 宽城区",43.95,125.335],["吉林省 长春市 德惠市",44.527,125.735],["吉林省 长春市 朝阳区",43.841,125.295],["吉林省 长春市 榆树市",44.845,126.54],["吉林省 长春市 绿园区",43.887,125.262],["吉林省 长春市 长春净月高新技术产业开发区",43.806,125.405],["吉林省 长春市 长春汽车经济技术开发区",43.868,125.258],["吉林省 长春市 长春经济技术开发区",43.885,125.434],["吉林省 长春市 长春高新技术产业开发区",43.8,125.264],["四川省 乐山市",29.558,103.773],["四川省 乐山市 五通桥区",29.413,103.824],["四川省 乐山市 井研县",29.657,104.077],["四川省 乐山市 夹江县",29.744,103.578],["四川省 乐山市 峨眉山市",29.607,103.492],["四川省 乐山市 峨边彝族自治县",29.236,103.269],["四川省 乐山市 市中区",29.561,103.768],["四川省 乐山市 沐川县",28.963,103.908],["四川省 乐山市 沙湾区",29.419,103.556],["四川省 乐山市 犍为县",29.214,103.956],["四川省 乐山市 金口河区",29.251,103.085],["四川省 乐山市 马边彝族自治县",28.842,103.552],["四川省 内江市",29.586,105.065],["四川省 内江市 东兴区",29.598,105.083],["四川省 内江市 内江经济开发区",29.584,105.016],["四川省 内江市 威远县",29.534,104.674],["四川省 内江市 市中区",29.593,105.075],["四川省 内江市 资中县",29.77,104.858],["四川省 内江市 隆昌市",29.345,105.294],["四川省 凉山彝族自治州",27.888,102.274],["四川省 凉山彝族自治州 会东县",26.641,102.584],["四川省 凉山彝族自治州 会理县",26.661,102.251],["四川省 凉山彝族自治州 冕宁县",28.555,102.184],["四川省 凉山彝族自治州 喜德县",28.313,102.42],["四川省 凉山彝族自治州 宁南县",27.065,102.763],["四川省 凉山彝族自治州 布拖县",27.712,102.818],["四川省 凉山彝族自治州 德昌县",27.409,102.183],["四川省 凉山彝族自治州 昭觉县",28.021,102.849],["四川省 凉山彝族自治州 普格县",27.382,102.547],["四川省 凉山彝族自治州 木里藏族自治县",27.935,101.286],["四川省 凉山彝族自治州 甘洛县",28.965,102.779],["四川省 凉山彝族自治州 盐源县",27.428,101.515],["四川省 凉山彝族自治州 美姑县",28.334,103.139],["四川省 凉山彝族自治州 西昌市",27.901,102.271],["四川省 凉山彝族自治州 越西县",28.646,102.514],["四川省 凉山彝族自治州 金阳县",27.702,103.255],["四川省 凉山彝族自治州 雷波县",28.269,103.578],["四川省 南充市",30.844,106.118],["四川省 南充市 仪陇县",31.278,106.309],["四川省 南充市 南部县",31.354,106.044],["四川省 南充市 嘉陵区",30.765,106.078],["四川省 南充市 营山县",31.083,106.572],["四川省 南充市 蓬安县",31.035,106.418],["四川省 南充市 西充县",31.001,105.908],["四川省 南充市 阆中市",31.564,106.012],["四川省 南充市 顺庆区",30.803,106.098],["四川省 南充市 高坪区",30.787,106.126],["四川省 宜宾市",28.758,104.649],["四川省 宜宾市 兴文县",28.31,105.242],["四川省 宜宾市 南溪区",28.852,104.977],["四川省 宜宾市 叙州区",28.696,104.539],["四川省 宜宾市 屏山县",28.834,104.353],["四川省 宜宾市 江安县",28.73,105.074],["四川省 宜宾市 珙县",28.444,104.716],["四川省 宜宾市 筠连县",28.17,104.517],["四川省 宜宾市 翠屏区",28.772,104.626],["四川省 宜宾市 长宁县",28.588,104.928],["四川省 宜宾市 高县",28.443,104.524],["四川省 巴中市",31.873,106.752],["四川省 巴中市 南江县",32.353,106.834],["四川省 巴中市 巴中经济开发区",31.854,106.859],["四川省 巴中市 巴州区",31.858,106.776],["四川省 巴中市 平昌县",31.566,107.111],["四川省 巴中市 恩阳区",31.803,106.636],["四川省 巴中市 通江县",31.918,107.252],["四川省 广元市",32.442,105.85],["四川省 广元市 利州区",32.44,105.852],["四川省 广元市 剑阁县",32.293,105.532],["四川省 广元市 旺苍县",32.235,106.296],["四川省 广元市 昭化区",32.33,105.969],["四川省 广元市 朝天区",32.65,105.897],["四川省 广元市 苍溪县",31.739,105.941],["四川省 广元市 青川县",32.582,105.245],["四川省 广安市",30.462,106.64],["四川省 广安市 前锋区",30.506,106.904],["四川省 广安市 华蓥市",30.396,106.789],["四川省 广安市 岳池县",30.544,106.446],["四川省 广安市 广安区",30.48,106.649],["四川省 广安市 武胜县",30.355,106.302],["四川省 广安市 邻水县",30.341,106.936],["四川省 德阳市",31.133,104.404],["四川省 德阳市 中江县",31.039,104.686],["四川省 德阳市 什邡市",31.133,104.174],["四川省 德阳市 广汉市",30.982,104.288],["四川省 德阳市 旌阳区",31.149,104.423],["四川省 德阳市 绵竹市",31.344,104.228],["四川省 德阳市 罗江区",31.324,104.517],["四川省 成都市",30.656,104.082],["四川省 成都市 双流区",30.58,103.93],["四川省 成都市 大邑县",30.593,103.528],["四川省 成都市 崇州市",30.637,103.679],["四川省 成都市 彭州市",30.996,103.966],["四川省 成都市 成华区",30.666,104.109],["四川省 成都市 新津县",30.416,103.817],["四川省 成都市 新都区",30.829,104.165],["四川省 成都市 武侯区",30.649,104.049],["四川省 成都市 温江区",30.688,103.864],["四川省 成都市 简阳市",30.417,104.553],["四川省 成都市 蒲江县",30.203,103.513],["四川省 成都市 邛崃市",30.416,103.47],["四川省 成都市 郫都区",30.8,103.905],["四川省 成都市 都江堰市",30.994,103.654],["四川省 成都市 金堂县",30.868,104.418],["四川省 成都市 金牛区",30.697,104.057],["四川省 成都市 锦江区",30.662,104.09],["四川省 成都市 青白江区",30.884,104.258],["四川省 成都市 青羊区",30.68,104.067],["四川省 成都市 龙泉驿区",30.563,104.281],["四川省 攀枝花市",26.588,101.726],["四川省 攀枝花市 东区",26.588,101.726],["四川省 攀枝花市 仁和区",26.504,101.744],["四川省 攀枝花市 盐边县",26.689,101.86],["四川省 攀枝花市 米易县",26.897,102.116],["四川省 攀枝花市 西区",26.588,101.726],["四川省 泸州市",28.878,105.449],["四川省 泸州市 叙永县",28.162,105.451],["四川省 泸州市 古蔺县",28.045,105.819],["四川省 泸州市 合江县",28.818,105.837],["四川省 泸州市 江阳区",28.884,105.442],["四川省 泸州市 泸县",29.158,105.388],["四川省 泸州市 纳溪区",28.779,105.378],["四川省 泸州市 龙马潭区",28.919,105.445],["四川省 甘孜藏族自治州",30.055,101.969],["四川省 甘孜藏族自治州 丹巴县",30.885,101.896],["四川省 甘孜藏族自治州 九龙县",29.006,101.513],["四川省 甘孜藏族自治州 乡城县",28.937,99.805],["四川省 甘孜藏族自治州 巴塘县",30.012,99.117],["四川省 甘孜藏族自治州 康定市",30.004,101.964],["四川省 甘孜藏族自治州 得荣县",28.719,99.293],["四川省 甘孜藏族自治州 德格县",31.812,98.587],["四川省 甘孜藏族自治州 新龙县",30.945,100.318],["四川省 甘孜藏族自治州 泸定县",29.92,102.241],["四川省 甘孜藏族自治州 炉霍县",31.398,100.682],["四川省 甘孜藏族自治州 理塘县",30.0,100.276],["四川省 甘孜藏族自治州 甘孜县",31.629,99.999],["四川省 甘孜藏族自治州 白玉县",31.215,98.831],["四川省 甘孜藏族自治州 石渠县",32.984,98.109],["四川省 甘孜藏族自治州 稻城县",29.043,100.304],["四川省 甘孜藏族自治州 色达县",32.274,100.339],["四川省 甘孜藏族自治州 道孚县",30.985,101.132],["四川省 甘孜藏族自治州 雅江县",30.038,101.021],["四川省 眉山市",30.083,103.857],["四川省 眉山市 东坡区",30.048,103.839],["四川省 眉山市 丹棱县",30.02,103.52],["四川省 眉山市 仁寿县",30.002,104.14],["四川省 眉山市 彭山区",30.199,103.88],["四川省 眉山市 洪雅县",29.911,103.38],["四川省 眉山市 青神县",29.837,103.854],["四川省 绵阳市",31.474,104.686],["四川省 绵阳市 三台县",31.102,105.101],["四川省 绵阳市 北川羌族自治县",31.963,104.362],["四川省 绵阳市 安州区",31.541,104.574],["四川省 绵阳市 平武县",32.415,104.535],["四川省 绵阳市 梓潼县",31.648,105.178],["四川省 绵阳市 江油市",31.784,104.752],["四川省 绵阳市 涪城区",31.461,104.763],["四川省 绵阳市 游仙区",31.48,104.772],["四川省 绵阳市 盐亭县",31.214,105.396],["四川省 自贡市",29.346,104.784],["四川省 自贡市 大安区",29.37,104.78],["四川省 自贡市 富顺县",29.187,104.981],["四川省 自贡市 沿滩区",29.279,104.88],["四川省 自贡市 自流井区",29.343,104.783],["四川省 自贡市 荣县",29.451,104.424],["四川省 自贡市 贡井区",29.351,104.722],["四川省 资阳市",30.135,104.634],["四川省 资阳市 乐至县",30.282,105.027],["四川省 资阳市 安岳县",30.103,105.342],["四川省 资阳市 雁江区",30.124,104.658],["四川省 达州市",31.214,107.475],["四川省 达州市 万源市",32.087,108.042],["四川省 达州市 大竹县",30.742,107.212],["四川省 达州市 宣汉县",31.36,107.734],["四川省 达州市 开江县",31.089,107.875],["四川省 达州市 渠县",30.842,106.98],["四川省 达州市 达川区",31.202,107.518],["四川省 达州市 达州经济开发区",31.142,107.501],["四川省 达州市 通川区",31.221,107.511],["四川省 遂宁市",30.539,105.599],["四川省 遂宁市 大英县",30.601,105.243],["四川省 遂宁市 安居区",30.361,105.462],["四川省 遂宁市 射洪市",30.877,105.395],["四川省 遂宁市 船山区",30.531,105.575],["四川省 遂宁市 蓬溪县",30.764,105.713],["四川省 阿坝藏族羌族自治州",32.908,101.714],["四川省 阿坝藏族羌族自治州 九寨沟县",33.258,104.25],["四川省 阿坝藏族羌族自治州 壤塘县",32.271,100.986],["四川省 阿坝藏族羌族自治州 小金县",31.002,102.369],["四川省 阿坝藏族羌族自治州 松潘县",32.662,103.611],["四川省 阿坝藏族羌族自治州 汶川县",31.483,103.597],["四川省 阿坝藏族羌族自治州 理县",31.443,103.174],["四川省 阿坝藏族羌族自治州 红原县",32.797,102.551],["四川省 阿坝藏族羌族自治州 若尔盖县",33.584,102.974],["四川省 阿坝藏族羌族自治州 茂县",31.687,103.86],["四川省 阿坝藏族羌族自治州 金川县",31.482,102.071],["四川省 阿坝藏族羌族自治州 阿坝县",32.908,101.714],["四川省 阿坝藏族羌族自治州 马尔康市",31.912,102.214],["四川省 阿坝藏族羌族自治州 黑水县",32.068,102.997],["四川省 雅安市",30.017,103.05],["四川省 雅安市 名山区",30.076,103.115],["四川省 雅安市 天全县",30.072,102.765],["四川省 雅安市 宝兴县",30.374,102.821],["四川省 雅安市 汉源县",29.35,102.659],["四川省 雅安市 石棉县",29.234,102.366],["四川省 雅安市 芦山县",30.15,102.935],["四川省 雅安市 荥经县",29.799,102.853],["四川省 雅安市 雨城区",30.011,103.04],["天津市",39.094,117.21],["天津市 东丽区",39.092,117.321],["天津市 北辰区",39.23,117.141],["天津市 南开区",39.144,117.157],["天津市 和平区",39.123,117.221],["天津市 宁河区",39.337,117.832],["天津市 宝坻区",39.723,117.317],["天津市 武清区",39.39,117.051],["天津市 河东区",39.134,117.258],["天津市 河北区",39.153,117.204],["天津市 河西区",39.116,117.229],["天津市 津南区",38.944,117.363],["天津市 滨海新区",39.009,117.717],["天津市 红桥区",39.173,117.158],["天津市 蓟州区",40.048,117.413],["天津市 西青区",39.149,117.014],["天津市 静海区",38.953,116.98],["宁夏回族自治区 中卫市",37.506,105.204],["宁夏回族自治区 中卫市 中宁县",37.497,105.692],["宁夏回族自治区 中卫市 沙坡头区",37.506,105.204],["宁夏回族自治区 中卫市 海原县",36.571,105.651],["宁夏回族自治区 吴忠市",38.004,106.205],["宁夏回族自治区 吴忠市 利通区",37.991,106.219],["宁夏回族自治区 吴忠市 同心县",36.986,105.921],["宁夏回族自治区 吴忠市 盐池县",37.789,107.413],["宁夏回族自治区 吴忠市 红寺堡区",37.432,106.068],["宁夏回族自治区 吴忠市 青铜峡市",38.027,106.085],["宁夏回族自治区 固原市",36.022,106.249],["宁夏回族自治区 固原市 原州区",36.009,106.295],["宁夏回族自治区 固原市 彭阳县",35.855,106.645],["宁夏回族自治区 固原市 泾源县",35.504,106.337],["宁夏回族自治区 固原市 西吉县",35.97,105.735],["宁夏回族自治区 固原市 隆德县",35.632,106.118],["宁夏回族自治区 石嘴山市",38.99,106.391],["宁夏回族自治区 石嘴山市 大武口区",39.025,106.375],["宁夏回族自治区 石嘴山市 平罗县",38.92,106.537],["宁夏回族自治区 石嘴山市 惠农区",39.245,106.788],["宁夏回族自治区 银川市",38.492,106.238],["宁夏回族自治区 银川市 兴庆区",38.48,106.295],["宁夏回族自治区 银川市 永宁县",38.283,106.26],["宁夏回族自治区 银川市 灵武市",38.109,106.346],["宁夏回族自治区 银川市 西夏区",38.497,106.157],["宁夏回族自治区 银川市 贺兰县",38.56,106.357],["宁夏回族自治区 银川市 金凤区",38.479,106.25],["安徽省 亳州市",33.851,115.784],["安徽省 亳州市 利辛县",33.156,116.191],["安徽省 亳州市 涡阳县",33.499,116.222],["安徽省 亳州市 蒙城县",33.272,116.572],["安徽省 亳州市 谯城区",33.883,115.785],["安徽省 六安市",31.741,116.526],["安徽省 六安市 叶集区",31.835,115.947],["安徽省 六安市 舒城县",31.468,116.956],["安徽省 六安市 裕安区",31.744,116.487],["安徽省 六安市 金安区",31.756,116.545],["安徽省 六安市 金寨县",31.733,115.94],["安徽省 六安市 霍山县",31.399,116.34],["安徽省 六安市 霍邱县",32.359,116.284],["安徽省 合肥市",31.827,117.233],["安徽省 合肥市 包河区",31.799,117.317],["安徽省 合肥市 合肥新站高新技术产业开发区",31.841,117.183],["安徽省 合肥市 合肥经济技术开发区",31.784,117.216],["安徽省 合肥市 合肥高新技术产业开发区",31.841,117.183],["安徽省 合肥市 巢湖市",31.629,117.896],["安徽省 合肥市 庐江县",31.261,117.294],["安徽省 合肥市 庐阳区",31.885,117.271],["安徽省 合肥市 瑶海区",31.864,117.316],["安徽省 合肥市 肥东县",31.894,117.475],["安徽省 合肥市 肥西县",31.713,117.165],["安徽省 合肥市 蜀山区",31.857,117.266],["安徽省 合肥市 长丰县",32.484,117.174],["安徽省 安庆市",30.531,117.064],["安徽省 安庆市 大观区",30.518,117.041],["安徽省 安庆市 太湖县",30.46,116.315],["安徽省 安庆市 安徽安庆经济开发区",30.463,116.345],["安徽省 安庆市 宜秀区",30.62,116.993],["安徽省 安庆市 宿松县",30.16,116.136],["安徽省 安庆市 岳西县",30.855,116.367],["安徽省 安庆市 怀宁县",30.739,116.837],["安徽省 安庆市 望江县",30.13,116.701],["安徽省 安庆市 桐城市",31.042,116.98],["安徽省 安庆市 潜山市",30.637,116.588],["安徽省 安庆市 迎江区",30.518,117.098],["安徽省 宣城市",30.947,118.766],["安徽省 宣城市 宁国市",30.639,118.99],["安徽省 宣城市 宣城市经济开发区",30.947,118.766],["安徽省 宣城市 宣州区",30.952,118.763],["安徽省 宣城市 广德市",30.884,119.427],["安徽省 宣城市 旌德县",30.292,118.546],["安徽省 宣城市 泾县",30.695,118.426],["安徽省 宣城市 绩溪县",30.073,118.585],["安徽省 宣城市 郎溪县",31.133,119.186],["安徽省 宿州市",33.652,116.971],["安徽省 宿州市 埇桥区",33.646,116.983],["安徽省 宿州市 宿州经济技术开发区",33.652,116.971],["安徽省 宿州市 宿州马鞍山现代产业园区",33.687,117.282],["安徽省 宿州市 泗县",33.489,117.917],["安徽省 宿州市 灵璧县",33.548,117.565],["安徽省 宿州市 砀山县",34.448,116.373],["安徽省 宿州市 萧县",34.194,116.954],["安徽省 池州市",30.671,117.498],["安徽省 池州市 东至县",30.117,117.034],["安徽省 池州市 石台县",30.217,117.492],["安徽省 池州市 贵池区",30.694,117.574],["安徽省 池州市 青阳县",30.646,117.853],["安徽省 淮北市",33.962,116.805],["安徽省 淮北市 杜集区",33.997,116.835],["安徽省 淮北市 濉溪县",33.922,116.772],["安徽省 淮北市 烈山区",33.902,116.82],["安徽省 淮北市 相山区",33.966,116.801],["安徽省 淮南市",32.632,117.006],["安徽省 淮南市 八公山区",32.637,116.841],["安徽省 淮南市 凤台县",32.715,116.718],["安徽省 淮南市 大通区",32.637,117.06],["安徽省 淮南市 寿县",32.562,116.806],["安徽省 淮南市 潘集区",32.778,116.842],["安徽省 淮南市 田家庵区",32.653,117.023],["安徽省 淮南市 谢家集区",32.606,116.865],["安徽省 滁州市",32.261,118.339],["安徽省 滁州市 全椒县",32.092,118.281],["安徽省 滁州市 凤阳县",32.881,117.539],["安徽省 滁州市 南谯区",32.206,118.423],["安徽省 滁州市 天长市",32.673,119.011],["安徽省 滁州市 定远县",32.537,117.704],["安徽省 滁州市 明光市",32.783,117.996],["安徽省 滁州市 来安县",32.458,118.442],["安徽省 滁州市 滁州经济技术开发区",32.261,118.339],["安徽省 滁州市 琅琊区",32.301,118.312],["安徽省 滁州市 苏滁现代产业园",32.314,118.423],["安徽省 芜湖市",31.359,118.439],["安徽省 芜湖市 三山区",31.225,118.275],["安徽省 芜湖市 南陵县",30.92,118.34],["安徽省 芜湖市 安徽芜湖长江大桥经济开发区",31.392,118.379],["安徽省 芜湖市 弋江区",31.318,118.38],["安徽省 芜湖市 无为县",31.309,117.909],["安徽省 芜湖市 繁昌县",31.108,118.205],["安徽省 芜湖市 芜湖县",31.141,118.582],["安徽省 芜湖市 芜湖经济技术开发区",31.417,118.454],["安徽省 芜湖市 镜湖区",31.346,118.393],["安徽省 芜湖市 鸠江区",31.376,118.398],["安徽省 蚌埠市",32.922,117.396],["安徽省 蚌埠市 五河县",33.133,117.888],["安徽省 蚌埠市 固镇县",33.323,117.324],["安徽省 蚌埠市 怀远县",32.976,117.212],["安徽省 蚌埠市 淮上区",32.971,117.366],["安徽省 蚌埠市 禹会区",32.935,117.348],["安徽省 蚌埠市 蚌埠市经济开发区",32.986,117.26],["安徽省 蚌埠市 蚌埠市高新技术开发区",32.839,117.254],["安徽省 蚌埠市 蚌山区",32.923,117.379],["安徽省 蚌埠市 龙子湖区",32.949,117.4],["安徽省 铜陵市",30.951,117.818],["安徽省 铜陵市 义安区",30.959,117.799],["安徽省 铜陵市 枞阳县",30.706,117.226],["安徽省 铜陵市 郊区",30.898,117.808],["安徽省 铜陵市 铜官区",30.94,117.821],["安徽省 阜阳市",32.896,115.82],["安徽省 阜阳市 临泉县",33.046,115.268],["安徽省 阜阳市 太和县",33.166,115.629],["安徽省 阜阳市 界首市",33.263,115.381],["安徽省 阜阳市 阜南县",32.664,115.603],["安徽省 阜阳市 阜阳合肥现代产业园区",32.816,115.915],["安徽省 阜阳市 阜阳经济技术开发区",32.87,115.863],["安徽省 阜阳市 颍上县",32.659,116.263],["安徽省 阜阳市 颍东区",32.917,115.864],["安徽省 阜阳市 颍州区",32.89,115.813],["安徽省 阜阳市 颍泉区",32.931,115.815],["安徽省 马鞍山市",31.676,118.514],["安徽省 马鞍山市 博望区",31.558,118.825],["安徽省 马鞍山市 含山县",31.741,118.107],["安徽省 马鞍山市 和县",31.748,118.36],["安徽省 马鞍山市 当涂县",31.577,118.505],["安徽省 马鞍山市 花山区",31.725,118.5],["安徽省 马鞍山市 雨山区",31.688,118.506],["安徽省 黄山市",29.722,118.345],["安徽省 黄山市 休宁县",29.795,118.205],["安徽省 黄山市 屯溪区",29.702,118.321],["安徽省 黄山市 徽州区",29.834,118.343],["安徽省 黄山市 歙县",29.866,118.421],["安徽省 黄山市 祁门县",29.86,117.723],["安徽省 黄山市 黄山区",30.279,118.148],["安徽省 黄山市 黟县",29.931,117.944],["山东省 东营市",37.44,118.681],["山东省 东营市 东营区",37.455,118.588],["山东省 东营市 东营港经济开发区",37.455,118.588],["山东省 东营市 东营经济技术开发区",37.44,118.702],["山东省 东营市 利津县",37.496,118.262],["山东省 东营市 垦利区",37.579,118.581],["山东省 东营市 广饶县",37.06,118.413],["山东省 东营市 河口区",37.891,118.533],["山东省 临沂市",35.111,118.364],["山东省 临沂市 临沂临港经济开发区",35.111,118.364],["山东省 临沂市 临沂经济技术开发区",35.029,118.416],["山东省 临沂市 临沂高新技术产业开发区",34.991,118.271],["山东省 临沂市 临沭县",34.926,118.657],["山东省 临沂市 兰山区",35.057,118.354],["山东省 临沂市 兰陵县",34.864,118.077],["山东省 临沂市 平邑县",35.512,117.647],["山东省 临沂市 沂南县",35.556,118.471],["山东省 临沂市 沂水县",35.796,118.635],["山东省 临沂市 河东区",35.096,118.41],["山东省 临沂市 罗庄区",35.003,118.292],["山东省 临沂市 莒南县",35.181,118.842],["山东省 临沂市 蒙阴县",35.716,117.951],["山东省 临沂市 费县",35.272,117.984],["山东省 临沂市 郯城县",34.619,118.374],["山东省 威海市",37.516,122.128],["山东省 威海市 乳山市",36.925,121.546],["山东省 威海市 威海临港经济技术开发区",37.516,122.128],["山东省 威海市 威海火炬高技术产业开发区",37.528,122.041],["山东省 威海市 威海经济技术开发区",37.411,122.178],["山东省 威海市 文登区",37.2,122.064],["山东省 威海市 环翠区",37.508,122.13],["山东省 威海市 荣成市",37.171,122.493],["山东省 德州市",37.441,116.366],["山东省 德州市 临邑县",37.196,116.873],["山东省 德州市 乐陵市",37.736,117.238],["山东省 德州市 夏津县",36.954,116.009],["山东省 德州市 宁津县",37.658,116.807],["山东省 德州市 平原县",37.171,116.441],["山东省 德州市 庆云县",37.782,117.391],["山东省 德州市 德城区",37.457,116.305],["山东省 德州市 德州经济技术开发区",37.459,116.383],["山东省 德州市 德州运河经济开发区",38.317,116.839],["山东省 德州市 武城县",37.219,116.076],["山东省 德州市 禹城市",36.94,116.644],["山东省 德州市 陵城区",37.347,116.589],["山东省 德州市 齐河县",36.79,116.769],["山东省 日照市",35.423,119.533],["山东省 日照市 东港区",35.431,119.469],["山东省 日照市 五莲县",35.756,119.216],["山东省 日照市 岚山区",35.127,119.326],["山东省 日照市 日照经济技术开发区",35.423,119.533],["山东省 日照市 莒县",35.586,118.844],["山东省 枣庄市",34.816,117.331],["山东省 枣庄市 台儿庄区",34.569,117.74],["山东省 枣庄市 山亭区",35.106,117.467],["山东省 枣庄市 峄城区",34.779,117.596],["山东省 枣庄市 市中区",34.87,117.563],["山东省 枣庄市 滕州市",35.12,117.173],["山东省 枣庄市 薛城区",34.801,117.269],["山东省 泰安市",36.206,117.094],["山东省 泰安市 东平县",35.942,116.478],["山东省 泰安市 宁阳县",35.765,116.813],["山东省 泰安市 岱岳区",36.193,117.049],["山东省 泰安市 新泰市",35.915,117.775],["山东省 泰安市 泰山区",36.199,117.141],["山东省 泰安市 肥城市",36.189,116.775],["山东省 济南市",36.657,117.126],["山东省 济南市 历下区",36.672,117.083],["山东省 济南市 历城区",36.686,117.072],["山东省 济南市 商河县",37.315,117.164],["山东省 济南市 天桥区",36.684,116.993],["山东省 济南市 市中区",36.658,117.004],["山东省 济南市 平阴县",36.295,116.463],["山东省 济南市 槐荫区",36.658,116.907],["山东省 济南市 济南高新技术产业开发区",36.686,117.318],["山东省 济南市 济阳区",36.984,117.181],["山东省 济南市 章丘区",36.686,117.533],["山东省 济南市 莱芜区",36.209,117.667],["山东省 济南市 钢城区",36.065,117.817],["山东省 济南市 长清区",36.56,116.758],["山东省 济宁市",35.42,116.594],["山东省 济宁市 任城区",35.494,116.554],["山东省 济宁市 兖州区",35.558,116.79],["山东省 济宁市 嘉祥县",35.413,116.349],["山东省 济宁市 微山县",34.813,117.135],["山东省 济宁市 曲阜市",35.587,116.993],["山东省 济宁市 梁山县",35.808,116.103],["山东省 济宁市 汶上县",35.717,116.505],["山东省 济宁市 泗水县",35.671,117.257],["山东省 济宁市 济宁高新技术产业开发区",35.431,116.627],["山东省 济宁市 邹城市",35.408,117.014],["山东省 济宁市 金乡县",35.073,116.319],["山东省 济宁市 鱼台县",35.018,116.657],["山东省 淄博市",36.819,118.061],["山东省 淄博市 临淄区",36.832,118.315],["山东省 淄博市 博山区",36.501,117.868],["山东省 淄博市 周村区",36.809,117.876],["山东省 淄博市 张店区",36.812,118.025],["山东省 淄博市 桓台县",36.966,118.104],["山东省 淄博市 沂源县",36.191,118.177],["山东省 淄博市 淄川区",36.65,117.973],["山东省 淄博市 高青县",37.177,117.833],["山东省 滨州市",37.388,117.977],["山东省 滨州市 博兴县",37.16,118.117],["山东省 滨州市 惠民县",37.496,117.517],["山东省 滨州市 无棣县",37.778,117.632],["山东省 滨州市 沾化区",37.705,118.105],["山东省 滨州市 滨城区",37.437,118.027],["山东省 滨州市 邹平市",36.87,117.749],["山东省 滨州市 阳信县",37.647,117.584],["山东省 潍坊市",36.713,119.168],["山东省 潍坊市 临朐县",36.519,118.549],["山东省 潍坊市 坊子区",36.661,119.172],["山东省 潍坊市 奎文区",36.713,119.139],["山东省 潍坊市 安丘市",36.484,119.226],["山东省 潍坊市 寒亭区",36.781,119.227],["山东省 潍坊市 寿光市",36.862,118.797],["山东省 潍坊市 昌乐县",36.713,118.836],["山东省 潍坊市 昌邑市",36.865,119.404],["山东省 潍坊市 潍坊滨海经济技术开发区",37.138,119.186],["山东省 潍坊市 潍城区",36.733,119.031],["山东省 潍坊市 诸城市",36.002,119.416],["山东省 潍坊市 青州市",36.69,118.487],["山东省 潍坊市 高密市",36.389,119.762],["山东省 烟台市",37.47,121.454],["山东省 烟台市 招远市",37.361,120.441],["山东省 烟台市 栖霞市",37.341,120.856],["山东省 烟台市 海阳市",36.693,121.18],["山东省 烟台市 烟台经济技术开发区",37.57,121.26],["山东省 烟台市 烟台高新技术产业开发区",37.427,121.534],["山东省 烟台市 牟平区",37.393,121.607],["山东省 烟台市 福山区",37.504,121.275],["山东省 烟台市 芝罘区",37.546,121.407],["山东省 烟台市 莱山区",37.518,121.451],["山东省 烟台市 莱州市",37.183,119.949],["山东省 烟台市 莱阳市",36.985,120.718],["山东省 烟台市 蓬莱市",37.816,120.766],["山东省 烟台市 长岛县",37.928,120.743],["山东省 烟台市 龙口市",37.653,120.485],["山东省 聊城市",36.463,115.992],["山东省 聊城市 东昌府区",36.44,115.995],["山东省 聊城市 东阿县",36.341,116.254],["山东省 聊城市 临清市",36.844,115.711],["山东省 聊城市 冠县",36.49,115.449],["山东省 聊城市 茌平区",36.587,116.261],["山东省 聊城市 莘县",36.24,115.677],["山东省 聊城市 阳谷县",36.121,115.798],["山东省 聊城市 高唐县",36.852,116.236],["山东省 菏泽市",35.239,115.488],["山东省 菏泽市 东明县",35.296,115.096],["山东省 菏泽市 单县",34.785,116.112],["山东省 菏泽市 定陶区",35.077,115.579],["山东省 菏泽市 巨野县",35.402,116.102],["山东省 菏泽市 成武县",34.959,115.897],["山东省 菏泽市 曹县",34.832,115.548],["山东省 菏泽市 牡丹区",35.257,115.423],["山东省 菏泽市 菏泽经济技术开发区",35.239,115.488],["山东省 菏泽市 菏泽高新技术开发区",35.289,115.429],["山东省 菏泽市 郓城县",35.606,115.95],["山东省 菏泽市 鄄城县",35.569,115.517],["山东省 青岛市",36.072,120.389],["山东省 青岛市 即墨区",36.395,120.454],["山东省 青岛市 城阳区",36.313,120.403],["山东省 青岛市 崂山区",36.113,120.475],["山东省 青岛市 市北区",36.093,120.381],["山东省 青岛市 市南区",36.081,120.419],["山东省 青岛市 平度市",36.783,119.994],["山东省 青岛市 李沧区",36.151,120.44],["山东省 青岛市 胶州市",36.27,120.04],["山东省 青岛市 莱西市",36.894,120.525],["山东省 青岛市 青岛高新技术产业开发区",36.52,120.537],["山东省 青岛市 黄岛区",35.966,120.205],["山西省 临汾市",36.094,111.526],["山西省 临汾市 乡宁县",35.976,110.853],["山西省 临汾市 侯马市",35.625,111.378],["山西省 临汾市 古县",36.272,111.927],["山西省 临汾市 吉县",36.104,110.689],["山西省 临汾市 大宁县",36.471,110.759],["山西省 临汾市 安泽县",36.154,112.257],["山西省 临汾市 尧都区",36.085,111.586],["山西省 临汾市 曲沃县",35.647,111.482],["山西省 临汾市 永和县",36.766,110.638],["山西省 临汾市 汾西县",36.659,111.57],["山西省 临汾市 洪洞县",36.259,111.682],["山西省 临汾市 浮山县",35.974,111.855],["山西省 临汾市 翼城县",35.744,111.725],["山西省 临汾市 蒲县",36.418,111.102],["山西省 临汾市 襄汾县",35.882,111.449],["山西省 临汾市 隰县",36.699,110.948],["山西省 临汾市 霍州市",36.575,111.762],["山西省 吕梁市",37.524,111.15],["山西省 吕梁市 中阳县",37.363,111.186],["山西省 吕梁市 临县",37.957,110.998],["山西省 吕梁市 交口县",36.988,111.188],["山西省 吕梁市 交城县",37.558,112.163],["山西省 吕梁市 兴县",38.469,111.134],["山西省 吕梁市 孝义市",37.151,111.786],["山西省 吕梁市 岚县",38.285,111.679],["山西省 吕梁市 文水县",37.444,112.036],["山西省 吕梁市 方山县",37.901,111.25],["山西省 吕梁市 柳林县",37.435,110.895],["山西省 吕梁市 汾阳市",37.271,111.795],["山西省 吕梁市 石楼县",37.004,110.842],["山西省 吕梁市 离石区",37.524,111.157],["山西省 大同市",40.082,113.306],["山西省 大同市 云冈区",39.997,113.162],["山西省 大同市 云州区",40.046,113.618],["山西省 大同市 天镇县",40.426,114.097],["山西省 大同市 山西大同经济开发区",40.076,113.402],["山西省 大同市 左云县",40.02,112.709],["山西省 大同市 平城区",40.082,113.304],["山西省 大同市 广灵县",39.766,114.289],["山西省 大同市 新荣区",40.262,113.146],["山西省 大同市 浑源县",39.699,113.706],["山西省 大同市 灵丘县",39.449,114.241],["山西省 大同市 阳高县",40.367,113.755],["山西省 太原市",37.877,112.556],["山西省 太原市 万柏林区",37.865,112.523],["山西省 太原市 古交市",37.913,112.182],["山西省 太原市 娄烦县",38.073,111.804],["山西省 太原市 小店区",37.742,112.572],["山西省 太原市 尖草坪区",37.946,112.494],["山西省 太原市 山西转型综合改革示范区",37.74,112.604],["山西省 太原市 晋源区",37.721,112.485],["山西省 太原市 杏花岭区",37.9,112.576],["山西省 太原市 清徐县",37.613,112.365],["山西省 太原市 迎泽区",37.87,112.569],["山西省 太原市 阳曲县",38.065,112.679],["山西省 忻州市",38.422,112.741],["山西省 忻州市 五台县",38.734,113.261],["山西省 忻州市 五台山风景名胜区",38.976,113.596],["山西省 忻州市 五寨县",38.917,111.853],["山西省 忻州市 代县",39.073,112.967],["山西省 忻州市 保德县",39.028,111.093],["山西省 忻州市 偏关县",39.442,111.514],["山西省 忻州市 原平市",38.736,112.717],["山西省 忻州市 宁武县",39.024,112.326],["山西省 忻州市 定襄县",38.48,112.964],["山西省 忻州市 岢岚县",38.71,111.579],["山西省 忻州市 忻府区",38.41,112.753],["山西省 忻州市 河曲县",39.391,111.144],["山西省 忻州市 神池县",39.097,112.217],["山西省 忻州市 繁峙县",39.195,113.271],["山西省 忻州市 静乐县",38.365,111.945],["山西省 晋中市",37.693,112.76],["山西省 晋中市 介休市",37.033,111.924],["山西省 晋中市 和顺县",37.335,113.577],["山西省 晋中市 太谷县",37.427,112.557],["山西省 晋中市 寿阳县",37.901,113.183],["山西省 晋中市 左权县",37.089,113.385],["山西省 晋中市 平遥县",37.196,112.182],["山西省 晋中市 昔阳县",37.618,113.714],["山西省 晋中市 榆次区",37.704,112.715],["山西省 晋中市 榆社县",37.076,112.982],["山西省 晋中市 灵石县",36.853,111.786],["山西省 晋中市 祁县",37.364,112.342],["山西省 晋城市",35.496,112.859],["山西省 晋城市 城区",35.507,112.86],["山西省 晋城市 沁水县",35.696,112.193],["山西省 晋城市 泽州县",35.6,112.794],["山西省 晋城市 阳城县",35.492,112.421],["山西省 晋城市 陵川县",35.782,113.287],["山西省 晋城市 高平市",35.804,112.93],["山西省 朔州市",39.337,112.439],["山西省 朔州市 右玉县",39.995,112.474],["山西省 朔州市 山西朔州经济开发区",39.337,112.439],["山西省 朔州市 山阴县",39.534,112.822],["山西省 朔州市 平鲁区",39.517,112.296],["山西省 朔州市 应县",39.56,113.197],["山西省 朔州市 怀仁市",39.834,113.107],["山西省 朔州市 朔城区",39.325,112.438],["山西省 运城市",35.033,111.013],["山西省 运城市 万荣县",35.421,110.845],["山西省 运城市 临猗县",35.15,110.78],["山西省 运城市 垣曲县",35.303,111.677],["山西省 运城市 夏县",35.147,111.226],["山西省 运城市 平陆县",34.843,111.223],["山西省 运城市 新绛县",35.623,111.231],["山西省 运城市 永济市",34.873,110.455],["山西省 运城市 河津市",35.602,110.719],["山西省 运城市 盐湖区",35.021,111.004],["山西省 运城市 稷山县",35.61,110.989],["山西省 运城市 绛县",35.497,111.575],["山西省 运城市 芮城县",34.699,110.701],["山西省 运城市 闻喜县",35.363,111.231],["山西省 长治市",36.201,113.123],["山西省 长治市 上党区",36.059,113.057],["山西省 长治市 壶关县",36.121,113.214],["山西省 长治市 屯留区",36.322,112.898],["山西省 长治市 山西长治高新技术产业园区",36.201,113.123],["山西省 长治市 平顺县",36.206,113.443],["山西省 长治市 武乡县",36.843,112.871],["山西省 长治市 沁县",36.762,112.705],["山西省 长治市 沁源县",36.506,112.344],["山西省 长治市 潞城区",36.34,113.236],["山西省 长治市 潞州区",36.209,113.13],["山西省 长治市 襄垣县",36.542,113.057],["山西省 长治市 长子县",36.128,112.885],["山西省 长治市 黎城县",36.509,113.393],["山西省 阳泉市",37.862,113.588],["山西省 阳泉市 城区",37.853,113.607],["山西省 阳泉市 平定县",37.793,113.664],["山西省 阳泉市 盂县",38.092,113.418],["山西省 阳泉市 矿区",37.874,113.562],["山西省 阳泉市 郊区",37.95,113.601],["广东省 东莞市",23.027,113.758],["广东省 中山市",22.522,113.399],["广东省 云浮市",22.921,112.052],["广东省 云浮市 云城区",22.934,112.051],["广东省 云浮市 云安区",23.077,112.01],["广东省 云浮市 新兴县",22.702,112.231],["广东省 云浮市 罗定市",22.774,111.576],["广东省 云浮市 郁南县",23.24,111.542],["广东省 佛山市",23.028,113.129],["广东省 佛山市 三水区",23.162,112.903],["广东省 佛山市 南海区",23.035,113.149],["广东省 佛山市 禅城区",23.015,113.13],["广东省 佛山市 顺德区",22.81,113.3],["广东省 佛山市 高明区",22.906,112.899],["广东省 广州市",23.135,113.271],["广东省 广州市 从化区",23.554,113.594],["广东省 广州市 南沙区",22.808,113.531],["广东省 广州市 增城区",23.267,113.818],["广东省 广州市 天河区",23.13,113.369],["广东省 广州市 海珠区",23.089,113.324],["广东省 广州市 番禺区",22.944,113.39],["广东省 广州市 白云区",23.164,113.279],["广东省 广州市 花都区",23.411,113.227],["广东省 广州市 荔湾区",23.132,113.251],["广东省 广州市 越秀区",23.135,113.273],["广东省 广州市 黄埔区",23.187,113.487],["广东省 惠州市",23.116,114.424],["广东省 惠州市 博罗县",23.179,114.297],["广东省 惠州市 惠东县",22.991,114.726],["广东省 惠州市 惠城区",23.09,114.389],["广东省 惠州市 惠阳区",22.795,114.463],["广东省 惠州市 龙门县",23.734,114.261],["广东省 揭阳市",23.556,116.379],["广东省 揭阳市 惠来县",23.04,116.301],["广东省 揭阳市 揭东区",23.572,116.418],["广东省 揭阳市 揭西县",23.437,115.849],["广东省 揭阳市 普宁市",23.304,116.172],["广东省 揭阳市 榕城区",23.531,116.374],["广东省 梅州市",24.294,116.13],["广东省 梅州市 丰顺县",23.746,116.188],["广东省 梅州市 五华县",23.938,115.782],["广东省 梅州市 兴宁市",24.142,115.738],["广东省 梅州市 大埔县",24.353,116.702],["广东省 梅州市 平远县",24.572,115.897],["广东省 梅州市 梅县区",24.271,116.089],["广东省 梅州市 梅江区",24.316,116.124],["广东省 梅州市 蕉岭县",24.665,116.177],["广东省 汕头市",23.359,116.689],["广东省 汕头市 南澳县",23.428,117.03],["广东省 汕头市 潮南区",23.256,116.439],["广东省 汕头市 潮阳区",23.271,116.609],["广东省 汕头市 澄海区",23.472,116.762],["广东省 汕头市 濠江区",23.292,116.734],["广东省 汕头市 金平区",23.372,116.71],["广东省 汕头市 龙湖区",23.378,116.724],["广东省 汕尾市",22.791,115.382],["广东省 汕尾市 城区",22.785,115.372],["广东省 汕尾市 海丰县",22.973,115.329],["广东省 汕尾市 陆丰市",22.924,115.658],["广东省 汕尾市 陆河县",23.308,115.666],["广东省 江门市",22.585,113.089],["广东省 江门市 台山市",22.258,112.8],["广东省 江门市 开平市",22.382,112.704],["广东省 江门市 恩平市",22.189,112.311],["广东省 江门市 新会区",22.465,113.038],["广东省 江门市 江海区",22.566,113.118],["广东省 江门市 蓬江区",22.601,113.085],["广东省 江门市 鹤山市",22.771,112.971],["广东省 河源市",23.75,114.707],["广东省 河源市 东源县",23.794,114.754],["广东省 河源市 和平县",24.448,114.945],["广东省 河源市 源城区",23.74,114.708],["广东省 河源市 紫金县",23.641,115.19],["广东省 河源市 连平县",24.376,114.495],["广东省 河源市 龙川县",24.106,115.267],["广东省 深圳市",22.548,114.065],["广东省 深圳市 光明区",22.754,113.943],["广东省 深圳市 南山区",22.539,113.937],["广东省 深圳市 坪山区",22.716,114.35],["广东省 深圳市 宝安区",22.56,113.89],["广东省 深圳市 盐田区",22.563,114.243],["广东省 深圳市 福田区",22.528,114.062],["广东省 深圳市 罗湖区",22.554,114.137],["广东省 深圳市 龙华区",22.758,114.049],["广东省 深圳市 龙岗区",22.726,114.254],["广东省 清远市",23.688,113.062],["广东省 清远市 佛冈县",23.885,113.538],["广东省 清远市 清城区",23.704,113.069],["广东省 清远市 清新区",23.754,112.992],["广东省 清远市 英德市",24.192,113.421],["广东省 清远市 连南瑶族自治县",24.732,112.294],["广东省 清远市 连山壮族瑶族自治县",24.577,112.1],["广东省 清远市 连州市",24.786,112.384],["广东省 清远市 阳山县",24.471,112.648],["广东省 湛江市",21.277,110.366],["广东省 湛江市 吴川市",21.447,110.786],["广东省 湛江市 坡头区",21.25,110.463],["广东省 湛江市 廉江市",21.616,110.292],["广东省 湛江市 徐闻县",20.332,110.182],["广东省 湛江市 赤坎区",21.272,110.373],["广东省 湛江市 遂溪县",21.383,110.257],["广东省 湛江市 雷州市",20.92,110.103],["广东省 湛江市 霞山区",21.198,110.404],["广东省 湛江市 麻章区",21.269,110.341],["广东省 潮州市",23.663,116.629],["广东省 潮州市 湘桥区",23.681,116.634],["广东省 潮州市 潮安区",23.468,116.685],["广东省 潮州市 饶平县",23.67,117.01],["广东省 珠海市",22.277,113.583],["广东省 珠海市 斗门区",22.216,113.303],["广东省 珠海市 金湾区",22.153,113.37],["广东省 珠海市 香洲区",22.273,113.55],["广东省 肇庆市",23.053,112.471],["广东省 肇庆市 四会市",23.332,112.741],["广东省 肇庆市 封开县",23.43,111.519],["广东省 肇庆市 广宁县",23.641,112.447],["广东省 肇庆市 德庆县",23.151,111.792],["广东省 肇庆市 怀集县",23.918,112.191],["广东省 肇庆市 端州区",23.058,112.492],["广东省 肇庆市 高要区",23.032,112.464],["广东省 肇庆市 鼎湖区",23.164,112.574],["广东省 茂名市",21.669,110.932],["广东省 茂名市 信宜市",22.36,110.954],["广东省 茂名市 化州市",21.67,110.646],["广东省 茂名市 电白区",21.52,111.02],["广东省 茂名市 茂南区",21.647,110.926],["广东省 茂名市 高州市",21.924,110.859],["广东省 阳江市",21.864,111.988],["广东省 阳江市 江城区",21.868,111.961],["广东省 阳江市 阳东区",21.874,112.019],["广东省 阳江市 阳春市",22.176,111.798],["广东省 阳江市 阳西县",21.759,111.624],["广东省 韶关市",24.816,113.604],["广东省 韶关市 乐昌市",25.136,113.355],["广东省 韶关市 乳源瑶族自治县",24.782,113.282],["广东省 韶关市 仁化县",25.092,113.755],["广东省 韶关市 南雄市",25.124,114.319],["广东省 韶关市 始兴县",24.959,114.069],["广东省 韶关市 新丰县",24.066,114.214],["广东省 韶关市 曲江区",24.688,113.612],["广东省 韶关市 武江区",24.798,113.595],["广东省 韶关市 浈江区",24.81,113.617],["广东省 韶关市 翁源县",24.357,114.136],["广西壮族自治区 北海市",21.487,109.127],["广西壮族自治区 北海市 合浦县",21.667,109.213],["广西壮族自治区 北海市 海城区",21.481,109.125],["广西壮族自治区 北海市 铁山港区",21.535,109.428],["广西壮族自治区 北海市 银海区",21.455,109.147],["广西壮族自治区 南宁市",22.823,108.373],["广西壮族自治区 南宁市 上林县",23.439,108.611],["广西壮族自治区 南宁市 兴宁区",22.86,108.375],["广西壮族自治区 南宁市 宾阳县",23.224,108.817],["广西壮族自治区 南宁市 横县",22.686,109.268],["广西壮族自治区 南宁市 武鸣区",23.165,108.282],["广西壮族自治区 南宁市 江南区",22.787,108.279],["广西壮族自治区 南宁市 良庆区",22.763,108.328],["广西壮族自治区 南宁市 西乡塘区",22.84,108.32],["广西壮族自治区 南宁市 邕宁区",22.765,108.493],["广西壮族自治区 南宁市 隆安县",23.172,107.703],["广西壮族自治区 南宁市 青秀区",22.792,108.501],["广西壮族自治区 南宁市 马山县",23.714,108.184],["广西壮族自治区 崇左市",22.383,107.372],["广西壮族自治区 崇左市 凭祥市",22.1,106.774],["广西壮族自治区 崇左市 大新县",22.836,107.208],["广西壮族自治区 崇左市 天等县",23.088,107.149],["广西壮族自治区 崇左市 宁明县",22.146,107.084],["广西壮族自治区 崇左市 扶绥县",22.641,107.91],["广西壮族自治区 崇左市 江州区",22.411,107.36],["广西壮族自治区 崇左市 龙州县",22.348,106.861],["广西壮族自治区 来宾市",23.757,109.227],["广西壮族自治区 来宾市 兴宾区",23.733,109.241],["广西壮族自治区 来宾市 合山市",23.812,108.893],["广西壮族自治区 来宾市 忻城县",24.072,108.673],["广西壮族自治区 来宾市 武宣县",23.6,109.669],["广西壮族自治区 来宾市 象州县",23.98,109.711],["广西壮族自治区 来宾市 金秀瑶族自治县",24.136,110.196],["广西壮族自治区 柳州市",24.332,109.434],["广西壮族自治区 柳州市 三江侗族自治县",25.789,109.615],["广西壮族自治区 柳州市 城中区",24.321,109.417],["广西壮族自治区 柳州市 柳北区",24.368,109.409],["广西壮族自治区 柳州市 柳南区",24.342,109.392],["广西壮族自治区 柳州市 柳城县",24.656,109.252],["广西壮族自治区 柳州市 柳江区",24.261,109.332],["广西壮族自治区 柳州市 融安县",25.231,109.405],["广西壮族自治区 柳州市 融水苗族自治县",25.072,109.263],["广西壮族自治区 柳州市 鱼峰区",24.319,109.449],["广西壮族自治区 柳州市 鹿寨县",24.479,109.758],["广西壮族自治区 桂林市",25.243,110.204],["广西壮族自治区 桂林市 七星区",25.259,110.325],["广西壮族自治区 桂林市 临桂区",25.244,110.219],["广西壮族自治区 桂林市 全州县",25.934,111.08],["广西壮族自治区 桂林市 兴安县",25.618,110.679],["广西壮族自治区 桂林市 叠彩区",25.32,110.308],["广西壮族自治区 桂林市 平乐县",24.64,110.649],["广西壮族自治区 桂林市 恭城瑶族自治县",24.837,110.835],["广西壮族自治区 桂林市 永福县",24.986,109.99],["广西壮族自治区 桂林市 灌阳县",25.495,111.168],["广西壮族自治区 桂林市 灵川县",25.416,110.333],["广西壮族自治区 桂林市 秀峰区",25.28,110.27],["广西壮族自治区 桂林市 荔浦市",24.494,110.401],["广西壮族自治区 桂林市 象山区",25.268,110.287],["广西壮族自治区 桂林市 资源县",26.049,110.658],["广西壮族自治区 桂林市 阳朔县",24.785,110.503],["广西壮族自治区 桂林市 雁山区",25.066,110.315],["广西壮族自治区 桂林市 龙胜各族自治县",25.804,110.017],["广西壮族自治区 梧州市",23.483,111.286],["广西壮族自治区 梧州市 万秀区",23.479,111.328],["广西壮族自治区 梧州市 岑溪市",22.925,111.001],["广西壮族自治区 梧州市 苍梧县",23.846,111.556],["广西壮族自治区 梧州市 蒙山县",24.2,110.531],["广西壮族自治区 梧州市 藤县",23.381,110.921],["广西壮族自治区 梧州市 长洲区",23.492,111.281],["广西壮族自治区 梧州市 龙圩区",23.421,111.253],["广西壮族自治区 河池市",24.699,108.091],["广西壮族自治区 河池市 东兰县",24.517,107.381],["广西壮族自治区 河池市 凤山县",24.553,107.048],["广西壮族自治区 河池市 南丹县",24.982,107.547],["广西壮族自治区 河池市 大化瑶族自治县",23.743,108.004],["广西壮族自治区 河池市 天峨县",25.006,107.178],["广西壮族自治区 河池市 宜州区",24.491,108.644],["广西壮族自治区 河池市 巴马瑶族自治县",24.147,107.266],["广西壮族自治区 河池市 环江毛南族自治县",24.804,108.338],["广西壮族自治区 河池市 罗城仫佬族自治县",24.783,108.912],["广西壮族自治区 河池市 都安瑶族自治县",23.937,108.111],["广西壮族自治区 河池市 金城江区",24.696,108.044],["广西壮族自治区 玉林市",22.66,110.188],["广西壮族自治区 玉林市 兴业县",22.742,109.882],["广西壮族自治区 玉林市 北流市",22.714,110.361],["广西壮族自治区 玉林市 博白县",22.279,109.983],["广西壮族自治区 玉林市 容县",22.864,110.565],["广西壮族自治区 玉林市 玉州区",22.634,110.157],["广西壮族自治区 玉林市 福绵区",22.564,110.089],["广西壮族自治区 玉林市 陆川县",22.327,110.27],["广西壮族自治区 百色市",23.908,106.625],["广西壮族自治区 百色市 乐业县",24.783,106.563],["广西壮族自治区 百色市 凌云县",24.354,106.568],["广西壮族自治区 百色市 右江区",23.907,106.626],["广西壮族自治区 百色市 平果县",23.335,107.597],["广西壮族自治区 百色市 德保县",23.329,106.622],["广西壮族自治区 百色市 田东县",23.603,107.132],["广西壮族自治区 百色市 田林县",24.301,106.234],["广西壮族自治区 百色市 田阳区",23.742,106.921],["广西壮族自治区 百色市 西林县",24.496,105.1],["广西壮族自治区 百色市 那坡县",23.394,105.839],["广西壮族自治区 百色市 隆林各族自治县",24.777,105.35],["广西壮族自治区 百色市 靖西市",23.14,106.424],["广西壮族自治区 贵港市",23.117,109.606],["广西壮族自治区 贵港市 平南县",23.546,110.398],["广西壮族自治区 贵港市 桂平市",23.4,110.086],["广西壮族自治区 贵港市 港北区",23.118,109.578],["广西壮族自治区 贵港市 港南区",23.081,109.607],["广西壮族自治区 贵港市 覃塘区",23.133,109.459],["广西壮族自治区 贺州市",24.409,111.574],["广西壮族自治区 贺州市 八步区",24.418,111.559],["广西壮族自治区 贺州市 富川瑶族自治县",24.82,111.285],["广西壮族自治区 贺州市 平桂区",24.462,111.478],["广西壮族自治区 贺州市 昭平县",24.175,110.818],["广西壮族自治区 贺州市 钟山县",24.532,111.31],["广西壮族自治区 钦州市",21.987,108.661],["广西壮族自治区 钦州市 浦北县",22.278,109.563],["广西壮族自治区 钦州市 灵山县",22.422,109.297],["广西壮族自治区 钦州市 钦北区",22.02,108.639],["广西壮族自治区 钦州市 钦南区",21.946,108.665],["广西壮族自治区 防城港市",21.693,108.36],["广西壮族自治区 防城港市 上思县",22.16,107.99],["广西壮族自治区 防城港市 东兴市",21.554,107.977],["广西壮族自治区 防城港市 港口区",21.65,108.386],["广西壮族自治区 防城港市 防城区",21.775,108.36],["新疆维吾尔自治区 乌鲁木齐市",43.831,87.624],["新疆维吾尔自治区 乌鲁木齐市 乌鲁木齐县",43.477,87.416],["新疆维吾尔自治区 乌鲁木齐市 天山区",43.8,87.638],["新疆维吾尔自治区 乌鲁木齐市 头屯河区",43.883,87.435],["新疆维吾尔自治区 乌鲁木齐市 新市区",43.861,87.576],["新疆维吾尔自治区 乌鲁木齐市 水磨沟区",43.838,87.649],["新疆维吾尔自治区 乌鲁木齐市 沙依巴克区",43.807,87.605],["新疆维吾尔自治区 乌鲁木齐市 米东区",43.979,87.662],["新疆维吾尔自治区 乌鲁木齐市 达坂城区",43.37,88.317],["新疆维吾尔自治区 伊犁哈萨克自治州",43.923,81.331],["新疆维吾尔自治区 伊犁哈萨克自治州 伊宁县",43.915,81.284],["新疆维吾尔自治区 伊犁哈萨克自治州 伊宁市",43.915,81.284],["新疆维吾尔自治区 伊犁哈萨克自治州 奎屯市",44.432,84.909],["新疆维吾尔自治区 伊犁哈萨克自治州 察布查尔锡伯自治县",43.847,81.158],["新疆维吾尔自治区 伊犁哈萨克自治州 尼勒克县",43.805,82.518],["新疆维吾尔自治区 伊犁哈萨克自治州 巩留县",43.488,82.238],["新疆维吾尔自治区 伊犁哈萨克自治州 新源县",43.436,83.267],["新疆维吾尔自治区 伊犁哈萨克自治州 昭苏县",43.163,81.137],["新疆维吾尔自治区 伊犁哈萨克自治州 特克斯县",43.224,81.843],["新疆维吾尔自治区 伊犁哈萨克自治州 霍城县",44.062,80.885],["新疆维吾尔自治区 伊犁哈萨克自治州 霍尔果斯市",44.235,80.427],["新疆维吾尔自治区 克孜勒苏柯尔克孜自治州",39.72,76.174],["新疆维吾尔自治区 克孜勒苏柯尔克孜自治州 乌恰县",39.725,75.265],["新疆维吾尔自治区 克孜勒苏柯尔克孜自治州 阿克陶县",39.154,75.954],["新疆维吾尔自治区 克孜勒苏柯尔克孜自治州 阿合奇县",40.943,78.453],["新疆维吾尔自治区 克孜勒苏柯尔克孜自治州 阿图什市",39.722,76.175],["新疆维吾尔自治区 克拉玛依市",45.586,84.896],["新疆维吾尔自治区 克拉玛依市 乌尔禾区",46.095,85.7],["新疆维吾尔自治区 克拉玛依市 克拉玛依区",45.597,84.866],["新疆维吾尔自治区 克拉玛依市 独山子区",44.334,84.894],["新疆维吾尔自治区 克拉玛依市 白碱滩区",45.694,85.14],["新疆维吾尔自治区 博尔塔拉蒙古自治州",44.912,82.073],["新疆维吾尔自治区 博尔塔拉蒙古自治州 博乐市",44.86,82.058],["新疆维吾尔自治区 博尔塔拉蒙古自治州 温泉县",44.975,81.031],["新疆维吾尔自治区 博尔塔拉蒙古自治州 精河县",44.607,82.901],["新疆维吾尔自治区 博尔塔拉蒙古自治州 阿拉山口市",45.011,83.008],["新疆维吾尔自治区 吐鲁番市",42.957,89.197],["新疆维吾尔自治区 吐鲁番市 托克逊县",42.799,88.66],["新疆维吾尔自治区 吐鲁番市 鄯善县",42.875,90.22],["新疆维吾尔自治区 吐鲁番市 高昌区",42.949,89.192],["新疆维吾尔自治区 和田地区",37.12,79.929],["新疆维吾尔自治区 和田地区 于田县",36.863,81.684],["新疆维吾尔自治区 和田地区 和田县",37.118,79.92],["新疆维吾尔自治区 和田地区 和田市",37.118,79.92],["新疆维吾尔自治区 和田地区 墨玉县",37.283,79.735],["新疆维吾尔自治区 和田地区 民丰县",37.07,82.703],["新疆维吾尔自治区 和田地区 洛浦县",37.08,80.195],["新疆维吾尔自治区 和田地区 皮山县",37.627,78.29],["新疆维吾尔自治区 和田地区 策勒县",37.004,80.813],["新疆维吾尔自治区 哈密市",42.826,93.521],["新疆维吾尔自治区 哈密市 伊吾县",43.261,94.704],["新疆维吾尔自治区 哈密市 伊州区",42.833,93.521],["新疆维吾尔自治区 哈密市 巴里坤哈萨克自治县",43.788,87.65],["新疆维吾尔自治区 喀什地区",39.476,75.996],["新疆维吾尔自治区 喀什地区 伽师县",39.494,76.73],["新疆维吾尔自治区 喀什地区 叶城县",37.889,77.42],["新疆维吾尔自治区 喀什地区 喀什市",39.474,76.0],["新疆维吾尔自治区 喀什地区 塔什库尔干塔吉克自治县",37.779,75.231],["新疆维吾尔自治区 喀什地区 岳普湖县",39.239,76.784],["新疆维吾尔自治区 喀什地区 巴楚县",39.791,78.556],["新疆维吾尔自治区 喀什地区 泽普县",38.191,77.267],["新疆维吾尔自治区 喀什地区 疏勒县",39.407,76.057],["新疆维吾尔自治区 喀什地区 疏附县",39.381,75.869],["新疆维吾尔自治区 喀什地区 英吉沙县",38.936,76.182],["新疆维吾尔自治区 喀什地区 莎车县",38.42,77.252],["新疆维吾尔自治区 喀什地区 麦盖提县",38.911,77.659],["新疆维吾尔自治区 塔城地区",46.751,82.987],["新疆维吾尔自治区 塔城地区 乌苏市",44.424,84.72],["新疆维吾尔自治区 塔城地区 和布克赛尔蒙古自治县",46.799,85.735],["新疆维吾尔自治区 塔城地区 塔城市",46.754,82.986],["新疆维吾尔自治区 塔城地区 托里县",45.943,83.613],["新疆维吾尔自治区 塔城地区 沙湾县",44.332,85.626],["新疆维吾尔自治区 塔城地区 裕民县",46.207,82.989],["新疆维吾尔自治区 塔城地区 额敏县",46.532,83.633],["新疆维吾尔自治区 巴音郭楞蒙古自治州",41.77,86.152],["新疆维吾尔自治区 巴音郭楞蒙古自治州 且末县",38.151,85.536],["新疆维吾尔自治区 巴音郭楞蒙古自治州 博湖县",41.986,86.638],["新疆维吾尔自治区 巴音郭楞蒙古自治州 和硕县",42.288,86.884],["新疆维吾尔自治区 巴音郭楞蒙古自治州 和静县",42.329,86.39],["新疆维吾尔自治区 巴音郭楞蒙古自治州 尉犁县",41.35,86.266],["新疆维吾尔自治区 巴音郭楞蒙古自治州 库尔勒市",41.732,86.181],["新疆维吾尔自治区 巴音郭楞蒙古自治州 库尔勒经济技术开发区",41.732,86.181],["新疆维吾尔自治区 巴音郭楞蒙古自治州 焉耆回族自治县",42.065,86.581],["新疆维吾尔自治区 巴音郭楞蒙古自治州 若羌县",39.029,88.175],["新疆维吾尔自治区 巴音郭楞蒙古自治州 轮台县",41.784,84.258],["新疆维吾尔自治区 昌吉回族自治州",44.017,87.315],["新疆维吾尔自治区 昌吉回族自治州 吉木萨尔县",44.006,89.187],["新疆维吾尔自治区 昌吉回族自治州 呼图壁县",44.198,86.905],["新疆维吾尔自治区 昌吉回族自治州 奇台县",44.027,89.601],["新疆维吾尔自治区 昌吉回族自治州 昌吉市",44.02,87.274],["新疆维吾尔自治区 昌吉回族自治州 木垒哈萨克自治县",43.84,90.293],["新疆维吾尔自治区 昌吉回族自治州 玛纳斯县",44.31,86.221],["新疆维吾尔自治区 昌吉回族自治州 阜康市",44.163,87.994],["新疆维吾尔自治区 铁门关市",29.557,106.581],["新疆维吾尔自治区 阿克苏地区",41.175,80.267],["新疆维吾尔自治区 阿克苏地区 乌什县",41.221,79.231],["新疆维吾尔自治区 阿克苏地区 库车县",41.723,82.968],["新疆维吾尔自治区 阿克苏地区 拜城县",41.801,81.859],["新疆维吾尔自治区 阿克苏地区 新和县",41.554,82.616],["新疆维吾尔自治区 阿克苏地区 柯坪县",40.514,79.053],["新疆维吾尔自治区 阿克苏地区 沙雅县",41.228,82.789],["新疆维吾尔自治区 阿克苏地区 温宿县",41.283,80.246],["新疆维吾尔自治区 阿克苏地区 阿克苏市",41.174,80.27],["新疆维吾尔自治区 阿克苏地区 阿瓦提县",40.649,80.382],["新疆维吾尔自治区 阿勒泰地区",47.851,88.148],["新疆维吾尔自治区 阿勒泰地区 吉木乃县",47.449,85.881],["新疆维吾尔自治区 阿勒泰地区 哈巴河县",48.066,86.425],["新疆维吾尔自治区 阿勒泰地区 富蕴县",47.0,89.532],["新疆维吾尔自治区 阿勒泰地区 布尔津县",47.708,86.881],["新疆维吾尔自治区 阿勒泰地区 福海县",47.118,87.493],["新疆维吾尔自治区 阿勒泰地区 阿勒泰市",47.833,88.139],["新疆维吾尔自治区 阿勒泰地区 青河县",46.68,90.389],["江苏省 南京市",32.065,118.802],["江苏省 南京市 六合区",32.329,118.827],["江苏省 南京市 建邺区",32.009,118.739],["江苏省 南京市 栖霞区",32.103,118.915],["江苏省 南京市 江宁区",31.959,118.847],["江苏省 南京市 浦口区",32.065,118.635],["江苏省 南京市 溧水区",31.657,119.034],["江苏省 南京市 玄武区",32.055,118.804],["江苏省 南京市 秦淮区",32.045,118.8],["江苏省 南京市 雨花台区",31.998,118.785],["江苏省 南京市 高淳区",31.334,118.898],["江苏省 南京市 鼓楼区",32.072,118.777],["江苏省 南通市",31.987,120.902],["江苏省 南通市 南通经济技术开发区",31.939,120.959],["江苏省 南通市 启东市",31.814,121.663],["江苏省 南通市 如东县",32.336,121.192],["江苏省 南通市 如皋市",32.378,120.579],["江苏省 南通市 崇川区",32.016,120.863],["江苏省 南通市 海安市",32.539,120.474],["江苏省 南通市 海门市",31.874,121.188],["江苏省 南通市 港闸区",32.037,120.824],["江苏省 南通市 通州区",32.07,121.081],["江苏省 宿迁市",33.968,118.282],["江苏省 宿迁市 宿城区",33.969,118.25],["江苏省 宿迁市 宿豫区",33.955,118.336],["江苏省 宿迁市 宿迁经济技术开发区",33.968,118.282],["江苏省 宿迁市 沭阳县",34.117,118.81],["江苏省 宿迁市 泗洪县",33.466,118.222],["江苏省 宿迁市 泗阳县",33.728,118.709],["江苏省 常州市",31.816,119.981],["江苏省 常州市 天宁区",31.786,119.98],["江苏省 常州市 新北区",31.836,119.978],["江苏省 常州市 武进区",31.706,119.949],["江苏省 常州市 溧阳市",31.422,119.492],["江苏省 常州市 金坛区",31.729,119.605],["江苏省 常州市 钟楼区",31.808,119.908],["江苏省 徐州市",34.213,117.291],["江苏省 徐州市 丰县",34.7,116.603],["江苏省 徐州市 云龙区",34.259,117.258],["江苏省 徐州市 徐州经济技术开发区",34.292,117.332],["江苏省 徐州市 新沂市",34.376,118.362],["江苏省 徐州市 沛县",34.765,116.943],["江苏省 徐州市 泉山区",34.25,117.201],["江苏省 徐州市 睢宁县",33.919,117.947],["江苏省 徐州市 贾汪区",34.442,117.469],["江苏省 徐州市 邳州市",34.345,118.019],["江苏省 徐州市 铜山区",34.186,117.176],["江苏省 徐州市 鼓楼区",34.294,117.193],["江苏省 扬州市",32.401,119.419],["江苏省 扬州市 仪征市",32.278,119.191],["江苏省 扬州市 宝应县",33.247,119.366],["江苏省 扬州市 广陵区",32.401,119.439],["江苏省 扬州市 扬州经济技术开发区",32.296,119.411],["江苏省 扬州市 江都区",32.44,119.577],["江苏省 扬州市 邗江区",32.383,119.404],["江苏省 扬州市 高邮市",32.787,119.466],["江苏省 无锡市",31.499,120.319],["江苏省 无锡市 宜兴市",31.343,119.832],["江苏省 无锡市 惠山区",31.687,120.305],["江苏省 无锡市 新吴区",31.555,120.37],["江苏省 无锡市 梁溪区",31.572,120.31],["江苏省 无锡市 江阴市",31.926,120.292],["江苏省 无锡市 滨湖区",31.535,120.292],["江苏省 无锡市 锡山区",31.595,120.363],["江苏省 泰州市",32.461,119.93],["江苏省 泰州市 兴化市",32.918,119.858],["江苏省 泰州市 姜堰区",32.515,120.133],["江苏省 泰州市 泰兴市",32.177,120.059],["江苏省 泰州市 泰州医药高新技术产业开发区",32.453,119.914],["江苏省 泰州市 海陵区",32.497,119.926],["江苏省 泰州市 靖江市",31.988,120.284],["江苏省 泰州市 高港区",32.325,119.888],["江苏省 淮安市",33.616,119.021],["江苏省 淮安市 洪泽区",33.3,118.88],["江苏省 淮安市 涟水县",33.787,119.266],["江苏省 淮安市 淮安区",33.509,119.147],["江苏省 淮安市 淮安经济技术开发区",33.509,119.147],["江苏省 淮安市 淮阴区",33.638,119.041],["江苏省 淮安市 清江浦区",33.559,119.032],["江苏省 淮安市 盱眙县",33.018,118.551],["江苏省 淮安市 金湖县",33.031,119.026],["江苏省 盐城市",33.355,120.168],["江苏省 盐城市 东台市",32.873,120.327],["江苏省 盐城市 亭湖区",33.396,120.205],["江苏省 盐城市 响水县",34.205,119.585],["江苏省 盐城市 大丰区",33.205,120.507],["江苏省 盐城市 射阳县",33.781,120.264],["江苏省 盐城市 建湖县",33.47,119.806],["江苏省 盐城市 滨海县",33.996,119.828],["江苏省 盐城市 盐城经济技术开发区",33.386,120.224],["江苏省 盐城市 盐都区",33.344,120.161],["江苏省 盐城市 阜宁县",33.765,119.81],["江苏省 苏州市",31.304,120.592],["江苏省 苏州市 吴中区",31.268,120.639],["江苏省 苏州市 吴江区",31.145,120.652],["江苏省 苏州市 太仓市",31.465,121.136],["江苏省 苏州市 姑苏区",31.342,120.623],["江苏省 苏州市 常熟市",31.66,120.759],["江苏省 苏州市 张家港市",31.881,120.562],["江苏省 苏州市 昆山市",31.391,120.987],["江苏省 苏州市 相城区",31.375,120.649],["江苏省 苏州市 苏州工业园区",31.33,120.73],["江苏省 苏州市 虎丘区",31.302,120.578],["江苏省 连云港市",34.602,119.229],["江苏省 连云港市 东海县",34.548,118.76],["江苏省 连云港市 海州区",34.577,119.169],["江苏省 连云港市 灌云县",34.289,119.247],["江苏省 连云港市 灌南县",34.093,119.323],["江苏省 连云港市 赣榆区",34.848,119.179],["江苏省 连云港市 连云区",34.765,119.347],["江苏省 连云港市 连云港经济技术开发区",34.093,119.328],["江苏省 连云港市 连云港高新技术产业开发区",34.513,118.71],["江苏省 镇江市",32.195,119.43],["江苏省 镇江市 丹徒区",32.138,119.441],["江苏省 镇江市 丹阳市",32.016,119.613],["江苏省 镇江市 京口区",32.204,119.476],["江苏省 镇江市 句容市",31.951,119.175],["江苏省 镇江市 扬中市",32.243,119.804],["江苏省 镇江市 润州区",32.201,119.418],["江苏省 镇江市 镇江新区",32.169,119.523],["江西省 上饶市",28.461,117.949],["江西省 上饶市 万年县",28.7,117.065],["江西省 上饶市 余干县",28.708,116.702],["江西省 上饶市 信州区",28.438,117.973],["江西省 上饶市 婺源县",29.254,117.868],["江西省 上饶市 广丰区",28.443,118.197],["江西省 上饶市 广信区",28.455,117.914],["江西省 上饶市 弋阳县",28.384,117.456],["江西省 上饶市 德兴市",28.953,117.585],["江西省 上饶市 横峰县",28.413,117.602],["江西省 上饶市 玉山县",28.688,118.252],["江西省 上饶市 鄱阳县",29.011,116.711],["江西省 上饶市 铅山县",28.322,117.716],["江西省 九江市",29.711,116.008],["江西省 九江市 修水县",29.031,114.554],["江西省 九江市 共青城市",29.249,115.821],["江西省 九江市 庐山市",29.455,116.051],["江西省 九江市 彭泽县",29.902,116.556],["江西省 九江市 德安县",29.319,115.763],["江西省 九江市 柴桑区",29.615,115.917],["江西省 九江市 武宁县",29.262,115.107],["江西省 九江市 永修县",29.028,115.815],["江西省 九江市 浔阳区",29.733,115.997],["江西省 九江市 湖口县",29.737,116.258],["江西省 九江市 濂溪区",29.677,115.996],["江西省 九江市 瑞昌市",29.682,115.687],["江西省 九江市 都昌县",29.279,116.211],["江西省 南昌市",28.689,115.865],["江西省 南昌市 东湖区",28.691,115.905],["江西省 南昌市 南昌县",28.552,115.95],["江西省 南昌市 安义县",28.851,115.555],["江西省 南昌市 新建区",28.699,115.821],["江西省 南昌市 湾里区",28.72,115.738],["江西省 南昌市 西湖区",28.662,115.884],["江西省 南昌市 进贤县",28.383,116.249],["江西省 南昌市 青云谱区",28.627,115.931],["江西省 南昌市 青山湖区",28.688,115.969],["江西省 吉安市",27.12,115.001],["江西省 吉安市 万安县",26.464,114.793],["江西省 吉安市 井冈山市",26.754,114.296],["江西省 吉安市 吉安县",27.045,114.915],["江西省 吉安市 吉州区",27.149,115.002],["江西省 吉安市 吉水县",27.235,115.143],["江西省 吉安市 安福县",27.399,114.626],["江西省 吉安市 峡江县",27.588,115.322],["江西省 吉安市 新干县",27.746,115.394],["江西省 吉安市 永丰县",27.324,115.447],["江西省 吉安市 永新县",26.952,114.249],["江西省 吉安市 泰和县",26.796,114.916],["江西省 吉安市 遂川县",26.32,114.528],["江西省 吉安市 青原区",27.088,115.022],["江西省 宜春市",27.821,114.424],["江西省 宜春市 万载县",28.112,114.453],["江西省 宜春市 上高县",28.239,114.932],["江西省 宜春市 丰城市",28.167,115.777],["江西省 宜春市 奉新县",28.694,115.407],["江西省 宜春市 宜丰县",28.4,114.81],["江西省 宜春市 樟树市",28.062,115.552],["江西省 宜春市 袁州区",27.803,114.435],["江西省 宜春市 铜鼓县",28.527,114.377],["江西省 宜春市 靖安县",28.867,115.37],["江西省 宜春市 高安市",28.423,115.383],["江西省 抚州市",27.955,116.365],["江西省 抚州市 东乡区",28.254,116.61],["江西省 抚州市 临川区",27.94,116.318],["江西省 抚州市 乐安县",27.434,115.837],["江西省 抚州市 南丰县",27.225,116.531],["江西省 抚州市 南城县",27.576,116.643],["江西省 抚州市 宜黄县",27.561,116.243],["江西省 抚州市 崇仁县",27.759,116.084],["江西省 抚州市 广昌县",26.848,116.343],["江西省 抚州市 资溪县",27.712,117.067],["江西省 抚州市 金溪县",27.925,116.76],["江西省 抚州市 黎川县",27.288,116.915],["江西省 新余市",27.824,114.924],["江西省 新余市 分宜县",27.821,114.698],["江西省 新余市 渝水区",27.807,114.951],["江西省 景德镇市",29.274,117.185],["江西省 景德镇市 乐平市",28.984,117.159],["江西省 景德镇市 昌江区",29.279,117.191],["江西省 景德镇市 浮梁县",29.358,117.221],["江西省 景德镇市 珠山区",29.306,117.21],["江西省 萍乡市",27.628,113.861],["江西省 萍乡市 上栗县",27.886,113.802],["江西省 萍乡市 安源区",27.621,113.877],["江西省 萍乡市 湘东区",27.646,113.74],["江西省 萍乡市 芦溪县",27.637,114.037],["江西省 萍乡市 莲花县",27.133,113.969],["江西省 赣州市",25.835,114.941],["江西省 赣州市 上犹县",25.791,114.559],["江西省 赣州市 于都县",25.958,115.421],["江西省 赣州市 会昌县",25.607,115.792],["江西省 赣州市 信丰县",25.392,114.93],["江西省 赣州市 全南县",24.748,114.537],["江西省 赣州市 兴国县",26.344,115.37],["江西省 赣州市 南康区",25.667,114.772],["江西省 赣州市 大余县",25.408,114.368],["江西省 赣州市 宁都县",26.476,116.015],["江西省 赣州市 安远县",25.143,115.401],["江西省 赣州市 定南县",24.79,115.035],["江西省 赣州市 寻乌县",24.969,115.654],["江西省 赣州市 崇义县",25.688,114.315],["江西省 赣州市 瑞金市",25.892,116.033],["江西省 赣州市 石城县",26.319,116.353],["江西省 赣州市 章贡区",25.824,114.928],["江西省 赣州市 赣县区",25.866,115.019],["江西省 赣州市 龙南县",24.917,114.797],["江西省 鹰潭市",28.266,117.076],["江西省 鹰潭市 余江区",28.215,116.825],["江西省 鹰潭市 月湖区",28.245,117.044],["江西省 鹰潭市 贵溪市",28.299,117.251],["河北省 保定市",38.88,115.471],["河北省 保定市 保定白沟新城",39.135,116.052],["河北省 保定市 保定高新技术产业开发区",39.492,116.051],["河北省 保定市 博野县",38.463,115.47],["河北省 保定市 唐县",38.754,114.989],["河北省 保定市 安国市",38.425,115.333],["河北省 保定市 安新县",38.942,115.942],["河北省 保定市 定兴县",39.269,115.814],["河北省 保定市 定州市",38.522,114.996],["河北省 保定市 容城县",39.049,115.869],["河北省 保定市 徐水区",39.025,115.662],["河北省 保定市 易县",39.355,115.504],["河北省 保定市 曲阳县",38.628,114.751],["河北省 保定市 望都县",38.7,115.162],["河北省 保定市 涞水县",39.4,115.721],["河北省 保定市 涞源县",39.366,114.7],["河北省 保定市 涿州市",39.491,115.982],["河北省 保定市 清苑区",38.771,115.497],["河北省 保定市 满城区",38.955,115.328],["河北省 保定市 竞秀区",38.884,115.465],["河北省 保定市 莲池区",38.861,115.535],["河北省 保定市 蠡县",38.494,115.59],["河北省 保定市 阜平县",38.855,114.202],["河北省 保定市 雄县",39.0,116.115],["河北省 保定市 顺平县",38.843,115.142],["河北省 保定市 高碑店市",39.332,115.881],["河北省 保定市 高阳县",38.706,115.785],["河北省 唐山市",39.637,118.186],["河北省 唐山市 丰南区",39.582,118.09],["河北省 唐山市 丰润区",39.838,118.169],["河北省 唐山市 乐亭县",39.432,118.919],["河北省 唐山市 古冶区",39.74,118.453],["河北省 唐山市 唐山市汉沽管理区",39.637,118.186],["河北省 唐山市 唐山高新技术产业开发区",39.697,118.195],["河北省 唐山市 开平区",39.677,118.269],["河北省 唐山市 曹妃甸区",39.279,118.466],["河北省 唐山市 河北唐山海港经济开发区",39.94,119.617],["河北省 唐山市 河北唐山芦台经济开发区",39.637,118.186],["河北省 唐山市 滦南县",39.51,118.68],["河北省 唐山市 滦州市",39.747,118.71],["河北省 唐山市 玉田县",39.907,117.745],["河北省 唐山市 路北区",39.631,118.206],["河北省 唐山市 路南区",39.631,118.161],["河北省 唐山市 迁安市",40.004,118.706],["河北省 唐山市 迁西县",40.148,118.32],["河北省 唐山市 遵化市",40.196,117.972],["河北省 廊坊市",39.543,116.691],["河北省 廊坊市 三河市",39.988,117.085],["河北省 廊坊市 固安县",39.444,116.305],["河北省 廊坊市 大厂回族自治县",39.892,116.996],["河北省 廊坊市 大城县",38.711,116.66],["河北省 廊坊市 安次区",39.526,116.71],["河北省 廊坊市 广阳区",39.529,116.718],["河北省 廊坊市 廊坊经济技术开发区",39.543,116.691],["河北省 廊坊市 文安县",38.879,116.465],["河北省 廊坊市 永清县",39.328,116.505],["河北省 廊坊市 霸州市",39.131,116.398],["河北省 廊坊市 香河县",39.768,117.012],["河北省 张家口市",40.773,114.893],["河北省 张家口市 万全区",40.773,114.747],["河北省 张家口市 下花园区",40.508,115.294],["河北省 张家口市 宣化区",40.615,115.105],["河北省 张家口市 尚义县",41.082,113.976],["河北省 张家口市 崇礼区",40.98,115.29],["河北省 张家口市 康保县",41.859,114.606],["河北省 张家口市 张北县",41.165,114.726],["河北省 张家口市 张家口市塞北管理区",41.879,115.829],["河北省 张家口市 张家口市察北管理区",41.408,114.952],["河北省 张家口市 张家口经济开发区",40.78,114.891],["河北省 张家口市 怀安县",40.68,114.392],["河北省 张家口市 怀来县",40.42,115.525],["河北省 张家口市 桥东区",40.794,114.901],["河北省 张家口市 桥西区",40.826,114.877],["河北省 张家口市 沽源县",41.676,115.695],["河北省 张家口市 涿鹿县",40.386,115.211],["河北省 张家口市 蔚县",39.847,114.595],["河北省 张家口市 赤城县",40.919,115.839],["河北省 张家口市 阳原县",40.11,114.158],["河北省 承德市",40.958,117.969],["河北省 承德市 丰宁满族自治县",41.215,116.652],["河北省 承德市 兴隆县",40.423,117.507],["河北省 承德市 双桥区",40.981,117.949],["河北省 承德市 双滦区",40.965,117.807],["河北省 承德市 围场满族蒙古族自治县",41.944,117.767],["河北省 承德市 宽城满族自治县",40.617,118.492],["河北省 承德市 平泉市",41.024,118.707],["河北省 承德市 承德县",40.774,118.18],["河北省 承德市 承德高新技术产业开发区",40.992,118.291],["河北省 承德市 滦平县",40.948,117.339],["河北省 承德市 隆化县",41.32,117.745],["河北省 承德市 鹰手营子矿区",40.552,117.666],["河北省 沧州市",38.31,116.846],["河北省 沧州市 东光县",37.895,116.543],["河北省 沧州市 任丘市",38.717,116.106],["河北省 沧州市 南皮县",38.045,116.716],["河北省 沧州市 吴桥县",37.634,116.397],["河北省 沧州市 孟村回族自治县",38.06,117.11],["河北省 沧州市 新华区",38.32,116.872],["河北省 沧州市 沧县",38.299,116.884],["河北省 沧州市 沧州渤海新区",38.282,117.762],["河北省 沧州市 沧州高新技术产业开发区",38.344,116.817],["河北省 沧州市 河北沧州经济开发区",39.153,117.204],["河北省 沧州市 河间市",38.451,116.106],["河北省 沧州市 泊头市",38.089,116.585],["河北省 沧州市 海兴县",38.149,117.504],["河北省 沧州市 献县",38.196,116.13],["河北省 沧州市 盐山县",38.064,117.237],["河北省 沧州市 肃宁县",38.429,115.837],["河北省 沧州市 运河区",38.317,116.839],["河北省 沧州市 青县",38.588,116.811],["河北省 沧州市 黄骅市",38.377,117.336],["河北省 石家庄市",38.052,114.469],["河北省 石家庄市 井陉县",38.038,114.151],["河北省 石家庄市 井陉矿区",38.071,114.069],["河北省 石家庄市 元氏县",37.772,114.533],["河北省 石家庄市 平山县",38.272,113.985],["河北省 石家庄市 新乐市",38.349,114.691],["河北省 石家庄市 新华区",38.057,114.469],["河北省 石家庄市 无极县",38.185,114.982],["河北省 石家庄市 晋州市",38.039,115.051],["河北省 石家庄市 栾城区",37.906,114.655],["河北省 石家庄市 桥西区",38.01,114.467],["河北省 石家庄市 正定县",38.152,114.577],["河北省 石家庄市 深泽县",38.19,115.207],["河北省 石家庄市 灵寿县",38.315,114.389],["河北省 石家庄市 石家庄循环化工园区",38.003,114.7],["河北省 石家庄市 石家庄高新技术产业开发区",38.048,114.655],["河北省 石家庄市 藁城区",38.028,114.853],["河北省 石家庄市 行唐县",38.444,114.56],["河北省 石家庄市 裕华区",38.012,114.538],["河北省 石家庄市 赞皇县",37.672,114.392],["河北省 石家庄市 赵县",37.762,114.783],["河北省 石家庄市 辛集市",37.949,115.224],["河北省 石家庄市 长安区",38.043,114.546],["河北省 石家庄市 高邑县",37.622,114.618],["河北省 石家庄市 鹿泉区",38.092,114.321],["河北省 秦皇岛市",39.942,119.609],["河北省 秦皇岛市 北戴河区",39.841,119.492],["河北省 秦皇岛市 北戴河新区",39.805,119.421],["河北省 秦皇岛市 卢龙县",39.898,118.899],["河北省 秦皇岛市 山海关区",39.984,119.782],["河北省 秦皇岛市 抚宁区",39.881,119.252],["河北省 秦皇岛市 昌黎县",39.719,119.169],["河北省 秦皇岛市 海港区",39.94,119.617],["河北省 秦皇岛市 秦皇岛市经济技术开发区",39.942,119.609],["河北省 秦皇岛市 青龙满族自治县",40.413,118.956],["河北省 衡水市",37.745,115.675],["河北省 衡水市 冀州区",37.557,115.585],["河北省 衡水市 安平县",38.241,115.526],["河北省 衡水市 故城县",37.353,115.973],["河北省 衡水市 景县",37.699,116.277],["河北省 衡水市 枣强县",37.519,115.731],["河北省 衡水市 桃城区",37.742,115.681],["河北省 衡水市 武强县",38.047,115.99],["河北省 衡水市 武邑县",37.808,115.895],["河北省 衡水市 河北衡水高新技术产业开发区",39.153,117.204],["河北省 衡水市 深州市",38.007,115.566],["河北省 衡水市 衡水滨湖新区",37.702,115.706],["河北省 衡水市 阜城县",37.869,116.182],["河北省 衡水市 饶阳县",38.241,115.733],["河北省 邢台市",37.077,115.032],["河北省 邢台市 临城县",37.451,114.505],["河北省 邢台市 临西县",36.877,115.508],["河北省 邢台市 任县",37.127,114.679],["河北省 邢台市 内丘县",37.293,114.518],["河北省 邢台市 南和县",37.011,114.691],["河北省 邢台市 南宫市",37.364,115.415],["河北省 邢台市 威县",36.982,115.274],["河北省 邢台市 宁晋县",37.626,114.926],["河北省 邢台市 巨鹿县",37.227,115.044],["河北省 邢台市 平乡县",37.069,115.037],["河北省 邢台市 广宗县",37.08,115.15],["河北省 邢台市 新河县",37.535,115.249],["河北省 邢台市 柏乡县",37.489,114.699],["河北省 邢台市 桥东区",37.074,114.513],["河北省 邢台市 桥西区",37.066,114.474],["河北省 邢台市 沙河市",36.861,114.509],["河北省 邢台市 河北邢台经济开发区",37.068,114.572],["河北省 邢台市 清河县",37.046,115.674],["河北省 邢台市 邢台县",37.177,114.143],["河北省 邢台市 隆尧县",37.356,114.777],["河北省 邯郸市",36.631,114.546],["河北省 邯郸市 丛台区",36.643,114.499],["河北省 邯郸市 临漳县",36.341,114.626],["河北省 邯郸市 复兴区",36.623,114.479],["河北省 邯郸市 大名县",36.291,115.155],["河北省 邯郸市 峰峰矿区",36.426,114.219],["河北省 邯郸市 广平县",36.49,114.954],["河北省 邯郸市 成安县",36.45,114.677],["河北省 邯郸市 曲周县",36.772,114.963],["河北省 邯郸市 武安市",36.702,114.211],["河北省 邯郸市 永年区",36.748,114.551],["河北省 邯郸市 涉县",36.591,113.698],["河北省 邯郸市 磁县",36.38,114.38],["河北省 邯郸市 肥乡区",36.554,114.807],["河北省 邯郸市 邯山区",36.587,114.496],["河北省 邯郸市 邯郸冀南新区",36.469,114.474],["河北省 邯郸市 邯郸经济技术开发区",36.681,114.573],["河北省 邯郸市 邱县",36.817,115.193],["河北省 邯郸市 馆陶县",36.554,115.289],["河北省 邯郸市 魏县",36.366,114.945],["河北省 邯郸市 鸡泽县",36.916,114.897],["河南省",34.772,113.759],["河南省 三门峡市",34.778,111.207],["河南省 三门峡市 义马市",34.753,111.881],["河南省 三门峡市 卢氏县",34.06,111.055],["河南省 三门峡市 河南三门峡经济开发区",34.788,111.199],["河南省 三门峡市 渑池县",34.773,111.769],["河南省 三门峡市 湖滨区",34.776,111.196],["河南省 三门峡市 灵宝市",34.523,110.9],["河南省 三门峡市 陕州区",34.727,111.109],["河南省 信阳市",32.153,114.097],["河南省 信阳市 信阳高新技术产业开发区",32.14,114.206],["河南省 信阳市 光山县",32.016,114.926],["河南省 信阳市 商城县",31.804,115.414],["河南省 信阳市 固始县",32.174,115.66],["河南省 信阳市 平桥区",32.107,114.132],["河南省 信阳市 息县",32.349,114.747],["河南省 信阳市 新县",31.65,114.886],["河南省 信阳市 浉河区",32.123,114.066],["河南省 信阳市 淮滨县",32.479,115.426],["河南省 信阳市 潢川县",32.138,115.058],["河南省 信阳市 罗山县",32.209,114.52],["河南省 南阳市",32.997,112.535],["河南省 南阳市 内乡县",33.051,111.855],["河南省 南阳市 南召县",33.496,112.435],["河南省 南阳市 南阳市城乡一体化示范区",32.981,112.588],["河南省 南阳市 南阳高新技术产业开发区",33.037,112.542],["河南省 南阳市 卧龙区",32.992,112.541],["河南省 南阳市 唐河县",32.688,112.813],["河南省 南阳市 宛城区",33.01,112.546],["河南省 南阳市 新野县",32.527,112.367],["河南省 南阳市 方城县",33.261,113.019],["河南省 南阳市 桐柏县",32.385,113.434],["河南省 南阳市 淅川县",33.144,111.497],["河南省 南阳市 社旗县",33.062,112.954],["河南省 南阳市 西峡县",33.313,111.48],["河南省 南阳市 邓州市",32.694,112.093],["河南省 南阳市 镇平县",33.04,112.242],["河南省 周口市",33.632,114.703],["河南省 周口市 商水县",33.549,114.618],["河南省 周口市 太康县",34.07,114.844],["河南省 周口市 川汇区",33.653,114.658],["河南省 周口市 扶沟县",34.066,114.402],["河南省 周口市 沈丘县",33.416,115.105],["河南省 周口市 河南周口经济开发区",33.592,114.684],["河南省 周口市 淮阳区",33.737,114.893],["河南省 周口市 西华县",33.773,114.536],["河南省 周口市 郸城县",33.651,115.183],["河南省 周口市 项城市",33.473,114.882],["河南省 周口市 鹿邑县",33.867,115.491],["河南省 商丘市",34.42,115.662],["河南省 商丘市 夏邑县",34.244,116.138],["河南省 商丘市 宁陵县",34.467,115.32],["河南省 商丘市 柘城县",34.097,115.312],["河南省 商丘市 梁园区",34.449,115.621],["河南省 商丘市 民权县",34.652,115.155],["河南省 商丘市 永城市",33.935,116.456],["河南省 商丘市 河南商丘经济开发区",34.408,115.698],["河南省 商丘市 睢县",34.452,115.078],["河南省 商丘市 睢阳区",34.394,115.659],["河南省 商丘市 虞城县",34.405,115.834],["河南省 商丘市 豫东综合物流产业聚集区",34.391,115.822],["河南省 安阳市",36.106,114.4],["河南省 安阳市 内黄县",35.977,114.908],["河南省 安阳市 北关区",36.113,114.362],["河南省 安阳市 安阳县",36.219,114.238],["河南省 安阳市 安阳高新技术产业开发区",36.037,114.376],["河南省 安阳市 文峰区",36.097,114.363],["河南省 安阳市 林州市",36.089,113.826],["河南省 安阳市 殷都区",36.116,114.31],["河南省 安阳市 汤阴县",35.928,114.363],["河南省 安阳市 滑县",35.581,114.526],["河南省 安阳市 龙安区",36.083,114.308],["河南省 平顶山市",33.772,113.2],["河南省 平顶山市 卫东区",33.74,113.342],["河南省 平顶山市 叶县",33.632,113.364],["河南省 平顶山市 宝丰县",33.875,113.061],["河南省 平顶山市 平顶山市城乡一体化示范区",33.772,113.2],["河南省 平顶山市 平顶山高新技术产业开发区",33.739,113.394],["河南省 平顶山市 新华区",33.744,113.3],["河南省 平顶山市 汝州市",34.173,112.851],["河南省 平顶山市 湛河区",33.686,113.251],["河南省 平顶山市 石龙区",33.905,112.905],["河南省 平顶山市 舞钢市",33.299,113.531],["河南省 平顶山市 郏县",33.977,113.22],["河南省 平顶山市 鲁山县",33.745,112.914],["河南省 开封市",34.803,114.315],["河南省 开封市 兰考县",34.828,114.827],["河南省 开封市 尉氏县",34.417,114.2],["河南省 开封市 杞县",34.555,114.79],["河南省 开封市 祥符区",34.763,114.448],["河南省 开封市 禹王台区",34.783,114.354],["河南省 开封市 通许县",34.487,114.473],["河南省 开封市 顺河回族区",34.802,114.367],["河南省 开封市 鼓楼区",34.795,114.354],["河南省 开封市 龙亭区",34.822,114.361],["河南省 新乡市",35.31,113.934],["河南省 新乡市 凤泉区",35.376,113.912],["河南省 新乡市 卫滨区",35.308,113.872],["河南省 新乡市 卫辉市",35.404,114.072],["河南省 新乡市 原阳县",35.071,113.947],["河南省 新乡市 封丘县",35.047,114.426],["河南省 新乡市 延津县",35.148,114.212],["河南省 新乡市 新乡县",35.197,113.812],["河南省 新乡市 新乡市平原城乡一体化示范区",35.197,113.812],["河南省 新乡市 新乡经济技术开发区",35.197,113.812],["河南省 新乡市 新乡高新技术产业开发区",35.197,113.812],["河南省 新乡市 牧野区",35.321,113.916],["河南省 新乡市 红旗区",35.31,113.881],["河南省 新乡市 获嘉县",35.266,113.663],["河南省 新乡市 辉县市",35.468,113.812],["河南省 新乡市 长垣市",35.207,114.676],["河南省 洛阳市",34.624,112.459],["河南省 洛阳市 伊川县",34.428,112.432],["河南省 洛阳市 偃师市",34.734,112.796],["河南省 洛阳市 吉利区",34.907,112.595],["河南省 洛阳市 孟津县",34.832,112.451],["河南省 洛阳市 宜阳县",34.541,112.179],["河南省 洛阳市 嵩县",34.141,112.092],["河南省 洛阳市 新安县",34.734,112.141],["河南省 洛阳市 栾川县",33.792,111.622],["河南省 洛阳市 汝阳县",34.16,112.48],["河南省 洛阳市 洛宁县",34.395,111.66],["河南省 洛阳市 洛阳高新技术产业开发区",34.614,112.385],["河南省 洛阳市 洛龙区",34.625,112.47],["河南省 洛阳市 涧西区",34.663,112.403],["河南省 洛阳市 瀍河回族区",34.685,112.507],["河南省 洛阳市 老城区",34.69,112.477],["河南省 洛阳市 西工区",34.667,112.434],["河南省 济源市",35.111,112.588],["河南省 漯河市",33.588,114.023],["河南省 漯河市 临颍县",33.833,113.938],["河南省 漯河市 召陵区",33.592,114.1],["河南省 漯河市 源汇区",33.578,113.99],["河南省 漯河市 漯河经济技术开发区",33.556,114.056],["河南省 漯河市 舞阳县",33.444,113.615],["河南省 漯河市 郾城区",33.593,114.013],["河南省 濮阳市",35.768,115.036],["河南省 濮阳市 华龙区",35.784,115.08],["河南省 濮阳市 南乐县",36.076,115.211],["河南省 濮阳市 台前县",35.975,115.879],["河南省 濮阳市 河南濮阳工业园区",35.756,115.189],["河南省 濮阳市 清丰县",35.891,115.11],["河南省 濮阳市 濮阳县",35.718,115.036],["河南省 濮阳市 濮阳经济技术开发区",35.718,115.036],["河南省 濮阳市 范县",35.858,115.511],["河南省 焦作市",35.221,113.249],["河南省 焦作市 中站区",35.243,113.189],["河南省 焦作市 修武县",35.229,113.455],["河南省 焦作市 博爱县",35.177,113.07],["河南省 焦作市 孟州市",34.914,112.797],["河南省 焦作市 山阳区",35.22,113.26],["河南省 焦作市 武陟县",35.106,113.408],["河南省 焦作市 沁阳市",35.094,112.958],["河南省 焦作市 温县",34.946,113.087],["河南省 焦作市 焦作城乡一体化示范区",35.182,113.26],["河南省 焦作市 解放区",35.246,113.238],["河南省 焦作市 马村区",35.262,113.329],["河南省 许昌市",34.041,113.858],["河南省 许昌市 建安区",34.131,113.829],["河南省 许昌市 禹州市",34.148,113.495],["河南省 许昌市 襄城县",33.858,113.513],["河南省 许昌市 许昌经济技术开发区",34.009,113.812],["河南省 许昌市 鄢陵县",34.109,114.185],["河南省 许昌市 长葛市",34.202,113.821],["河南省 许昌市 魏都区",34.053,113.838],["河南省 郑州市",34.753,113.631],["河南省 郑州市 上街区",34.809,113.315],["河南省 郑州市 中原区",34.754,113.619],["河南省 郑州市 中牟县",34.725,113.982],["河南省 郑州市 二七区",34.753,113.631],["河南省 郑州市 巩义市",34.754,113.028],["河南省 郑州市 惠济区",34.874,113.623],["河南省 郑州市 新密市",34.546,113.397],["河南省 郑州市 新郑市",34.402,113.746],["河南省 郑州市 登封市",34.46,113.056],["河南省 郑州市 管城回族区",34.76,113.684],["河南省 郑州市 荥阳市",34.794,113.389],["河南省 郑州市 郑州经济技术开发区",34.713,113.832],["河南省 郑州市 郑州航空港经济综合实验区",34.524,113.824],["河南省 郑州市 郑州高新技术产业开发区",34.696,114.017],["河南省 郑州市 金水区",34.806,113.666],["河南省 驻马店市",33.018,114.028],["河南省 驻马店市 上蔡县",33.269,114.27],["河南省 驻马店市 平舆县",32.968,114.625],["河南省 驻马店市 新蔡县",32.755,114.992],["河南省 驻马店市 正阳县",32.612,114.399],["河南省 驻马店市 汝南县",33.013,114.369],["河南省 驻马店市 河南驻马店经济开发区",33.168,114.082],["河南省 驻马店市 泌阳县",32.73,113.334],["河南省 驻马店市 确山县",32.808,114.032],["河南省 驻马店市 西平县",33.394,114.027],["河南省 驻马店市 遂平县",33.152,114.019],["河南省 驻马店市 驿城区",32.98,114.0],["河南省 鹤壁市",35.752,114.304],["河南省 鹤壁市 山城区",35.903,114.191],["河南省 鹤壁市 浚县",35.682,114.558],["河南省 鹤壁市 淇县",35.627,114.215],["河南省 鹤壁市 淇滨区",35.747,114.306],["河南省 鹤壁市 鹤壁经济技术开发区",35.767,114.316],["河南省 鹤壁市 鹤山区",35.96,114.17],["浙江省 丽水市",28.473,119.93],["浙江省 丽水市 云和县",28.121,119.58],["浙江省 丽水市 庆元县",27.625,119.069],["浙江省 丽水市 景宁畲族自治县",27.98,119.642],["浙江省 丽水市 松阳县",28.455,119.489],["浙江省 丽水市 缙云县",28.665,120.097],["浙江省 丽水市 莲都区",28.452,119.92],["浙江省 丽水市 遂昌县",28.598,119.282],["浙江省 丽水市 青田县",28.145,120.297],["浙江省 丽水市 龙泉市",28.081,119.148],["浙江省 台州市",28.662,121.427],["浙江省 台州市 三门县",29.11,121.403],["浙江省 台州市 临海市",28.864,121.152],["浙江省 台州市 仙居县",28.853,120.735],["浙江省 台州市 天台县",29.15,121.014],["浙江省 台州市 椒江区",28.679,121.449],["浙江省 台州市 温岭市",28.378,121.393],["浙江省 台州市 玉环市",28.142,121.239],["浙江省 台州市 路桥区",28.587,121.372],["浙江省 台州市 黄岩区",28.655,121.269],["浙江省 嘉兴市",30.751,120.764],["浙江省 嘉兴市 南湖区",30.752,120.79],["浙江省 嘉兴市 嘉善县",30.837,120.933],["浙江省 嘉兴市 平湖市",30.682,121.023],["浙江省 嘉兴市 桐乡市",30.636,120.572],["浙江省 嘉兴市 海宁市",30.518,120.687],["浙江省 嘉兴市 海盐县",30.532,120.952],["浙江省 嘉兴市 秀洲区",30.77,120.715],["浙江省 宁波市",29.866,121.629],["浙江省 宁波市 余姚市",30.043,121.161],["浙江省 宁波市 北仑区",29.905,121.851],["浙江省 宁波市 奉化区",29.661,121.414],["浙江省 宁波市 宁海县",29.294,121.436],["浙江省 宁波市 慈溪市",30.175,121.273],["浙江省 宁波市 江北区",29.893,121.56],["浙江省 宁波市 海曙区",29.866,121.557],["浙江省 宁波市 象山县",29.482,121.876],["浙江省 宁波市 鄞州区",29.824,121.555],["浙江省 宁波市 镇海区",29.955,121.723],["浙江省 杭州市",30.253,120.216],["浙江省 杭州市 上城区",30.248,120.176],["浙江省 杭州市 下城区",30.287,120.188],["浙江省 杭州市 临安区",30.24,119.732],["浙江省 杭州市 余杭区",30.425,120.307],["浙江省 杭州市 富阳区",30.055,119.967],["浙江省 杭州市 建德市",29.481,119.287],["浙江省 杭州市 拱墅区",30.325,120.148],["浙江省 杭州市 桐庐县",29.799,119.698],["浙江省 杭州市 江干区",30.263,120.212],["浙江省 杭州市 淳安县",29.615,119.048],["浙江省 杭州市 滨江区",30.214,120.218],["浙江省 杭州市 萧山区",30.188,120.27],["浙江省 杭州市 西湖区",30.266,120.136],["浙江省 温州市",28.001,120.706],["浙江省 温州市 乐清市",28.118,120.993],["浙江省 温州市 平阳县",27.668,120.573],["浙江省 温州市 文成县",27.793,120.097],["浙江省 温州市 永嘉县",28.156,120.689],["浙江省 温州市 泰顺县",27.562,119.724],["浙江省 温州市 洞头区",27.842,121.164],["浙江省 温州市 温州经济技术开发区",27.879,120.824],["浙江省 温州市 瑞安市",27.784,120.662],["浙江省 温州市 瓯海区",27.973,120.621],["浙江省 温州市 苍南县",27.523,120.434],["浙江省 温州市 鹿城区",28.02,120.662],["浙江省 温州市 龙港市",27.58,120.542],["浙江省 温州市 龙湾区",27.939,120.819],["浙江省 湖州市",30.899,120.095],["浙江省 湖州市 南浔区",30.855,120.425],["浙江省 湖州市 吴兴区",30.863,120.192],["浙江省 湖州市 安吉县",30.644,119.687],["浙江省 湖州市 德清县",30.549,119.983],["浙江省 湖州市 长兴县",31.033,119.917],["浙江省 绍兴市",30.036,120.585],["浙江省 绍兴市 上虞区",30.038,120.875],["浙江省 绍兴市 嵊州市",29.567,120.837],["浙江省 绍兴市 新昌县",29.506,120.911],["浙江省 绍兴市 柯桥区",30.079,120.452],["浙江省 绍兴市 诸暨市",29.715,120.253],["浙江省 绍兴市 越城区",29.995,120.588],["浙江省 舟山市",29.991,122.214],["浙江省 舟山市 定海区",30.025,122.114],["浙江省 舟山市 岱山县",30.27,122.233],["浙江省 舟山市 嵊泗县",30.731,122.458],["浙江省 舟山市 普陀区",29.977,122.332],["浙江省 衢州市",28.976,118.867],["浙江省 衢州市 常山县",28.907,118.518],["浙江省 衢州市 开化县",29.143,118.421],["浙江省 衢州市 柯城区",28.974,118.878],["浙江省 衢州市 江山市",28.743,118.634],["浙江省 衢州市 衢江区",28.986,118.966],["浙江省 衢州市 龙游县",29.034,119.178],["浙江省 金华市",29.085,119.653],["浙江省 金华市 东阳市",29.296,120.248],["浙江省 金华市 义乌市",29.311,120.082],["浙江省 金华市 兰溪市",29.214,119.467],["浙江省 金华市 婺城区",29.092,119.579],["浙江省 金华市 武义县",28.898,119.823],["浙江省 金华市 永康市",28.894,120.055],["浙江省 金华市 浦江县",29.459,119.898],["浙江省 金华市 磐安县",29.06,120.457],["浙江省 金华市 金东区",29.105,119.7],["海南省",20.026,110.356],["海南省 万宁市",20.026,110.356],["海南省 三亚市",18.259,109.519],["海南省 三亚市 吉阳区",18.298,109.602],["海南省 三亚市 天涯区",18.452,109.399],["海南省 三亚市 崖州区",18.395,109.155],["海南省 三亚市 海棠区",18.348,109.713],["海南省 三沙市",30.317,112.262],["海南省 三沙市 中沙群岛的岛礁及其海域",15.914,114.36],["海南省 三沙市 南沙群岛",8.742,114.399],["海南省 三沙市 西沙群岛",16.671,112.161],["海南省 东方市",20.026,110.356],["海南省 临高县",20.026,110.356],["海南省 乐东黎族自治县",18.752,109.181],["海南省 五指山市",20.026,110.356],["海南省 保亭黎族苗族自治县",19.254,110.471],["海南省 儋州市",19.643,109.174],["海南省 儋州市",19.527,109.587],["海南省 定安县",20.026,110.356],["海南省 屯昌县",20.026,110.356],["海南省 文昌市",20.026,110.356],["海南省 昌江黎族自治县",19.254,110.471],["海南省 海口市",20.044,110.326],["海南省 海口市 琼山区",20.009,110.361],["海南省 海口市 秀英区",20.014,110.3],["海南省 海口市 美兰区",20.035,110.373],["海南省 海口市 龙华区",20.036,110.336],["海南省 澄迈县",20.026,110.356],["海南省 琼中黎族苗族自治县",19.254,110.471],["海南省 琼海市",20.026,110.356],["海南省 白沙黎族自治县",19.254,110.471],["海南省 陵水黎族自治县",19.254,110.471],["湖北省",30.552,114.348],["湖北省 仙桃市",30.552,114.348],["湖北省 十堰市",32.635,110.805],["湖北省 十堰市 丹江口市",32.546,111.52],["湖北省 十堰市 张湾区",32.658,110.775],["湖北省 十堰市 房县",32.062,110.747],["湖北省 十堰市 竹山县",32.23,110.236],["湖北省 十堰市 竹溪县",32.324,109.722],["湖北省 十堰市 茅箭区",32.597,110.82],["湖北省 十堰市 郧西县",32.999,110.432],["湖北省 十堰市 郧阳区",32.841,110.819],["湖北省 咸宁市",29.847,114.329],["湖北省 咸宁市 咸安区",29.858,114.305],["湖北省 咸宁市 嘉鱼县",29.976,113.946],["湖北省 咸宁市 崇阳县",29.561,114.047],["湖北省 咸宁市 赤壁市",29.731,113.906],["湖北省 咸宁市 通城县",29.251,113.824],["湖北省 咸宁市 通山县",29.613,114.489],["湖北省 天门市",30.552,114.348],["湖北省 孝感市",30.931,113.923],["湖北省 孝感市 云梦县",31.027,113.759],["湖北省 孝感市 大悟县",31.567,114.133],["湖北省 孝感市 孝南区",30.923,113.917],["湖北省 孝感市 孝昌县",31.265,114.004],["湖北省 孝感市 安陆市",31.261,113.696],["湖北省 孝感市 应城市",30.934,113.58],["湖北省 孝感市 汉川市",30.667,113.846],["湖北省 宜昌市",30.697,111.293],["湖北省 宜昌市 五峰土家族自治县",30.171,111.053],["湖北省 宜昌市 伍家岗区",30.651,111.367],["湖北省 宜昌市 兴山县",31.354,110.753],["湖北省 宜昌市 夷陵区",30.775,111.333],["湖北省 宜昌市 宜都市",30.384,111.457],["湖北省 宜昌市 当阳市",30.827,111.795],["湖北省 宜昌市 枝江市",30.432,111.767],["湖北省 宜昌市 点军区",30.699,111.274],["湖北省 宜昌市 猇亭区",30.536,111.442],["湖北省 宜昌市 秭归县",30.832,110.984],["湖北省 宜昌市 西陵区",30.717,111.293],["湖北省 宜昌市 远安县",31.067,111.647],["湖北省 宜昌市 长阳土家族自治县",30.479,111.214],["湖北省 恩施土家族苗族自治州",30.278,109.495],["湖北省 恩施土家族苗族自治州 利川市",30.297,108.942],["湖北省 恩施土家族苗族自治州 咸丰县",29.671,109.147],["湖北省 恩施土家族苗族自治州 宣恩县",29.993,109.498],["湖北省 恩施土家族苗族自治州 巴东县",31.048,110.348],["湖北省 恩施土家族苗族自治州 建始县",30.608,109.729],["湖北省 恩施土家族苗族自治州 恩施市",30.301,109.487],["湖北省 恩施土家族苗族自治州 来凤县",29.499,109.413],["湖北省 恩施土家族苗族自治州 鹤峰县",29.896,110.04],["湖北省 武汉市",30.598,114.312],["湖北省 武汉市 东西湖区",30.626,114.143],["湖北省 武汉市 新洲区",30.847,114.808],["湖北省 武汉市 武昌区",30.56,114.323],["湖北省 武汉市 汉南区",30.315,114.092],["湖北省 武汉市 汉阳区",30.56,114.225],["湖北省 武汉市 江夏区",30.382,114.329],["湖北省 武汉市 江岸区",30.605,114.317],["湖北省 武汉市 江汉区",30.607,114.278],["湖北省 武汉市 洪山区",30.506,114.35],["湖北省 武汉市 硚口区",30.588,114.221],["湖北省 武汉市 蔡甸区",30.588,114.035],["湖北省 武汉市 青山区",30.647,114.391],["湖北省 武汉市 黄陂区",30.888,114.382],["湖北省 潜江市",30.552,114.348],["湖北省 神农架林区",30.552,114.348],["湖北省 荆州市",30.341,112.246],["湖北省 荆州市 公安县",30.064,112.237],["湖北省 荆州市 松滋市",30.175,111.774],["湖北省 荆州市 江陵县",30.048,112.431],["湖北省 荆州市 沙市区",30.317,112.262],["湖北省 荆州市 洪湖市",29.833,113.483],["湖北省 荆州市 监利县",29.846,112.911],["湖北省 荆州市 石首市",29.727,112.431],["湖北省 荆州市 荆州区",30.359,112.196],["湖北省 荆州市 荆州经济技术开发区",30.359,112.196],["湖北省 荆门市",31.042,112.206],["湖北省 荆门市 东宝区",31.058,112.208],["湖北省 荆门市 京山市",31.024,113.127],["湖北省 荆门市 掇刀区",30.98,112.214],["湖北省 荆门市 沙洋县",30.715,112.595],["湖北省 荆门市 钟祥市",31.174,112.594],["湖北省 襄阳市",32.015,112.129],["湖北省 襄阳市 保康县",31.884,111.267],["湖北省 襄阳市 南漳县",31.781,111.845],["湖北省 襄阳市 宜城市",31.725,112.265],["湖北省 襄阳市 枣阳市",32.135,112.778],["湖北省 襄阳市 樊城区",32.051,112.143],["湖北省 襄阳市 老河口市",32.392,111.682],["湖北省 襄阳市 襄城区",32.016,112.141],["湖北省 襄阳市 襄州区",32.093,112.218],["湖北省 襄阳市 谷城县",32.269,111.66],["湖北省 鄂州市",30.397,114.902],["湖北省 鄂州市 华容区",30.541,114.736],["湖北省 鄂州市 梁子湖区",30.106,114.692],["湖北省 鄂州市 鄂城区",30.406,114.899],["湖北省 随州市",31.697,113.389],["湖北省 随州市 广水市",31.622,113.833],["湖北省 随州市 曾都区",31.722,113.378],["湖北省 随州市 随县",31.86,113.306],["湖北省 黄冈市",30.459,114.878],["湖北省 黄冈市 团风县",30.649,114.879],["湖北省 黄冈市 武穴市",29.85,115.567],["湖北省 黄冈市 浠水县",30.457,115.272],["湖北省 黄冈市 红安县",31.294,114.624],["湖北省 黄冈市 罗田县",30.789,115.406],["湖北省 黄冈市 英山县",30.741,115.687],["湖北省 黄冈市 蕲春县",30.233,115.442],["湖北省 黄冈市 麻城市",31.177,115.017],["湖北省 黄冈市 黄州区",30.44,114.887],["湖北省 黄冈市 黄梅县",30.077,115.95],["湖北省 黄冈市 龙感湖管理区",29.88,116.01],["湖北省 黄石市",30.205,115.046],["湖北省 黄石市 下陆区",30.18,114.967],["湖北省 黄石市 大冶市",30.102,114.986],["湖北省 黄石市 西塞山区",30.211,115.116],["湖北省 黄石市 铁山区",30.212,114.908],["湖北省 黄石市 阳新县",29.837,115.221],["湖北省 黄石市 黄石港区",30.229,115.072],["湖南省 娄底市",27.703,112.002],["湖南省 娄底市 冷水江市",27.692,111.442],["湖南省 娄底市 双峰县",27.463,112.181],["湖南省 娄底市 娄星区",27.736,112.009],["湖南省 娄底市 新化县",27.733,111.335],["湖南省 娄底市 涟源市",27.698,111.671],["湖南省 岳阳市",29.363,113.135],["湖南省 岳阳市 临湘市",29.483,113.457],["湖南省 岳阳市 云溪区",29.48,113.278],["湖南省 岳阳市 华容县",29.536,112.547],["湖南省 岳阳市 君山区",29.467,113.013],["湖南省 岳阳市 岳阳县",29.15,113.123],["湖南省 岳阳市 岳阳市屈原管理区",28.861,112.914],["湖南省 岳阳市 岳阳楼区",29.378,113.136],["湖南省 岳阳市 平江县",28.708,113.588],["湖南省 岳阳市 汨罗市",28.812,113.073],["湖南省 岳阳市 湘阴县",28.677,112.89],["湖南省 常德市",29.038,111.705],["湖南省 常德市 临澧县",29.447,111.654],["湖南省 常德市 安乡县",29.417,112.178],["湖南省 常德市 常德市西洞庭管理区",29.214,111.988],["湖南省 常德市 桃源县",28.909,111.495],["湖南省 常德市 武陵区",29.061,111.69],["湖南省 常德市 汉寿县",28.912,111.976],["湖南省 常德市 津市市",29.611,111.885],["湖南省 常德市 澧县",29.639,111.766],["湖南省 常德市 石门县",29.59,111.386],["湖南省 常德市 鼎城区",29.024,111.688],["湖南省 张家界市",29.123,110.486],["湖南省 张家界市 慈利县",29.436,111.145],["湖南省 张家界市 桑植县",29.406,110.17],["湖南省 张家界市 武陵源区",29.352,110.557],["湖南省 张家界市 永定区",29.126,110.544],["湖南省 怀化市",27.575,110.009],["湖南省 怀化市 中方县",27.446,109.951],["湖南省 怀化市 会同县",26.893,109.742],["湖南省 怀化市 怀化市洪江管理区",27.215,109.844],["湖南省 怀化市 新晃侗族自治县",27.359,109.181],["湖南省 怀化市 沅陵县",28.459,110.4],["湖南省 怀化市 洪江市",27.215,109.844],["湖南省 怀化市 溆浦县",27.914,110.602],["湖南省 怀化市 芷江侗族自治县",27.45,109.691],["湖南省 怀化市 辰溪县",28.013,110.19],["湖南省 怀化市 通道侗族自治县",26.164,109.79],["湖南省 怀化市 靖州苗族侗族自治县",26.581,109.702],["湖南省 怀化市 鹤城区",27.585,110.046],["湖南省 怀化市 麻阳苗族自治县",27.872,109.809],["湖南省 株洲市",27.834,113.14],["湖南省 株洲市 云龙示范区",27.886,113.148],["湖南省 株洲市 天元区",27.833,113.09],["湖南省 株洲市 攸县",27.006,113.352],["湖南省 株洲市 渌口区",27.704,113.15],["湖南省 株洲市 炎陵县",26.496,113.779],["湖南省 株洲市 石峰区",27.881,113.125],["湖南省 株洲市 芦淞区",27.792,113.158],["湖南省 株洲市 茶陵县",26.784,113.545],["湖南省 株洲市 荷塘区",27.862,113.18],["湖南省 株洲市 醴陵市",27.652,113.503],["湖南省 永州市",26.426,111.619],["湖南省 永州市 东安县",26.398,111.324],["湖南省 永州市 冷水滩区",26.468,111.598],["湖南省 永州市 双牌县",25.967,111.668],["湖南省 永州市 宁远县",25.577,111.952],["湖南省 永州市 新田县",25.91,112.21],["湖南省 永州市 永州市回龙圩管理区",25.14,111.341],["湖南省 永州市 永州市金洞管理区",26.299,112.099],["湖南省 永州市 永州经济技术开发区",26.426,111.619],["湖南省 永州市 江华瑶族自治县",25.191,111.585],["湖南省 永州市 江永县",25.28,111.35],["湖南省 永州市 祁阳县",26.586,111.847],["湖南省 永州市 蓝山县",25.376,112.203],["湖南省 永州市 道县",25.533,111.607],["湖南省 永州市 零陵区",26.228,111.638],["湖南省 湘潭市",27.836,112.95],["湖南省 湘潭市 岳塘区",27.878,112.976],["湖南省 湘潭市 湖南湘潭高新技术产业园区",27.836,112.95],["湖南省 湘潭市 湘乡市",27.74,112.541],["湖南省 湘潭市 湘潭九华示范区",27.785,112.958],["湖南省 湘潭市 湘潭县",27.785,112.958],["湖南省 湘潭市 湘潭昭山示范区",27.785,112.958],["湖南省 湘潭市 雨湖区",27.862,112.913],["湖南省 湘潭市 韶山市",27.921,112.533],["湖南省 湘西土家族苗族自治州",28.317,109.746],["湖南省 湘西土家族苗族自治州 保靖县",28.706,109.666],["湖南省 湘西土家族苗族自治州 凤凰县",27.954,109.606],["湖南省 湘西土家族苗族自治州 古丈县",28.623,109.958],["湖南省 湘西土家族苗族自治州 吉首市",28.267,109.704],["湖南省 湘西土家族苗族自治州 永顺县",28.986,109.864],["湖南省 湘西土家族苗族自治州 泸溪县",28.222,110.227],["湖南省 湘西土家族苗族自治州 湖南永顺经济开发区",28.986,109.864],["湖南省 湘西土家族苗族自治州 花垣县",28.578,109.489],["湖南省 湘西土家族苗族自治州 龙山县",29.464,109.45],["湖南省 益阳市",28.56,112.362],["湖南省 益阳市 南县",29.367,112.403],["湖南省 益阳市 安化县",28.38,111.219],["湖南省 益阳市 桃江县",28.524,112.163],["湖南省 益阳市 沅江市",28.85,112.361],["湖南省 益阳市 湖南益阳高新技术产业园区",28.819,112.362],["湖南省 益阳市 益阳市大通湖管理区",29.218,112.54],["湖南省 益阳市 资阳区",28.597,112.33],["湖南省 益阳市 赫山区",28.585,112.381],["湖南省 衡阳市",26.9,112.578],["湖南省 衡阳市 南岳区",27.238,112.746],["湖南省 衡阳市 常宁市",26.427,112.406],["湖南省 衡阳市 湖南衡阳松木经济开发区",26.9,112.578],["湖南省 衡阳市 湖南衡阳高新技术产业园区",26.898,112.56],["湖南省 衡阳市 珠晖区",26.9,112.627],["湖南省 衡阳市 石鼓区",26.949,112.605],["湖南省 衡阳市 祁东县",26.806,112.096],["湖南省 衡阳市 耒阳市",26.428,112.867],["湖南省 衡阳市 蒸湘区",26.918,112.573],["湖南省 衡阳市 衡东县",27.087,112.959],["湖南省 衡阳市 衡南县",26.745,112.684],["湖南省 衡阳市 衡山县",27.236,112.876],["湖南省 衡阳市 衡阳县",26.975,112.378],["湖南省 衡阳市 衡阳综合保税区",26.975,112.378],["湖南省 衡阳市 雁峰区",26.847,112.62],["湖南省 邵阳市",27.245,111.474],["湖南省 邵阳市 北塔区",27.252,111.458],["湖南省 邵阳市 双清区",27.239,111.503],["湖南省 邵阳市 城步苗族自治县",26.396,110.329],["湖南省 邵阳市 大祥区",27.227,111.446],["湖南省 邵阳市 新宁县",26.44,110.863],["湖南省 邵阳市 新邵县",27.327,111.464],["湖南省 邵阳市 武冈市",26.733,110.638],["湖南省 邵阳市 洞口县",27.066,110.583],["湖南省 邵阳市 绥宁县",26.588,110.162],["湖南省 邵阳市 邵东市",27.265,111.75],["湖南省 邵阳市 邵阳县",26.997,111.281],["湖南省 邵阳市 隆回县",27.12,111.04],["湖南省 郴州市",25.777,113.021],["湖南省 郴州市 临武县",25.283,112.57],["湖南省 郴州市 北湖区",25.791,113.017],["湖南省 郴州市 嘉禾县",25.593,112.376],["湖南省 郴州市 安仁县",26.716,113.275],["湖南省 郴州市 宜章县",25.406,112.955],["湖南省 郴州市 桂东县",26.083,113.952],["湖南省 郴州市 桂阳县",25.76,112.741],["湖南省 郴州市 永兴县",26.133,113.123],["湖南省 郴州市 汝城县",25.556,113.692],["湖南省 郴州市 苏仙区",25.807,113.048],["湖南省 郴州市 资兴市",25.982,113.243],["湖南省 长沙市",28.235,112.945],["湖南省 长沙市 天心区",28.118,112.997],["湖南省 长沙市 宁乡市",28.284,112.558],["湖南省 长沙市 岳麓区",28.241,112.937],["湖南省 长沙市 开福区",28.261,112.993],["湖南省 长沙市 望城区",28.367,112.824],["湖南省 长沙市 浏阳市",28.17,113.649],["湖南省 长沙市 芙蓉区",28.192,113.039],["湖南省 长沙市 长沙县",28.252,113.088],["湖南省 长沙市 雨花区",28.142,113.042],["甘肃省 临夏回族自治州",35.61,103.25],["甘肃省 临夏回族自治州 东乡族自治县",28.254,116.61],["甘肃省 临夏回族自治州 临夏县",35.61,103.25],["甘肃省 临夏回族自治州 临夏市",35.61,103.25],["甘肃省 临夏回族自治州 和政县",35.431,103.358],["甘肃省 临夏回族自治州 广河县",35.494,103.582],["甘肃省 临夏回族自治州 康乐县",35.376,103.715],["甘肃省 临夏回族自治州 永靖县",35.963,103.293],["甘肃省 临夏回族自治州 积石山保安族东乡族撒拉族自治县",35.787,103.058],["甘肃省 兰州市",36.067,103.841],["甘肃省 兰州市 七里河区",36.072,103.792],["甘肃省 兰州市 兰州新区",36.666,103.659],["甘肃省 兰州市 城关区",36.063,103.831],["甘肃省 兰州市 安宁区",36.11,103.726],["甘肃省 兰州市 榆中县",35.849,104.12],["甘肃省 兰州市 永登县",36.742,103.267],["甘肃省 兰州市 皋兰县",36.338,103.953],["甘肃省 兰州市 红古区",36.352,102.865],["甘肃省 兰州市 西固区",36.094,103.635],["甘肃省 嘉峪关市",39.778,98.296],["甘肃省 天水市",34.587,105.731],["甘肃省 天水市 张家川回族自治县",34.995,106.211],["甘肃省 天水市 武山县",34.728,104.897],["甘肃省 天水市 清水县",34.754,106.144],["甘肃省 天水市 甘谷县",34.738,105.342],["甘肃省 天水市 秦安县",34.865,105.682],["甘肃省 天水市 秦州区",34.587,105.73],["甘肃省 天水市 麦积区",34.576,105.896],["甘肃省 定西市",35.587,104.632],["甘肃省 定西市 临洮县",35.401,103.866],["甘肃省 定西市 安定区",35.586,104.617],["甘肃省 定西市 岷县",34.444,104.043],["甘肃省 定西市 渭源县",35.142,104.222],["甘肃省 定西市 漳县",34.854,104.479],["甘肃省 定西市 通渭县",35.217,105.248],["甘肃省 定西市 陇西县",35.01,104.641],["甘肃省 平凉市",35.549,106.671],["甘肃省 平凉市 华亭市",35.224,106.659],["甘肃省 平凉市 崆峒区",35.549,106.681],["甘肃省 平凉市 崇信县",35.309,107.041],["甘肃省 平凉市 庄浪县",35.208,106.043],["甘肃省 平凉市 泾川县",35.339,107.375],["甘肃省 平凉市 灵台县",35.072,107.627],["甘肃省 平凉市 静宁县",35.528,105.738],["甘肃省 庆阳市",35.715,107.649],["甘肃省 庆阳市 华池县",36.468,107.996],["甘肃省 庆阳市 合水县",35.825,108.026],["甘肃省 庆阳市 宁县",35.508,107.935],["甘肃省 庆阳市 庆城县",36.022,107.888],["甘肃省 庆阳市 正宁县",35.498,108.366],["甘肃省 庆阳市 环县",36.574,107.314],["甘肃省 庆阳市 西峰区",35.737,107.657],["甘肃省 庆阳市 镇原县",35.683,107.208],["甘肃省 张掖市",38.932,100.456],["甘肃省 张掖市 临泽县",39.159,100.171],["甘肃省 张掖市 山丹县",38.79,101.096],["甘肃省 张掖市 民乐县",38.437,100.819],["甘肃省 张掖市 甘州区",38.935,100.485],["甘肃省 张掖市 肃南裕固族自治县",38.843,99.622],["甘肃省 张掖市 高台县",39.384,99.826],["甘肃省 武威市",37.934,102.645],["甘肃省 武威市 凉州区",37.934,102.649],["甘肃省 武威市 古浪县",37.476,102.904],["甘肃省 武威市 天祝藏族自治县",36.978,103.149],["甘肃省 武威市 民勤县",38.631,103.1],["甘肃省 甘南藏族自治州",34.989,102.918],["甘肃省 甘南藏族自治州 临潭县",34.699,103.361],["甘肃省 甘南藏族自治州 卓尼县",34.595,103.514],["甘肃省 甘南藏族自治州 合作市",35.006,102.918],["甘肃省 甘南藏族自治州 夏河县",35.208,102.529],["甘肃省 甘南藏族自治州 玛曲县",34.003,102.079],["甘肃省 甘南藏族自治州 碌曲县",34.597,102.494],["甘肃省 甘南藏族自治州 舟曲县",33.791,104.377],["甘肃省 甘南藏族自治州 迭部县",34.062,103.228],["甘肃省 白银市",36.551,104.144],["甘肃省 白银市 会宁县",35.699,105.06],["甘肃省 白银市 平川区",36.733,104.832],["甘肃省 白银市 景泰县",37.187,104.069],["甘肃省 白银市 白银区",36.541,104.155],["甘肃省 白银市 靖远县",36.577,104.683],["甘肃省 酒泉市",39.738,98.501],["甘肃省 酒泉市 敦煌市",40.148,94.669],["甘肃省 酒泉市 玉门市",40.298,97.052],["甘肃省 酒泉市 瓜州县",40.526,95.789],["甘肃省 酒泉市 肃北蒙古族自治县",39.518,94.884],["甘肃省 酒泉市 肃州区",39.751,98.514],["甘肃省 酒泉市 金塔县",39.99,98.908],["甘肃省 酒泉市 阿克塞哈萨克族自治县",39.64,94.347],["甘肃省 金昌市",38.526,102.195],["甘肃省 金昌市 永昌县",38.253,101.979],["甘肃省 金昌市 金川区",38.526,102.201],["甘肃省 陇南市",33.407,104.929],["甘肃省 陇南市 两当县",33.915,106.311],["甘肃省 陇南市 宕昌县",34.053,104.399],["甘肃省 陇南市 康县",33.335,105.615],["甘肃省 陇南市 徽县",33.775,106.094],["甘肃省 陇南市 成县",33.757,105.748],["甘肃省 陇南市 文县",32.95,104.69],["甘肃省 陇南市 武都区",33.398,104.933],["甘肃省 陇南市 礼县",34.195,105.184],["甘肃省 陇南市 西和县",34.017,105.308],["福建省 三明市",26.27,117.646],["福建省 三明市 三元区",26.24,117.614],["福建省 三明市 大田县",25.699,117.853],["福建省 三明市 宁化县",26.268,116.66],["福建省 三明市 将乐县",26.735,117.477],["福建省 三明市 尤溪县",26.176,118.197],["福建省 三明市 建宁县",26.837,116.853],["福建省 三明市 明溪县",26.362,117.209],["福建省 三明市 梅列区",26.277,117.653],["福建省 三明市 永安市",25.948,117.371],["福建省 三明市 沙县",26.403,117.799],["福建省 三明市 泰宁县",26.906,117.183],["福建省 三明市 清流县",26.183,116.824],["福建省 南平市",26.648,118.184],["福建省 南平市 光泽县",27.547,117.34],["福建省 南平市 延平区",26.644,118.188],["福建省 南平市 建瓯市",27.029,118.311],["福建省 南平市 建阳区",27.338,118.128],["福建省 南平市 政和县",27.372,118.864],["福建省 南平市 松溪县",27.533,118.791],["福建省 南平市 武夷山市",27.763,118.042],["福建省 南平市 浦城县",27.923,118.547],["福建省 南平市 邵武市",27.346,117.499],["福建省 南平市 顺昌县",26.799,117.817],["福建省 厦门市",24.485,118.096],["福建省 厦门市 同安区",24.729,118.159],["福建省 厦门市 思明区",24.452,118.088],["福建省 厦门市 海沧区",24.49,118.04],["福建省 厦门市 湖里区",24.518,118.154],["福建省 厦门市 翔安区",24.624,118.255],["福建省 厦门市 集美区",24.582,118.103],["福建省 宁德市",26.672,119.555],["福建省 宁德市 古田县",26.583,118.753],["福建省 宁德市 周宁县",27.11,119.346],["福建省 宁德市 寿宁县",27.467,119.511],["福建省 宁德市 屏南县",26.914,118.993],["福建省 宁德市 柘荣县",27.24,119.907],["福建省 宁德市 福安市",27.094,119.654],["福建省 宁德市 福鼎市",27.331,120.223],["福建省 宁德市 蕉城区",26.667,119.533],["福建省 宁德市 霞浦县",26.891,120.011],["福建省 泉州市",24.88,118.682],["福建省 泉州市 丰泽区",24.895,118.62],["福建省 泉州市 南安市",24.966,118.393],["福建省 泉州市 安溪县",25.062,118.192],["福建省 泉州市 德化县",25.497,118.248],["福建省 泉州市 惠安县",25.037,118.803],["福建省 泉州市 晋江市",24.788,118.558],["福建省 泉州市 永春县",25.328,118.3],["福建省 泉州市 泉港区",25.14,118.922],["福建省 泉州市 洛江区",24.946,118.677],["福建省 泉州市 石狮市",24.738,118.655],["福建省 泉州市 金门县",24.44,118.33],["福建省 泉州市 鲤城区",24.913,118.593],["福建省 漳州市",24.519,117.654],["福建省 漳州市 东山县",23.707,117.437],["福建省 漳州市 云霄县",23.964,117.346],["福建省 漳州市 华安县",25.01,117.541],["福建省 漳州市 南靖县",24.521,117.363],["福建省 漳州市 平和县",24.368,117.323],["福建省 漳州市 漳浦县",24.123,117.62],["福建省 漳州市 芗城区",24.516,117.661],["福建省 漳州市 诏安县",23.717,117.183],["福建省 漳州市 长泰县",24.631,117.766],["福建省 漳州市 龙文区",24.51,117.716],["福建省 漳州市 龙海市",24.453,117.824],["福建省 福州市",26.08,119.303],["福建省 福州市 仓山区",26.053,119.28],["福建省 福州市 台江区",26.059,119.321],["福建省 福州市 平潭县",25.505,119.797],["福建省 福州市 晋安区",26.087,119.335],["福建省 福州市 永泰县",25.873,118.938],["福建省 福州市 福清市",25.726,119.39],["福建省 福州市 罗源县",26.495,119.556],["福建省 福州市 连江县",26.204,119.546],["福建省 福州市 长乐区",25.969,119.529],["福建省 福州市 闽侯县",26.156,119.138],["福建省 福州市 闽清县",26.227,118.87],["福建省 福州市 马尾区",26.005,119.446],["福建省 福州市 鼓楼区",26.088,119.31],["福建省 莆田市",25.46,119.015],["福建省 莆田市 仙游县",25.368,118.698],["福建省 莆田市 城厢区",25.424,119.002],["福建省 莆田市 涵江区",25.464,119.123],["福建省 莆田市 秀屿区",25.324,119.112],["福建省 莆田市 荔城区",25.44,119.019],["福建省 龙岩市",25.081,117.023],["福建省 龙岩市 上杭县",25.056,116.426],["福建省 龙岩市 新罗区",25.104,117.044],["福建省 龙岩市 武平县",25.101,116.108],["福建省 龙岩市 永定区",24.73,116.739],["福建省 龙岩市 漳平市",25.296,117.427],["福建省 龙岩市 连城县",25.716,116.76],["福建省 龙岩市 长汀县",25.839,116.364],["西藏自治区 山南市",29.243,91.779],["西藏自治区 山南市 乃东区",29.234,91.779],["西藏自治区 山南市 加查县",29.146,92.6],["西藏自治区 山南市 扎囊县",29.251,91.344],["西藏自治区 山南市 措美县",28.444,91.44],["西藏自治区 山南市 曲松县",29.068,92.21],["西藏自治区 山南市 桑日县",29.265,92.022],["西藏自治区 山南市 洛扎县",28.392,90.866],["西藏自治区 山南市 浪卡子县",28.974,90.405],["西藏自治区 山南市 琼结县",29.031,91.69],["西藏自治区 山南市 贡嘎县",29.296,90.991],["西藏自治区 山南市 错那县",27.997,91.964],["西藏自治区 山南市 隆子县",28.414,92.469],["西藏自治区 拉萨市",29.65,91.121],["西藏自治区 拉萨市 城关区",29.658,91.145],["西藏自治区 拉萨市 堆龙德庆区",29.652,91.01],["西藏自治区 拉萨市 墨竹工卡县",29.84,91.737],["西藏自治区 拉萨市 尼木县",29.438,90.171],["西藏自治区 拉萨市 当雄县",30.479,91.107],["西藏自治区 拉萨市 拉萨经济技术开发区",29.645,91.028],["西藏自治区 拉萨市 曲水县",29.359,90.75],["西藏自治区 拉萨市 林周县",29.899,91.27],["西藏自治区 拉萨市 格尔木藏青工业园区",36.412,94.933],["西藏自治区 拉萨市 西藏文化旅游创意园区",29.621,91.148],["西藏自治区 拉萨市 达孜区",29.675,91.356],["西藏自治区 拉萨市 达孜工业园区",29.674,91.34],["西藏自治区 日喀则市",29.276,88.894],["西藏自治区 日喀则市 亚东县",27.491,88.913],["西藏自治区 日喀则市 仁布县",29.237,89.849],["西藏自治区 日喀则市 仲巴县",29.776,84.038],["西藏自治区 日喀则市 南木林县",29.688,89.106],["西藏自治区 日喀则市 吉隆县",28.859,85.304],["西藏自治区 日喀则市 定日县",28.664,87.13],["西藏自治区 日喀则市 定结县",28.37,87.772],["西藏自治区 日喀则市 岗巴县",28.28,88.527],["西藏自治区 日喀则市 康马县",28.561,89.688],["西藏自治区 日喀则市 拉孜县",29.088,87.644],["西藏自治区 日喀则市 昂仁县",29.301,87.242],["西藏自治区 日喀则市 桑珠孜区",29.256,88.903],["西藏自治区 日喀则市 江孜县",28.918,89.612],["西藏自治区 日喀则市 白朗县",29.112,89.269],["西藏自治区 日喀则市 聂拉木县",28.161,85.989],["西藏自治区 日喀则市 萨嘎县",29.335,85.24],["西藏自治区 日喀则市 萨迦县",28.905,88.028],["西藏自治区 日喀则市 谢通门县",29.438,88.268],["西藏自治区 昌都市",31.147,97.18],["西藏自治区 昌都市 丁青县",31.418,95.603],["西藏自治区 昌都市 八宿县",30.059,96.924],["西藏自治区 昌都市 卡若区",31.144,97.187],["西藏自治区 昌都市 察雅县",30.66,97.575],["西藏自治区 昌都市 左贡县",29.677,97.847],["西藏自治区 昌都市 江达县",31.505,98.225],["西藏自治区 昌都市 洛隆县",30.747,95.831],["西藏自治区 昌都市 类乌齐县",31.218,96.607],["西藏自治区 昌都市 芒康县",29.686,98.6],["西藏自治区 昌都市 贡觉县",30.866,98.277],["西藏自治区 昌都市 边坝县",30.94,94.714],["西藏自治区 林芝市",29.654,94.368],["西藏自治区 林芝市 墨脱县",29.331,95.339],["西藏自治区 林芝市 察隅县",28.667,97.473],["西藏自治区 林芝市 工布江达县",29.891,93.252],["西藏自治区 林芝市 巴宜区",29.642,94.368],["西藏自治区 林芝市 朗县",29.052,93.081],["西藏自治区 林芝市 波密县",29.865,95.774],["西藏自治区 林芝市 米林县",29.221,94.22],["西藏自治区 那曲市",31.482,92.057],["西藏自治区 那曲市 双湖县",33.194,88.843],["西藏自治区 那曲市 嘉黎县",30.647,93.239],["西藏自治区 那曲市 安多县",32.271,91.689],["西藏自治区 那曲市 尼玛县",31.791,87.243],["西藏自治区 那曲市 巴青县",31.925,94.06],["西藏自治区 那曲市 比如县",31.486,93.686],["西藏自治区 那曲市 班戈县",31.399,90.017],["西藏自治区 那曲市 申扎县",30.936,88.716],["西藏自治区 那曲市 索县",31.892,93.792],["西藏自治区 那曲市 聂荣县",32.114,92.309],["西藏自治区 那曲市 色尼区",31.476,92.06],["西藏自治区 阿里地区",32.507,80.113],["西藏自治区 阿里地区 噶尔县",32.497,80.103],["西藏自治区 阿里地区 措勤县",31.023,85.166],["西藏自治区 阿里地区 改则县",32.308,84.069],["西藏自治区 阿里地区 日土县",33.387,79.739],["西藏自治区 阿里地区 普兰县",30.3,81.183],["西藏自治区 阿里地区 札达县",31.485,79.809],["西藏自治区 阿里地区 革吉县",32.393,81.152],["贵州省 六盘水市",26.599,104.838],["贵州省 六盘水市 六枝特区",26.219,105.483],["贵州省 六盘水市 水城县",26.554,104.965],["贵州省 六盘水市 盘州市",25.716,104.479],["贵州省 六盘水市 钟山区",26.581,104.851],["贵州省 安顺市",26.259,105.954],["贵州省 安顺市 关岭布依族苗族自治县",25.95,105.625],["贵州省 安顺市 平坝区",26.411,106.264],["贵州省 安顺市 普定县",26.308,105.748],["贵州省 安顺市 紫云苗族布依族自治县",25.757,106.09],["贵州省 安顺市 西秀区",26.251,105.972],["贵州省 安顺市 镇宁布依族苗族自治县",26.064,105.777],["贵州省 毕节市",27.29,105.299],["贵州省 毕节市 七星关区",27.304,105.312],["贵州省 毕节市 大方县",27.147,105.618],["贵州省 毕节市 威宁彝族回族苗族自治县",26.879,104.259],["贵州省 毕节市 纳雍县",26.784,105.389],["贵州省 毕节市 织金县",26.669,105.778],["贵州省 毕节市 赫章县",27.129,104.734],["贵州省 毕节市 金沙县",27.465,106.226],["贵州省 毕节市 黔西县",27.014,106.039],["贵州省 贵阳市",26.653,106.637],["贵州省 贵阳市 乌当区",26.637,106.758],["贵州省 贵阳市 云岩区",26.61,106.731],["贵州省 贵阳市 修文县",26.845,106.598],["贵州省 贵阳市 南明区",26.574,106.721],["贵州省 贵阳市 开阳县",27.064,106.972],["贵州省 贵阳市 息烽县",27.096,106.748],["贵州省 贵阳市 清镇市",26.562,106.478],["贵州省 贵阳市 白云区",26.684,106.63],["贵州省 贵阳市 花溪区",26.416,106.676],["贵州省 贵阳市 观山湖区",26.624,106.61],["贵州省 遵义市",27.732,106.933],["贵州省 遵义市 习水县",28.339,106.203],["贵州省 遵义市 仁怀市",27.798,106.408],["贵州省 遵义市 余庆县",27.221,107.911],["贵州省 遵义市 凤冈县",27.961,107.724],["贵州省 遵义市 务川仡佬族苗族自治县",28.569,107.905],["贵州省 遵义市 播州区",27.543,106.837],["贵州省 遵义市 桐梓县",28.139,106.832],["贵州省 遵义市 正安县",28.559,107.461],["贵州省 遵义市 汇川区",27.756,106.94],["贵州省 遵义市 湄潭县",27.754,107.473],["贵州省 遵义市 红花岗区",27.651,106.9],["贵州省 遵义市 绥阳县",27.953,107.197],["贵州省 遵义市 赤水市",28.596,105.703],["贵州省 遵义市 道真仡佬族苗族自治县",28.869,107.619],["贵州省 铜仁市",27.738,109.196],["贵州省 铜仁市 万山区",27.525,109.22],["贵州省 铜仁市 印江土家族苗族自治县",28.0,108.417],["贵州省 铜仁市 德江县",28.27,108.126],["贵州省 铜仁市 思南县",27.945,108.259],["贵州省 铜仁市 松桃苗族自治县",28.16,109.209],["贵州省 铜仁市 江口县",27.706,108.845],["贵州省 铜仁市 沿河土家族自治县",28.57,108.51],["贵州省 铜仁市 玉屏侗族自治县",27.249,108.921],["贵州省 铜仁市 石阡县",27.52,108.23],["贵州省 铜仁市 碧江区",27.697,109.187],["贵州省 黔东南苗族侗族自治州",26.59,107.989],["贵州省 黔东南苗族侗族自治州 三穗县",26.959,108.682],["贵州省 黔东南苗族侗族自治州 丹寨县",26.204,107.796],["贵州省 黔东南苗族侗族自治州 从江县",25.76,108.912],["贵州省 黔东南苗族侗族自治州 凯里市",26.573,107.987],["贵州省 黔东南苗族侗族自治州 剑河县",26.734,108.448],["贵州省 黔东南苗族侗族自治州 台江县",26.672,108.329],["贵州省 黔东南苗族侗族自治州 天柱县",26.916,109.214],["贵州省 黔东南苗族侗族自治州 岑巩县",27.18,108.822],["贵州省 黔东南苗族侗族自治州 施秉县",27.04,108.13],["贵州省 黔东南苗族侗族自治州 榕江县",25.938,108.528],["贵州省 黔东南苗族侗族自治州 锦屏县",26.683,109.207],["贵州省 黔东南苗族侗族自治州 镇远县",27.055,108.437],["贵州省 黔东南苗族侗族自治州 雷山县",26.384,108.085],["贵州省 黔东南苗族侗族自治州 麻江县",26.497,107.596],["贵州省 黔东南苗族侗族自治州 黄平县",26.911,107.924],["贵州省 黔东南苗族侗族自治州 黎平县",26.237,109.144],["贵州省 黔南布依族苗族自治州",26.261,107.528],["贵州省 黔南布依族苗族自治州 三都水族自治县",25.989,107.876],["贵州省 黔南布依族苗族自治州 平塘县",25.828,107.33],["贵州省 黔南布依族苗族自治州 惠水县",26.138,106.663],["贵州省 黔南布依族苗族自治州 独山县",25.828,107.551],["贵州省 黔南布依族苗族自治州 瓮安县",27.084,107.478],["贵州省 黔南布依族苗族自治州 福泉市",26.693,107.526],["贵州省 黔南布依族苗族自治州 罗甸县",25.431,106.759],["贵州省 黔南布依族苗族自治州 荔波县",25.417,107.893],["贵州省 黔南布依族苗族自治州 贵定县",26.591,107.241],["贵州省 黔南布依族苗族自治州 都匀市",26.266,107.525],["贵州省 黔南布依族苗族自治州 长顺县",26.028,106.458],["贵州省 黔南布依族苗族自治州 龙里县",26.459,106.987],["贵州省 黔西南布依族苗族自治州",27.014,106.039],["贵州省 黔西南布依族苗族自治州 兴义市",25.098,104.902],["贵州省 黔西南布依族苗族自治州 兴仁市",25.441,105.193],["贵州省 黔西南布依族苗族自治州 册亨县",24.99,105.819],["贵州省 黔西南布依族苗族自治州 安龙县",25.104,105.45],["贵州省 黔西南布依族苗族自治州 普安县",25.79,104.96],["贵州省 黔西南布依族苗族自治州 晴隆县",25.841,105.225],["贵州省 黔西南布依族苗族自治州 望谟县",25.184,106.106],["贵州省 黔西南布依族苗族自治州 贞丰县",25.392,105.657],["辽宁省 丹东市",40.006,124.362],["辽宁省 丹东市 东港市",39.868,124.16],["辽宁省 丹东市 元宝区",40.142,124.403],["辽宁省 丹东市 凤城市",40.459,124.072],["辽宁省 丹东市 宽甸满族自治县",40.738,124.79],["辽宁省 丹东市 振兴区",40.061,124.326],["辽宁省 丹东市 振安区",40.165,124.434],["辽宁省 大连市",38.919,121.622],["辽宁省 大连市 中山区",38.925,121.652],["辽宁省 大连市 庄河市",39.687,122.974],["辽宁省 大连市 旅顺口区",38.857,121.269],["辽宁省 大连市 普兰店区",39.398,121.946],["辽宁省 大连市 沙河口区",38.914,121.595],["辽宁省 大连市 瓦房店市",39.633,121.986],["辽宁省 大连市 甘井子区",38.958,121.532],["辽宁省 大连市 西岗区",38.92,121.619],["辽宁省 大连市 金州区",39.056,121.789],["辽宁省 大连市 长海县",39.278,122.595],["辽宁省 抚顺市",41.886,123.964],["辽宁省 抚顺市 东洲区",41.859,124.046],["辽宁省 抚顺市 抚顺县",41.887,123.922],["辽宁省 抚顺市 新宾满族自治县",41.74,125.046],["辽宁省 抚顺市 新抚区",41.868,123.92],["辽宁省 抚顺市 望花区",41.859,123.791],["辽宁省 抚顺市 清原满族自治县",42.107,124.93],["辽宁省 抚顺市 顺城区",41.889,123.951],["辽宁省 朝阳市",41.58,120.457],["辽宁省 朝阳市 凌源市",41.252,119.407],["辽宁省 朝阳市 北票市",41.806,120.778],["辽宁省 朝阳市 双塔区",41.572,120.46],["辽宁省 朝阳市 喀喇沁左翼蒙古族自治县",41.134,119.747],["辽宁省 朝阳市 建平县",41.409,119.649],["辽宁省 朝阳市 朝阳县",41.241,120.259],["辽宁省 朝阳市 龙城区",41.598,120.444],["辽宁省 本溪市",41.493,123.693],["辽宁省 本溪市 南芬区",41.107,123.751],["辽宁省 本溪市 平山区",41.302,123.775],["辽宁省 本溪市 明山区",41.315,123.823],["辽宁省 本溪市 本溪满族自治县",41.308,124.128],["辽宁省 本溪市 桓仁满族自治县",41.273,125.368],["辽宁省 本溪市 溪湖区",41.335,123.775],["辽宁省 沈阳市",41.684,123.471],["辽宁省 沈阳市 于洪区",41.8,123.315],["辽宁省 沈阳市 和平区",41.795,123.427],["辽宁省 沈阳市 大东区",41.811,123.476],["辽宁省 沈阳市 康平县",42.75,123.338],["辽宁省 沈阳市 新民市",42.007,122.875],["辽宁省 沈阳市 沈北新区",42.059,123.534],["辽宁省 沈阳市 沈河区",41.802,123.465],["辽宁省 沈阳市 法库县",42.51,123.415],["辽宁省 沈阳市 浑南区",41.721,123.456],["辽宁省 沈阳市 皇姑区",41.826,123.432],["辽宁省 沈阳市 苏家屯区",41.671,123.35],["辽宁省 沈阳市 辽中区",41.523,122.772],["辽宁省 沈阳市 铁西区",41.809,123.383],["辽宁省 盘锦市",41.126,122.077],["辽宁省 盘锦市 兴隆台区",41.164,122.076],["辽宁省 盘锦市 双台子区",41.206,122.046],["辽宁省 盘锦市 大洼区",41.008,122.089],["辽宁省 盘锦市 盘山县",41.248,122.004],["辽宁省 营口市",40.673,122.242],["辽宁省 营口市 大石桥市",40.651,122.515],["辽宁省 营口市 盖州市",40.406,122.356],["辽宁省 营口市 站前区",40.679,122.265],["辽宁省 营口市 老边区",40.686,122.386],["辽宁省 营口市 西市区",40.672,122.214],["辽宁省 营口市 鲅鱼圈区",40.232,122.128],["辽宁省 葫芦岛市",40.717,120.843],["辽宁省 葫芦岛市 兴城市",40.617,120.765],["辽宁省 葫芦岛市 南票区",41.113,120.756],["辽宁省 葫芦岛市 建昌县",40.83,119.844],["辽宁省 葫芦岛市 绥中县",40.332,120.35],["辽宁省 葫芦岛市 连山区",40.781,120.876],["辽宁省 葫芦岛市 龙港区",40.741,120.901],["辽宁省 辽阳市",41.274,123.243],["辽宁省 辽阳市 太子河区",41.259,123.188],["辽宁省 辽阳市 宏伟区",41.223,123.204],["辽宁省 辽阳市 弓长岭区",41.157,123.427],["辽宁省 辽阳市 文圣区",41.29,123.238],["辽宁省 辽阳市 灯塔市",41.432,123.345],["辽宁省 辽阳市 白塔区",41.276,123.181],["辽宁省 辽阳市 辽阳县",41.212,123.112],["辽宁省 铁岭市",42.23,123.732],["辽宁省 铁岭市 开原市",42.552,124.045],["辽宁省 铁岭市 昌图县",42.792,124.118],["辽宁省 铁岭市 清河区",42.552,124.166],["辽宁省 铁岭市 西丰县",42.744,124.734],["辽宁省 铁岭市 调兵山市",42.474,123.574],["辽宁省 铁岭市 铁岭县",42.229,123.735],["辽宁省 铁岭市 银州区",42.293,123.848],["辽宁省 锦州市",41.101,121.133],["辽宁省 锦州市 义县",41.539,121.246],["辽宁省 锦州市 凌河区",41.121,121.158],["辽宁省 锦州市 凌海市",41.166,121.363],["辽宁省 锦州市 北镇市",41.594,121.783],["辽宁省 锦州市 古塔区",41.123,121.135],["辽宁省 锦州市 太和区",41.115,121.11],["辽宁省 锦州市 黑山县",41.672,122.131],["辽宁省 阜新市",42.028,121.676],["辽宁省 阜新市 太平区",42.017,121.685],["辽宁省 阜新市 彰武县",42.393,122.545],["辽宁省 阜新市 新邱区",42.094,121.799],["辽宁省 阜新市 海州区",42.024,121.669],["辽宁省 阜新市 清河门区",41.789,121.422],["辽宁省 阜新市 细河区",42.032,121.686],["辽宁省 阜新市 阜新蒙古族自治县",42.071,121.764],["辽宁省 鞍山市",41.115,123.001],["辽宁省 鞍山市 千山区",41.081,122.968],["辽宁省 鞍山市 台安县",41.419,122.443],["辽宁省 鞍山市 岫岩满族自治县",40.296,123.288],["辽宁省 鞍山市 海城市",40.888,122.692],["辽宁省 鞍山市 立山区",41.156,123.035],["辽宁省 鞍山市 铁东区",41.096,122.997],["辽宁省 鞍山市 铁西区",41.125,122.975],["重庆市",29.569,106.558],["重庆市 万州区",30.814,108.416],["重庆市 丰都县",29.869,107.737],["重庆市 九龙坡区",29.508,106.518],["重庆市 云阳县",30.937,108.703],["重庆市 北碚区",29.811,106.402],["重庆市 南岸区",29.503,106.668],["重庆市 南川区",29.163,107.106],["重庆市 合川区",29.978,106.283],["重庆市 垫江县",30.333,107.34],["重庆市 城口县",31.953,108.672],["重庆市 大渡口区",29.49,106.489],["重庆市 大足区",29.223,106.298],["重庆市 奉节县",31.025,109.47],["重庆市 巫山县",31.081,109.886],["重庆市 巫溪县",31.405,109.576],["重庆市 巴南区",29.408,106.547],["重庆市 开州区",31.172,108.403],["重庆市 彭水苗族土家族自治县",29.299,108.173],["重庆市 忠县",30.305,108.045],["重庆市 梁平区",30.661,107.776],["重庆市 武隆区",29.331,107.766],["重庆市 永川区",29.569,106.558],["重庆市 江北区",29.613,106.58],["重庆市 江津区",29.296,106.266],["重庆市 沙坪坝区",29.547,106.464],["重庆市 涪陵区",29.709,107.396],["重庆市 渝中区",29.559,106.575],["重庆市 渝北区",29.724,106.638],["重庆市 潼南区",30.197,105.847],["重庆市 璧山区",29.573,106.242],["重庆市 石柱土家族自治县",30.006,108.12],["重庆市 秀山土家族苗族自治县",29.652,108.761],["重庆市 綦江区",29.227,106.372],["重庆市 荣昌区",29.411,105.601],["重庆市 酉阳土家族苗族自治县",29.652,108.761],["重庆市 铜梁区",29.856,106.083],["重庆市 长寿区",29.864,107.088],["重庆市 黔江区",29.539,108.778],["陕西省 咸阳市",34.335,108.715],["陕西省 咸阳市 三原县",34.623,108.947],["陕西省 咸阳市 乾县",34.534,108.245],["陕西省 咸阳市 兴平市",34.305,108.496],["陕西省 咸阳市 彬州市",35.05,108.085],["陕西省 咸阳市 旬邑县",35.118,108.34],["陕西省 咸阳市 杨陵区",34.278,108.092],["陕西省 咸阳市 武功县",34.266,108.207],["陕西省 咸阳市 永寿县",34.698,108.148],["陕西省 咸阳市 泾阳县",34.533,108.849],["陕西省 咸阳市 淳化县",34.805,108.587],["陕西省 咸阳市 渭城区",34.368,108.743],["陕西省 咸阳市 礼泉县",34.487,108.432],["陕西省 咸阳市 秦都区",34.335,108.712],["陕西省 咸阳市 长武县",35.212,107.806],["陕西省 商洛市",33.879,109.924],["陕西省 商洛市 丹凤县",33.702,110.334],["陕西省 商洛市 商南县",33.538,110.888],["陕西省 商洛市 商州区",33.869,109.947],["陕西省 商洛市 山阳县",33.538,109.889],["陕西省 商洛市 柞水县",33.692,109.121],["陕西省 商洛市 洛南县",34.097,110.154],["陕西省 商洛市 镇安县",33.429,109.16],["陕西省 安康市",32.691,109.036],["陕西省 安康市 宁陕县",33.317,108.321],["陕西省 安康市 岚皋县",32.313,108.909],["陕西省 安康市 平利县",32.395,109.369],["陕西省 安康市 旬阳县",32.84,109.372],["陕西省 安康市 汉滨区",32.701,109.034],["陕西省 安康市 汉阴县",32.899,108.516],["陕西省 安康市 白河县",32.815,110.12],["陕西省 安康市 石泉县",33.045,108.254],["陕西省 安康市 紫阳县",32.526,108.542],["陕西省 安康市 镇坪县",31.89,109.533],["陕西省 宝鸡市",34.369,107.245],["陕西省 宝鸡市 凤县",33.917,106.523],["陕西省 宝鸡市 凤翔县",34.528,107.407],["陕西省 宝鸡市 千阳县",34.649,107.139],["陕西省 宝鸡市 太白县",34.064,107.326],["陕西省 宝鸡市 岐山县",34.45,107.627],["陕西省 宝鸡市 扶风县",34.381,107.906],["陕西省 宝鸡市 渭滨区",34.377,107.156],["陕西省 宝鸡市 眉县",34.28,107.756],["陕西省 宝鸡市 金台区",34.382,107.153],["陕西省 宝鸡市 陇县",34.899,106.871],["陕西省 宝鸡市 陈仓区",34.361,107.393],["陕西省 宝鸡市 麟游县",34.684,107.8],["陕西省 延安市",36.591,109.497],["陕西省 延安市 吴起县",36.933,108.183],["陕西省 延安市 子长市",37.149,109.681],["陕西省 延安市 安塞区",36.87,109.335],["陕西省 延安市 宜川县",36.056,110.175],["陕西省 延安市 宝塔区",36.597,109.5],["陕西省 延安市 富县",35.993,109.387],["陕西省 延安市 延川县",36.884,110.201],["陕西省 延安市 延长县",36.585,110.018],["陕西省 延安市 志丹县",36.828,108.776],["陕西省 延安市 洛川县",35.768,109.438],["陕西省 延安市 甘泉县",36.283,109.358],["陕西省 延安市 黄陵县",35.585,109.27],["陕西省 延安市 黄龙县",35.59,109.847],["陕西省 榆林市",38.291,109.742],["陕西省 榆林市 佳县",38.026,110.497],["陕西省 榆林市 吴堡县",37.458,110.746],["陕西省 榆林市 子洲县",37.617,110.042],["陕西省 榆林市 定边县",37.6,107.608],["陕西省 榆林市 府谷县",39.034,111.074],["陕西省 榆林市 榆阳区",38.282,109.728],["陕西省 榆林市 横山区",37.969,109.3],["陕西省 榆林市 清涧县",37.095,110.128],["陕西省 榆林市 神木市",38.849,110.505],["陕西省 榆林市 米脂县",37.761,110.19],["陕西省 榆林市 绥德县",37.509,110.269],["陕西省 榆林市 靖边县",37.605,108.801],["陕西省 汉中市",33.074,107.029],["陕西省 汉中市 佛坪县",33.531,107.997],["陕西省 汉中市 勉县",33.16,106.679],["陕西省 汉中市 南郑区",33.006,106.942],["陕西省 汉中市 城固县",33.162,107.341],["陕西省 汉中市 宁强县",32.835,106.265],["陕西省 汉中市 汉台区",33.074,107.038],["陕西省 汉中市 洋县",33.229,107.552],["陕西省 汉中市 留坝县",33.624,106.927],["陕西省 汉中市 略阳县",33.333,106.164],["陕西省 汉中市 西乡县",32.989,107.773],["陕西省 汉中市 镇巴县",32.543,107.901],["陕西省 渭南市",34.506,109.517],["陕西省 渭南市 临渭区",34.504,109.499],["陕西省 渭南市 华州区",34.519,109.778],["陕西省 渭南市 华阴市",34.572,110.099],["陕西省 渭南市 合阳县",35.244,110.155],["陕西省 渭南市 大荔县",34.802,109.948],["陕西省 渭南市 富平县",34.757,109.186],["陕西省 渭南市 潼关县",34.55,110.253],["陕西省 渭南市 澄城县",35.197,109.938],["陕西省 渭南市 白水县",35.183,109.598],["陕西省 渭南市 蒲城县",34.961,109.592],["陕西省 渭南市 韩城市",35.482,110.45],["陕西省 西安市",34.347,108.946],["陕西省 西安市 临潼区",34.373,109.22],["陕西省 西安市 周至县",34.169,108.228],["陕西省 西安市 新城区",34.273,108.967],["陕西省 西安市 未央区",34.299,108.953],["陕西省 西安市 灞桥区",34.279,109.071],["陕西省 西安市 碑林区",34.236,108.94],["陕西省 西安市 莲湖区",34.271,108.95],["陕西省 西安市 蓝田县",34.158,109.329],["陕西省 西安市 鄠邑区",34.115,108.611],["陕西省 西安市 长安区",34.163,108.914],["陕西省 西安市 阎良区",34.668,109.232],["陕西省 西安市 雁塔区",34.221,108.951],["陕西省 西安市 高陵区",34.541,109.094],["陕西省 铜川市",34.903,108.952],["陕西省 铜川市 印台区",35.121,109.106],["陕西省 铜川市 宜君县",35.405,109.124],["陕西省 铜川市 王益区",35.075,109.081],["陕西省 铜川市 耀州区",34.916,108.986],["青海省 果洛藏族自治州",34.477,100.252],["青海省 果洛藏族自治州 久治县",33.435,101.489],["青海省 果洛藏族自治州 玛多县",34.921,98.216],["青海省 果洛藏族自治州 玛沁县",34.484,100.246],["青海省 果洛藏族自治州 班玛县",32.939,100.744],["青海省 果洛藏族自治州 甘德县",33.975,99.908],["青海省 果洛藏族自治州 达日县",33.755,99.658],["青海省 海东市",36.509,102.11],["青海省 海东市 乐都区",36.488,102.409],["青海省 海东市 互助土族自治县",36.85,101.965],["青海省 海东市 化隆回族自治县",36.101,102.27],["青海省 海东市 平安区",36.507,102.114],["青海省 海东市 循化撒拉族自治县",35.857,102.495],["青海省 海东市 民和回族土族自治县",36.326,102.836],["青海省 海北藏族自治州",36.961,100.907],["青海省 海北藏族自治州 刚察县",37.327,100.154],["青海省 海北藏族自治州 海晏县",36.902,101.001],["青海省 海北藏族自治州 祁连县",38.183,100.26],["青海省 海北藏族自治州 门源回族自治县",37.382,101.628],["青海省 海南藏族自治州",36.292,100.627],["青海省 海南藏族自治州 共和县",36.289,100.627],["青海省 海南藏族自治州 兴海县",35.595,99.994],["青海省 海南藏族自治州 同德县",35.26,100.585],["青海省 海南藏族自治州 贵南县",35.592,100.754],["青海省 海南藏族自治州 贵德县",36.046,101.44],["青海省 海西蒙古族藏族自治州",37.383,97.376],["青海省 海西蒙古族藏族自治州 乌兰县",36.936,98.487],["青海省 海西蒙古族藏族自治州 大柴旦行政委员会",37.859,95.372],["青海省 海西蒙古族藏族自治州 天峻县",37.307,99.029],["青海省 海西蒙古族藏族自治州 德令哈市",37.375,97.367],["青海省 海西蒙古族藏族自治州 格尔木市",36.412,94.933],["青海省 海西蒙古族藏族自治州 茫崖市",38.262,90.88],["青海省 海西蒙古族藏族自治州 都兰县",36.308,98.103],["青海省 玉树藏族自治州",33.011,97.013],["青海省 玉树藏族自治州 囊谦县",32.209,96.487],["青海省 玉树藏族自治州 曲麻莱县",34.132,95.804],["青海省 玉树藏族自治州 杂多县",32.899,95.307],["青海省 玉树藏族自治州 治多县",33.858,95.62],["青海省 玉树藏族自治州 玉树市",33.0,97.015],["青海省 玉树藏族自治州 称多县",33.374,97.115],["青海省 西宁市",36.623,101.784],["青海省 西宁市 城东区",36.606,101.81],["青海省 西宁市 城中区",36.629,101.79],["青海省 西宁市 城北区",36.656,101.772],["青海省 西宁市 城西区",36.634,101.772],["青海省 西宁市 大通回族土族自治县",36.933,101.693],["青海省 西宁市 湟中县",36.507,101.579],["青海省 西宁市 湟源县",36.689,101.262],["青海省 黄南藏族自治州",35.526,102.022],["青海省 黄南藏族自治州 同仁县",35.522,102.025],["青海省 黄南藏族自治州 尖扎县",35.944,102.038],["青海省 黄南藏族自治州 河南蒙古族自治县",34.74,101.622],["青海省 黄南藏族自治州 泽库县",35.042,101.474],["黑龙江省 七台河市",45.776,131.012],["黑龙江省 七台河市 勃利县",45.761,130.599],["黑龙江省 七台河市 新兴区",45.822,130.938],["黑龙江省 七台河市 桃山区",45.772,131.026],["黑龙江省 七台河市 茄子河区",45.791,131.074],["黑龙江省 伊春市",47.733,128.848],["黑龙江省 伊春市 丰林县",48.21,129.026],["黑龙江省 伊春市 乌翠区",47.733,128.848],["黑龙江省 伊春市 伊美区",47.733,128.848],["黑龙江省 伊春市 南岔县",47.144,129.29],["黑龙江省 伊春市 友好区",47.846,128.843],["黑龙江省 伊春市 嘉荫县",48.895,130.411],["黑龙江省 伊春市 大箐山县",46.955,129.007],["黑龙江省 伊春市 汤旺县",47.669,129.044],["黑龙江省 伊春市 金林区",47.733,128.848],["黑龙江省 伊春市 铁力市",46.993,128.038],["黑龙江省 佳木斯市",46.806,130.327],["黑龙江省 佳木斯市 东风区",46.828,130.411],["黑龙江省 佳木斯市 前进区",46.82,130.382],["黑龙江省 佳木斯市 同江市",47.648,132.518],["黑龙江省 佳木斯市 向阳区",46.814,130.373],["黑龙江省 佳木斯市 富锦市",47.256,132.045],["黑龙江省 佳木斯市 抚远市",48.371,134.314],["黑龙江省 佳木斯市 桦南县",46.245,130.56],["黑龙江省 佳木斯市 桦川县",47.029,130.726],["黑龙江省 佳木斯市 汤原县",46.735,129.912],["黑龙江省 佳木斯市 郊区",46.816,130.333],["黑龙江省 双鸭山市",46.653,131.165],["黑龙江省 双鸭山市 友谊县",46.773,131.815],["黑龙江省 双鸭山市 四方台区",46.602,131.346],["黑龙江省 双鸭山市 宝山区",46.584,131.407],["黑龙江省 双鸭山市 宝清县",46.333,132.204],["黑龙江省 双鸭山市 尖山区",46.653,131.165],["黑龙江省 双鸭山市 岭东区",46.465,131.164],["黑龙江省 双鸭山市 集贤县",46.735,131.147],["黑龙江省 双鸭山市 饶河县",46.804,134.02],["黑龙江省 哈尔滨市",45.809,126.542],["黑龙江省 哈尔滨市 五常市",44.938,127.174],["黑龙江省 哈尔滨市 依兰县",46.331,129.575],["黑龙江省 哈尔滨市 南岗区",45.766,126.676],["黑龙江省 哈尔滨市 双城区",45.388,126.32],["黑龙江省 哈尔滨市 呼兰区",45.895,126.594],["黑龙江省 哈尔滨市 宾县",45.752,127.473],["黑龙江省 哈尔滨市 尚志市",45.215,128.015],["黑龙江省 哈尔滨市 巴彦县",46.091,127.411],["黑龙江省 哈尔滨市 平房区",45.604,126.644],["黑龙江省 哈尔滨市 延寿县",45.458,128.339],["黑龙江省 哈尔滨市 方正县",45.858,128.836],["黑龙江省 哈尔滨市 木兰县",45.957,128.05],["黑龙江省 哈尔滨市 松北区",45.809,126.516],["黑龙江省 哈尔滨市 通河县",45.996,128.752],["黑龙江省 哈尔滨市 道外区",45.798,126.656],["黑龙江省 哈尔滨市 道里区",45.762,126.623],["黑龙江省 哈尔滨市 阿城区",45.554,126.964],["黑龙江省 哈尔滨市 香坊区",45.714,126.67],["黑龙江省 大兴安岭地区",50.42,124.153],["黑龙江省 大兴安岭地区 加格达奇区",50.42,124.153],["黑龙江省 大兴安岭地区 呼中区",52.037,123.581],["黑龙江省 大兴安岭地区 呼玛县",51.731,126.66],["黑龙江省 大兴安岭地区 塔河县",52.34,124.717],["黑龙江省 大兴安岭地区 新林区",51.801,124.539],["黑龙江省 大兴安岭地区 松岭区",50.42,124.153],["黑龙江省 大兴安岭地区 漠河市",52.978,122.545],["黑龙江省 大庆市",46.594,125.109],["黑龙江省 大庆市 大同区",46.046,124.819],["黑龙江省 大庆市 大庆高新技术产业开发区",46.581,125.158],["黑龙江省 大庆市 杜尔伯特蒙古族自治县",46.869,124.449],["黑龙江省 大庆市 林甸县",47.177,124.87],["黑龙江省 大庆市 红岗区",46.404,124.897],["黑龙江省 大庆市 肇州县",45.705,125.275],["黑龙江省 大庆市 肇源县",45.524,125.085],["黑龙江省 大庆市 萨尔图区",46.639,125.134],["黑龙江省 大庆市 让胡路区",46.658,124.878],["黑龙江省 大庆市 龙凤区",46.568,125.14],["黑龙江省 牡丹江市",44.556,129.64],["黑龙江省 牡丹江市 东宁市",44.096,131.132],["黑龙江省 牡丹江市 东安区",44.587,129.633],["黑龙江省 牡丹江市 宁安市",44.347,129.489],["黑龙江省 牡丹江市 林口县",45.284,130.288],["黑龙江省 牡丹江市 海林市",44.6,129.387],["黑龙江省 牡丹江市 爱民区",44.602,129.598],["黑龙江省 牡丹江市 牡丹江经济技术开发区",44.29,129.387],["黑龙江省 牡丹江市 穆棱市",44.925,130.531],["黑龙江省 牡丹江市 绥芬河市",44.418,131.157],["黑龙江省 牡丹江市 西安区",44.584,129.622],["黑龙江省 牡丹江市 阳明区",44.602,129.643],["黑龙江省 绥化市",46.66,126.975],["黑龙江省 绥化市 兰西县",46.258,126.295],["黑龙江省 绥化市 北林区",46.643,126.991],["黑龙江省 绥化市 安达市",46.426,125.349],["黑龙江省 绥化市 庆安县",46.886,127.515],["黑龙江省 绥化市 明水县",47.179,125.912],["黑龙江省 绥化市 望奎县",46.839,126.492],["黑龙江省 绥化市 海伦市",47.457,126.937],["黑龙江省 绥化市 绥棱县",47.243,127.121],["黑龙江省 绥化市 肇东市",46.057,125.969],["黑龙江省 绥化市 青冈县",46.711,126.1],["黑龙江省 鸡西市",45.301,130.976],["黑龙江省 鸡西市 城子河区",45.344,131.018],["黑龙江省 鸡西市 密山市",45.536,131.854],["黑龙江省 鸡西市 恒山区",45.217,130.911],["黑龙江省 鸡西市 梨树区",45.098,130.703],["黑龙江省 鸡西市 滴道区",45.354,130.851],["黑龙江省 鸡西市 虎林市",45.769,132.943],["黑龙江省 鸡西市 鸡东县",45.266,131.131],["黑龙江省 鸡西市 鸡冠区",45.31,130.988],["黑龙江省 鸡西市 麻山区",45.218,130.485],["黑龙江省 鹤岗市",47.356,130.304],["黑龙江省 鹤岗市 东山区",47.345,130.323],["黑龙江省 鹤岗市 兴安区",47.259,130.246],["黑龙江省 鹤岗市 兴山区",47.396,130.317],["黑龙江省 鹤岗市 南山区",47.321,130.294],["黑龙江省 鹤岗市 向阳区",47.349,130.3],["黑龙江省 鹤岗市 工农区",47.324,130.282],["黑龙江省 鹤岗市 绥滨县",47.295,131.859],["黑龙江省 鹤岗市 萝北县",47.583,130.835],["黑龙江省 黑河市",50.251,127.535],["黑龙江省 黑河市 五大连池市",48.523,126.212],["黑龙江省 黑河市 北安市",48.247,126.497],["黑龙江省 黑河市 嫩江市",49.191,125.228],["黑龙江省 黑河市 孙吴县",49.431,127.342],["黑龙江省 黑河市 爱辉区",50.258,127.507],["黑龙江省 黑河市 逊克县",49.569,128.486],["黑龙江省 齐齐哈尔市",47.36,123.925],["黑龙江省 齐齐哈尔市 依安县",47.899,125.312],["黑龙江省 齐齐哈尔市 克东县",48.048,126.255],["黑龙江省 齐齐哈尔市 克山县",48.043,125.881],["黑龙江省 齐齐哈尔市 富拉尔基区",47.216,123.637],["黑龙江省 齐齐哈尔市 富裕县",47.78,124.481],["黑龙江省 齐齐哈尔市 建华区",47.361,123.961],["黑龙江省 齐齐哈尔市 拜泉县",47.602,126.105],["黑龙江省 齐齐哈尔市 昂昂溪区",47.161,123.829],["黑龙江省 齐齐哈尔市 梅里斯达斡尔族区",47.316,123.76],["黑龙江省 齐齐哈尔市 泰来县",46.398,123.424],["黑龙江省 齐齐哈尔市 甘南县",47.927,123.512],["黑龙江省 齐齐哈尔市 碾子山区",47.523,122.894],["黑龙江省 齐齐哈尔市 讷河市",48.49,124.891],["黑龙江省 齐齐哈尔市 铁锋区",47.347,123.984],["黑龙江省 齐齐哈尔市 龙江县",47.344,123.212],["黑龙江省 齐齐哈尔市 龙沙区",47.324,123.964]];

/* ================================================================== *
 * 地名检索：中国大陆到县级（内嵌 PLACES），境外常用城市另外补充
 * ================================================================== */
const INTL_CITIES = [
  { name: '香港', lat: 22.32, lon: 114.17, tz: 'Asia/Hong_Kong' },
  { name: '澳门', lat: 22.19, lon: 113.54, tz: 'Asia/Macau' },
  { name: '台北', lat: 25.03, lon: 121.57, tz: 'Asia/Taipei' },
  { name: '新加坡', lat: 1.35, lon: 103.82, tz: 'Asia/Singapore' },
  { name: '吉隆坡', lat: 3.14, lon: 101.69, tz: 'Asia/Kuala_Lumpur' },
  { name: '东京', lat: 35.68, lon: 139.69, tz: 'Asia/Tokyo' },
  { name: '首尔', lat: 37.57, lon: 126.98, tz: 'Asia/Seoul' },
  { name: '纽约', lat: 40.71, lon: -74.01, tz: 'America/New_York' },
  { name: '洛杉矶', lat: 34.05, lon: -118.24, tz: 'America/Los_Angeles' },
  { name: '温哥华', lat: 49.28, lon: -123.12, tz: 'America/Vancouver' },
  { name: '伦敦', lat: 51.51, lon: -0.13, tz: 'Europe/London' },
  { name: '巴黎', lat: 48.86, lon: 2.35, tz: 'Europe/Paris' },
  { name: '柏林', lat: 52.52, lon: 13.40, tz: 'Europe/Berlin' },
  { name: '莫斯科', lat: 55.76, lon: 37.62, tz: 'Europe/Moscow' },
  { name: '悉尼', lat: -33.87, lon: 151.21, tz: 'Australia/Sydney' },
  { name: '墨尔本', lat: -37.81, lon: 144.96, tz: 'Australia/Melbourne' },
  { name: '奥克兰', lat: -36.85, lon: 174.76, tz: 'Pacific/Auckland' },
];

/** 中国大陆/港澳台地名按前缀推断时区。 */
function tzOfPlace(label) {
  if (label.startsWith('香港')) return 'Asia/Hong_Kong';
  if (label.startsWith('澳门')) return 'Asia/Macau';
  if (label.startsWith('台湾')) return 'Asia/Taipei';
  return 'Asia/Shanghai';
}

/**
 * 地名搜索：支持县/区/市级名称，也支持「省+市」组合词。
 * 返回最多 limit 条，中国大陆地名在前。
 */
function searchPlaces(query, limit) {
  const q = String(query ?? '').trim();
  const max = limit ?? 24;
  if (!q) return [];
  const out = [];
  for (let i = 0; i < PLACES.length && out.length < max * 2; i += 1) {
    const row = PLACES[i];
    if (row[0].indexOf(q) !== -1) out.push({ name: row[0], lat: row[1], lon: row[2], tz: tzOfPlace(row[0]) });
  }
  for (const c of INTL_CITIES) {
    if (c.name.indexOf(q) !== -1 || q.indexOf(c.name) !== -1) {
      out.push({ name: c.name, lat: c.lat, lon: c.lon, tz: c.tz });
    }
  }
  return out.slice(0, max);
}

const HOUSE_OPTIONS = [
  { value: 'placidus', label: 'Placidus（现代常用）' },
  { value: 'whole', label: '整宫' },
  { value: 'equal', label: '等宫' },
  { value: 'porphyry', label: 'Porphyry' },
];

/* ================================================================== *
 * 星盘轮：SVG 手绘，不依赖任何图形库
 * ================================================================== */
function ChartWheel({ chart, size }) {
  const SZ = size ?? 320;
  const cx = SZ / 2;
  const cy = SZ / 2;
  const R = SZ / 2 - 3;
  const rZodOut = R - 9;
  const rZodIn = R - 31;
  const rCusp = R - 33;
  const rPlanet = R - 44;
  const asc = chart.angles[0].lon;

  // 黄经 -> 屏幕坐标：上升点在左（9 点钟），黄经增大逆时针
  const at = (lon, r) => {
    const a = (180 + (lon - asc)) * Math.PI / 180;
    return [cx + r * Math.cos(a), cy - r * Math.sin(a)];
  };

  const line = (lon, r1, r2, key, stroke, width, dash) => {
    const [x1, y1] = at(lon, r1);
    const [x2, y2] = at(lon, r2);
    return h('line', {
      key, x1, y1, x2, y2, stroke, strokeWidth: width,
      strokeDasharray: dash ?? undefined, strokeLinecap: 'round',
    });
  };

  const signTicks = [];
  const signGlyphs = [];
  for (let i = 0; i < 12; i += 1) {
    signTicks.push(line(i * 30, rZodIn, rZodOut, 't' + i, TOK.line, 1));
    const [gx, gy] = at(i * 30 + 15, (rZodIn + rZodOut) / 2);
    signGlyphs.push(h('text', {
      key: 'g' + i, x: gx, y: gy, textAnchor: 'middle', dominantBaseline: 'central',
      fontSize: 13, fill: TOK.sub,
    }, chart.houses.cusps[0] && ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'][i]));
  }

  // 宫头
  const cuspLines = chart.houses.cusps.map((c) => {
    const major = c.house === 1 || c.house === 4 || c.house === 7 || c.house === 10;
    return line(c.lon, major ? R * 0.18 : rCusp * 0.55, rCusp,
      'c' + c.house, major ? TOK.sub : TOK.lineSoft, major ? 1.4 : 0.8);
  });

  // 宫位序号
  const houseNums = chart.houses.cusps.map((c, i) => {
    const next = chart.houses.cusps[(i + 1) % 12];
    const span = ((next.lon - c.lon) % 360 + 360) % 360;
    const [nx, ny] = at(c.lon + span / 2, rCusp * 0.36);
    return h('text', {
      key: 'hn' + c.house, x: nx, y: ny, textAnchor: 'middle', dominantBaseline: 'central',
      fontSize: 9, fill: TOK.dim,
    }, String(c.house));
  });

  // 行星：按黄经排序，密集时径向错开
  const sorted = [...chart.planets].sort((a, b) => a.lon - b.lon);
  const placed = [];
  const planetMarks = [];
  for (const p of sorted) {
    let ring = 0;
    for (const q of placed) {
      const d = Math.abs(((p.lon - q.lon + 540) % 360) - 180);
      if (d < 7 && q.ring === ring) ring += 1;
    }
    placed.push({ lon: p.lon, ring });
    const r = rPlanet - ring * 13;
    const [px, py] = at(p.lon, r);
    const [dx, dy] = at(p.lon, rZodIn - 1);
    planetMarks.push(h('g', { key: 'p' + p.key },
      h('line', {
        x1: px, y1: py, x2: dx, y2: dy, stroke: TOK.lineSoft, strokeWidth: 0.7,
      }),
      h('circle', { cx: px, cy: py, r: 8, fill: TOK.layer, stroke: TOK.line, strokeWidth: 0.7 }),
      h('text', {
        x: px, y: py, textAnchor: 'middle', dominantBaseline: 'central',
        fontSize: 10.5, fill: p.retrograde ? TOK.warn : TOK.text,
      }, p.glyph)));
  }

  // 四轴标签
  const axisLabel = (lon, text, r) => {
    const [x, y] = at(lon, r);
    return h('text', {
      x, y, textAnchor: 'middle', dominantBaseline: 'central',
      fontSize: 9, fill: TOK.dim, fontWeight: 600,
    }, text);
  };

  return h('svg', {
    width: '100%', viewBox: `0 0 ${SZ} ${SZ}`, role: 'img',
    'aria-label': '本命盘星盘图',
    style: { display: 'block', maxWidth: SZ },
  },
    h('circle', { cx, cy, r: R, fill: 'none', stroke: TOK.line, strokeWidth: 1.2 }),
    h('circle', { cx, cy, r: rZodOut, fill: 'none', stroke: TOK.lineSoft, strokeWidth: 0.8 }),
    h('circle', { cx, cy, r: rZodIn, fill: 'none', stroke: TOK.lineSoft, strokeWidth: 0.8 }),
    ...signTicks, ...signGlyphs,
    ...cuspLines, ...houseNums,
    line(chart.angles[0].lon, R * 0.18, R, 'axis-asc', TOK.accent, 1.6),
    line(chart.angles[1].lon, R * 0.18, R, 'axis-mc', TOK.accent, 1.2, '3 3'),
    axisLabel(chart.angles[0].lon, 'ASC', R - 4),
    axisLabel(chart.angles[1].lon, 'MC', R - 4),
    ...planetMarks,
    h('circle', { cx, cy, r: 2.4, fill: TOK.dim }));
}

/* ================================================================== *
 * 行星表 / 平衡 / 相位
 * ================================================================== */
const fmtDeg = (d) => {
  const deg = Math.floor(d);
  const min = Math.round((d - deg) * 60);
  return min === 60 ? `${deg + 1}°00′` : `${deg}°${String(min).padStart(2, '0')}′`;
};

function PlanetsTable({ chart }) {
  const th = (t, w) => h('th', {
    key: t, style: {
      textAlign: 'left', fontWeight: 600, fontSize: 11, color: TOK.sub,
      padding: '3px 6px', borderBottom: `1px solid ${TOK.lineSoft}`, width: w,
    },
  }, t);
  const td = (k, v, style) => h('td', {
    key: k, style: { padding: '3px 6px', borderBottom: `1px solid ${TOK.lineSoft}`, ...style },
  }, v);

  return h('div', { style: S.scrollX },
    h('table', { style: { borderCollapse: 'collapse', width: '100%', fontSize: 12.5 } },
      h('thead', null, h('tr', null,
        th('行星'), th('星座'), th('宫位'), th('尊贵'), th('速度'))),
      h('tbody', null,
        chart.planets.map((p) => h('tr', { key: p.key },
          td('n', h('span', null,
            h('span', { style: { marginRight: 6, fontSize: 14 } }, p.glyph),
            p.zh,
            p.retrograde ? h('span', { style: { color: TOK.warn, marginLeft: 4, fontSize: 11 } }, '℞') : null)),
          td('s', `${p.sign.glyph} ${p.sign.zh} ${fmtDeg(p.sign.degree)}`),
          td('h', `第${p.house}宫`),
          td('d', p.dignity.length
            ? p.dignity.join('·')
            : h('span', { style: { color: TOK.dim } }, '—'),
          p.dignity.length ? { color: TOK.ok } : null),
          td('v', `${p.speed > 0 ? '+' : ''}${p.speed.toFixed(2)}°`,
            { fontFamily: TOK.mono, fontSize: 11.5, color: TOK.dim }))),
        chart.nodes.map((n) => h('tr', { key: n.key },
          td('n', h('span', null,
            h('span', { style: { marginRight: 6, fontSize: 14 } }, n.glyph), n.zh)),
          td('s', `${n.sign.glyph} ${n.sign.zh} ${fmtDeg(n.sign.degree)}`),
          td('h', `第${n.house}宫`),
          td('d', h('span', { style: { color: TOK.dim } }, '—')),
          td('v', h('span', { style: { color: TOK.dim } }, '—')))))));
}

function BalanceBar({ chart }) {
  const { elements, modalities } = chart.balance;
  const maxV = Math.max(1, ...Object.values(elements), ...Object.values(modalities));
  const bar = (label, value, color) => h('div', {
    key: label, style: { display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 },
  },
    h('span', { style: { width: 26, fontSize: 11, color: TOK.sub } }, label),
    h('div', {
      style: { flex: '1 1 auto', height: 6, background: TOK.layer3, borderRadius: 3, overflow: 'hidden' },
    }, h('div', {
      style: { width: `${(value / maxV) * 100}%`, height: '100%', background: color, borderRadius: 3 },
    })),
    h('span', { style: { width: 12, fontSize: 11, color: TOK.dim, textAlign: 'right' } }, String(value)));

  return h('div', null,
    h('div', { style: { fontSize: 11.5, color: TOK.sub, marginBottom: 4 } }, '元素'),
    ...Object.entries(elements).map(([k, v]) => bar(k, v, TOK.accent)),
    h('div', { style: { fontSize: 11.5, color: TOK.sub, margin: '8px 0 4px' } }, '模式'),
    ...Object.entries(modalities).map(([k, v]) => bar(k, v, TOK.ok)));
}

function AspectsList({ chart, majorOnly, onToggleMajor }) {
  const list = majorOnly
    ? chart.aspects.filter((a) => a.angle === 0 || a.angle === 60 || a.angle === 90 || a.angle === 120 || a.angle === 180)
    : chart.aspects;
  return h('div', null,
    h('div', { style: { display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 } },
      h('span', { style: { fontSize: 12, color: TOK.sub } },
        `${list.length} 个相位（按容许度排序）`),
      h(Btn, { size: 'xs', onClick: onToggleMajor },
        majorOnly ? '显示全部相位' : '只看主要相位')),
    list.map((a, i) => h('div', {
      key: a.a + a.aspect + a.b + i,
      style: {
        display: 'flex', alignItems: 'baseline', gap: 8, padding: '3px 0',
        borderBottom: `1px solid ${TOK.lineSoft}`, fontSize: 12.5,
      },
    },
      h('span', { style: { width: 15, color: a.hard ? TOK.bad : TOK.ok, fontSize: 13 } }, a.glyph),
      h('span', { style: { flex: '1 1 auto' } }, `${a.aZh} ${a.aspectZh} ${a.bZh}`),
      h('span', {
        style: { fontFamily: TOK.mono, fontSize: 11.5, color: a.exact ? TOK.accent : TOK.dim },
      }, `${a.orb.toFixed(2)}°`),
      a.exact ? h('span', { style: { fontSize: 10.5, color: TOK.accent } }, '精准') : null)));
}

/* ================================================================== *
 * 解读：行星取象 × 落座 × 落宫，全部取自课程知识库
 * ================================================================== */
const HOUSE_NAMES = ['第一宫', '第二宫', '第三宫', '第四宫', '第五宫', '第六宫',
  '第七宫', '第八宫', '第九宫', '第十宫', '第十一宫', '第十二宫'];

function conceptOf(term) {
  return CONCEPTS.find((c) => c.term === term) ?? null;
}

function srcText(source) {
  if (!source || (!source.part && source.t == null)) return '';
  const t = source.t != null
    ? `${Math.floor(source.t / 60)}:${String(Math.floor(source.t % 60)).padStart(2, '0')}`
    : '';
  return `${source.part ?? ''}${t ? ' ' + t : ''}`;
}

function ConceptLine({ role, term, concept, tone }) {
  if (!concept || !concept.covered) {
    return h('div', { style: { marginBottom: 6 } },
      h('div', { style: { fontSize: 11.5, color: TOK.dim } }, `${role}｜${term}`),
      h('div', { style: { color: TOK.dim, fontSize: 12 } }, '课程中未展开该概念的定义'));
  }
  return h('div', { style: { marginBottom: 8 } },
    h('div', { style: { fontSize: 11.5, color: tone ?? TOK.sub, marginBottom: 2 } }, `${role}｜${term}`),
    h('div', { style: { fontSize: 12.5 } }, concept.meaning),
    h('div', { style: { fontSize: 10.5, color: TOK.dim, marginTop: 2 } },
      `〔${srcText(concept.source)}〕`));
}

function ReadingTab({ chart }) {
  const [openKey, setOpenKey] = useState(null);
  const asc = chart.angles[0];
  const ascConcept = conceptOf('上升');

  return h('div', null,
    h('div', { style: S.card },
      h('div', { style: S.h }, '上升'),
      ascConcept
        ? h('div', null,
          h('div', { style: { fontSize: 12.5 } }, ascConcept.meaning),
          h('div', { style: { fontSize: 10.5, color: TOK.dim, marginTop: 2 } },
            `〔${srcText(ascConcept.source)}〕`))
        : h('div', { style: { color: TOK.dim, fontSize: 12 } }, '课程中未展开该概念的定义'),
      h('div', { style: { fontSize: 11.5, color: TOK.sub, marginTop: 6 } },
        `上升 ${asc.sign.zh} ${fmtDeg(asc.sign.degree)}`)),

    chart.planets.map((p) => {
      const planetC = conceptOf(p.zh);
      const signC = conceptOf(p.sign.zh);
      const houseC = conceptOf(HOUSE_NAMES[p.house - 1]);
      const open = openKey === p.key;
      return h('div', { key: p.key, style: S.card },
        h('div', {
          style: {
            display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer',
          },
          onClick: () => setOpenKey(open ? null : p.key),
        },
          h('span', { style: { fontSize: 15 } }, p.glyph),
          h('span', { style: { fontWeight: 600 } }, p.zh),
          h('span', { style: { color: TOK.sub, fontSize: 12.5 } },
            `${p.sign.zh} · 第${p.house}宫`),
          p.dignity.length
            ? h('span', { style: { color: TOK.ok, fontSize: 11 } }, p.dignity.join('·'))
            : null,
          h('span', { style: { marginLeft: 'auto', color: TOK.dim, fontSize: 11 } },
            open ? '收起' : '展开')),
        open ? h('div', { style: { marginTop: 8 } },
          h(ConceptLine, { role: '行星取象', term: p.zh, concept: planetC, tone: TOK.accent }),
          h(ConceptLine, { role: '落座特质', term: p.sign.zh, concept: signC }),
          h(ConceptLine, { role: '落宫领域', term: HOUSE_NAMES[p.house - 1], concept: houseC }),
          signC && signC.usage
            ? h('div', { style: { fontSize: 11.5, color: TOK.sub, marginTop: 4 } },
              `判读要点：${signC.usage}`)
            : null,
          signC && signC.caveats
            ? h('div', { style: { fontSize: 11, color: TOK.warn, marginTop: 4 } },
              `注意：${signC.caveats}`)
            : null) : null);
    }),

    h('div', { style: { fontSize: 11, color: TOK.dim, marginTop: 4, lineHeight: 1.6 } },
      '以上为课程素材的组件拆分，不是结论。判读需要把「行星取象 × 落座 × 落宫 × 相位」组合起来看，'
      + '并且不同宫位系统下结论会变。想看完整解读，可把这张盘发给对话里的 AI。'));
}

/* ================================================================== *
 * 输入表单
 * ================================================================== */
function BirthForm({ input, setInput, onApply, error, dirty }) {
  const set = (k) => (v) => setInput((prev) => ({ ...prev, [k]: v }));
  const [query, setQuery] = useState('');
  const [listOpen, setListOpen] = useState(false);
  const results = useMemo(() => (listOpen ? searchPlaces(query) : []), [query, listOpen]);

  const pick = (place) => {
    setInput((prev) => ({
      ...prev,
      city: place.name,
      lat: String(place.lat),
      lon: String(place.lon),
      tz: place.tz,
    }));
    setQuery('');
    setListOpen(false);
  };

  return h('div', {
    style: S.card,
    onKeyDown: (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        onApply();
      }
    },
  },
    h('div', { style: S.row },
      h(Field, { label: '年', value: input.year, onChange: set('year'), width: 62 }),
      h(Field, { label: '月', value: input.month, onChange: set('month'), width: 50 }),
      h(Field, { label: '日', value: input.day, onChange: set('day'), width: 50 }),
      h(Field, { label: '时', value: input.hour, onChange: set('hour'), width: 50 }),
      h(Field, { label: '分', value: input.minute, onChange: set('minute'), width: 50 })),

    // 地名检索：到县级，支持任意小县城
    h('div', { style: { marginTop: 8 } },
      h('div', { style: S.label }, '出生地（输入省 / 市 / 县 / 区名）'),
      h('input', {
        type: 'text', value: query, placeholder: '例如：正定、隆回、嘉善、台山…',
        onChange: (e) => { setQuery(e.target.value); setListOpen(true); },
        onFocus: () => setListOpen(true),
        style: { ...S.input, width: '100%', marginTop: 3 },
      }),
      query.trim() && listOpen ? h('div', {
        style: {
          marginTop: 4, border: `1px solid ${TOK.line}`, borderRadius: TOK.radiusSm,
          maxHeight: 176, overflowY: 'auto', background: TOK.layer,
        },
      },
        results.length
          ? results.map((r) => h('button', {
            key: r.name + r.lat + r.lon, type: 'button', onClick: () => pick(r),
            style: {
              display: 'flex', width: '100%', justifyContent: 'space-between', gap: 8,
              padding: '5px 8px', fontFamily: 'inherit', fontSize: 12.5, cursor: 'pointer',
              color: TOK.text, background: 'transparent', border: 'none',
              borderBottom: `1px solid ${TOK.lineSoft}`, textAlign: 'left',
            },
          },
            h('span', null, r.name),
            h('span', { style: { color: TOK.dim, fontSize: 11, flex: '0 0 auto' } },
              `${r.lat.toFixed(2)}, ${r.lon.toFixed(2)}`)))
          : h('div', { style: { padding: '6px 8px', color: TOK.dim, fontSize: 12 } },
            '没找到。可换更短的关键词，或直接在下面填经纬度。'))
        : null,
      input.city
        ? h('div', { style: { fontSize: 11.5, color: TOK.ok, marginTop: 4 } }, `已选：${input.city}`)
        : null),

    h('div', { style: { ...S.row, marginTop: 8 } },
      h(Field, { label: '纬度', value: input.lat, onChange: set('lat'), type: 'text', width: 78 }),
      h(Field, { label: '经度', value: input.lon, onChange: set('lon'), type: 'text', width: 78 }),
      h(Field, {
        label: '时区 (IANA)', value: input.tz, onChange: set('tz'), type: 'text', width: 158,
        placeholder: 'Asia/Shanghai',
      }),
      h(Pick, {
        label: '宫位制', value: input.houseSystem, onChange: set('houseSystem'), width: 148,
        options: HOUSE_OPTIONS,
      })),
    h('div', { style: { ...S.row, marginTop: 8, alignItems: 'center' } },
      h(Btn, { tone: 'primary', onClick: onApply }, dirty ? '排盘（有改动）' : '排盘'),
      dirty
        ? h('span', { style: { fontSize: 11.5, color: TOK.warn } },
          '参数已改动，点「排盘」或按回车更新')
        : null),
    error ? h(Note, { tone: 'bad' }, error) : null,
    h(Note, null,
      `内置 ${PLACES.length} 个中国大陆地名（到县级），另有 ${INTL_CITIES.length} 个境外常用城市；`
      + '选定后经纬度与时区会自动填好，仍可手动改。'));
}

/* ================================================================== *
 * 面板外壳与客户端注册
 * ================================================================== */
const KIND = 'astrology-chart';

/** 面板可见版本号：用来判断浏览器加载的是不是最新构建。 */
const BUILD = 'v1.2.0';

const DEFAULT_INPUT = {
  year: '2000', month: '1', day: '1', hour: '12', minute: '0',
  city: '北京市', lat: '39.911', lon: '116.413', tz: 'Asia/Shanghai',
  houseSystem: 'placidus',
};

const TABS = [
  { id: 'chart', label: '命盘' },
  { id: 'aspects', label: '相位' },
  { id: 'reading', label: '解读' },
];

function safeChart(input) {
  try {
    const chart = computeChart({
      year: Number(input.year), month: Number(input.month), day: Number(input.day),
      hour: Number(input.hour), minute: Number(input.minute),
      tz: input.tz, lat: Number(input.lat), lon: Number(input.lon),
      houseSystem: input.houseSystem,
    });
    return { chart, error: null };
  } catch (e) {
    return { chart: null, error: e && e.message ? e.message : String(e) };
  }
}

function AstrologyPanel() {
  const [input, setInput] = useState(DEFAULT_INPUT);
  const [applied, setApplied] = useState(DEFAULT_INPUT);
  const [tab, setTab] = useState('chart');
  const [majorOnly, setMajorOnly] = useState(true);
  const [copied, setCopied] = useState(false);

  const { chart, error } = useMemo(() => safeChart(applied), [applied]);
  const dirty = useMemo(
    () => JSON.stringify(input) !== JSON.stringify(applied),
    [input, applied],
  );

  const apply = useCallback(() => {
    setApplied({ ...input });
    setCopied(false);
  }, [input]);

  const copyPrompt = useCallback(() => {
    if (!chart) return;
    const text = `帮我解读这张本命盘：${chart.meta.localInput}，`
      + `纬度 ${chart.meta.lat}、经度 ${chart.meta.lon}，宫位制 ${chart.meta.houseSystem}。`
      + '请结合课程知识库的素材，并说明哪些依据来自课程、哪些来自通用占星知识。';
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text);
        setCopied(true);
      }
    } catch (e) {
      console.error('[astrology] 复制失败', e);
    }
  }, [chart]);

  return h('div', { style: S.root },
    h('div', { style: { padding: '10px 12px 6px', flex: '0 0 auto' } },
      h('div', { style: { display: 'flex', alignItems: 'baseline', gap: 8, flexWrap: 'wrap' } },
        h('span', { style: { fontWeight: 700, fontSize: 14 } }, '占星排盘'),
        h('span', {
          style: {
            fontSize: 10.5, color: TOK.dim, fontFamily: TOK.mono,
            border: `1px solid ${TOK.lineSoft}`, borderRadius: 4, padding: '0 4px',
          },
        }, BUILD),
        h('span', { style: { color: TOK.dim, fontSize: 11 } },
          chart ? `${chart.meta.houseSystem}` : '未出盘')),
      h('div', { style: { color: TOK.sub, fontSize: 11.5, marginTop: 2 } },
        '本命盘 · 相位 · 课程素材')),
    h('div', { style: S.tabs }, TABS.map((entry) => h(TabBtn, {
      key: entry.id, active: entry.id === tab, onClick: () => setTab(entry.id),
    }, entry.label))),
    h('div', { style: S.body },
      h(BirthForm, { input, setInput, onApply: apply, error, dirty }),
      chart ? null : h('div', { style: { ...S.card, color: TOK.bad } }, `排盘失败：${error}`),

      chart && tab === 'chart' ? h('div', null,
        h('div', { style: { ...S.card, display: 'flex', justifyContent: 'center' } },
          h(ChartWheel, { chart })),
        h('div', { style: S.card },
          h('div', { style: S.h }, '行星'),
          h(PlanetsTable, { chart })),
        h('div', { style: { ...S.card, display: 'flex', gap: 16, flexWrap: 'wrap' } },
          h('div', { style: { flex: '1 1 150px', minWidth: 130 } }, h(BalanceBar, { chart })),
          h('div', { style: { flex: '1 1 150px', minWidth: 130, fontSize: 12 } },
            h('div', { style: { fontSize: 11.5, color: TOK.sub, marginBottom: 4 } }, '四轴'),
            ...chart.angles.map((a) => h('div', {
              key: a.key, style: { display: 'flex', justifyContent: 'space-between', gap: 8 },
            },
              h('span', { style: { color: TOK.sub } }, a.zh),
              h('span', { style: { fontFamily: TOK.mono, fontSize: 11.5 } },
                `${a.sign.zh} ${fmtDeg(a.sign.degree)}`))),
            h('div', { style: { marginTop: 6, fontSize: 10.5, color: TOK.dim } },
              `UTC ${chart.meta.utc}`))),
        h('div', { style: { display: 'flex', gap: 8, alignItems: 'center', marginTop: 2 } },
          h(Btn, { onClick: copyPrompt }, copied ? '已复制 ✓' : '复制成对话请求'),
          h('span', { style: { fontSize: 11, color: TOK.dim } },
            '粘贴到对话里，可让 AI 按课程素材写完整解读'))) : null,

      chart && tab === 'aspects' ? h('div', { style: S.card },
        h(AspectsList, {
          chart, majorOnly, onToggleMajor: () => setMajorOnly((v) => !v),
        })) : null,

      chart && tab === 'reading' ? h(ReadingTab, { chart }) : null));
}

/** 侧栏 tab 标题。 */
function AstroTitle() {
  return h('span', { style: { fontSize: 12.5, whiteSpace: 'nowrap' } }, '占星排盘');
}

/** 页头入口按钮。 */
function Opener({ open }) {
  const [hover, setHover] = useState(false);
  var hoverStyle = {
    display: 'inline-flex', alignItems: 'center', gap: 5, height: 28, padding: '0 9px',
    fontSize: 12, fontFamily: 'inherit', cursor: 'pointer', whiteSpace: 'nowrap',
    color: TOK.text,
    background: hover ? TOK.layer3 : 'transparent',
  };
  hoverStyle.border = `1px solid ${hover ? TOK.line : 'transparent'}`;
  hoverStyle.borderRadius = TOK.radiusSm;
  return h('button', {
    type: 'button', onClick: open,
    onMouseEnter: () => setHover(true), onMouseLeave: () => setHover(false),
    title: '打开占星排盘', 'aria-label': '打开占星排盘',
    style: hoverStyle,
  }, h('span', { style: { fontSize: 13 } }, '☉'), h('span', null, '占星'));
}

const astroModule = {
  inject: ['slots', 'sidebarRight', 'sidebarRightTabs'],
  apply(ctx) {
    const openPanel = (sessionId) => {
      try {
        if (sessionId !== undefined && typeof ctx.sidebarRight.openTabIn === 'function') {
          ctx.sidebarRight.openTabIn(sessionId, KIND);
        } else {
          ctx.sidebarRight.openTab(KIND);
        }
      } catch (error) {
        console.error('[astrology] 打开面板失败', error);
      }
    };

    ctx.effect(() => ctx.sidebarRightTabs.register({
      id: NS,
      kind: KIND,
      priority: 'extension',
      title: () => '占星排盘',
      guide: [{
        id: 'open',
        order: 40,
        title: () => '占星排盘',
        description: () => '本命盘、相位，以及按课程知识库拆分的行星取象与落宫素材',
      }],
    }), 'astrology.tab-type');

    ctx.effect(() => ctx.slots.inject('sidebar.right.pane.tab', () => ctx.slots.register({
      name: 'sidebar.right.pane.tab', key: NS,
    }, AstrologyPanel)), 'astrology.body');

    ctx.effect(() => ctx.slots.inject('sidebar.right.pane.tab.title', () => ctx.slots.register({
      name: 'sidebar.right.pane.tab.title', key: NS,
    }, AstroTitle)), 'astrology.title');

    ctx.effect(() => ctx.slots.inject('conversation.session.header.actions', () => ctx.slots.register({
      name: 'conversation.session.header.actions',
      id: 'astrology-opener',
      inject: (sessionId) => ({ open: () => openPanel(sessionId) }),
    }, Opener)), 'astrology.opener');
  },
  // 无浏览器时可被 Node 直接驱动，用于冒烟与回归
  __test: {
    computeChart, safeChart, conceptOf, fmtDeg,
    searchPlaces, tzOfPlace,
    CONCEPTS, PLACES, INTL_CITIES, DEFAULT_INPUT, KIND,
    components: { AstrologyPanel, ChartWheel, PlanetsTable, AspectsList, ReadingTab, BirthForm, Opener, AstroTitle },
  },
};

return astroModule;
  },
});
