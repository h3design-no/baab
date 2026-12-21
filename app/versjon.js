// Versjonen vises i bunnteksten og må være lik VERSJON i service-worker.js
// (testen i tests/pwa.test.js sjekker det). Øk den ved hver utrulling.
export const VERSJON = '2.0.0-dev.1';

// Hash av alle forhåndscachede filer, satt av `node tests/innhold.mjs`.
// Står også i service-worker.js; se forklaringen i tests/innhold.mjs.
export const INNHOLD = '624e3798829b4a31';
