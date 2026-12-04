// Smoke test: node test.js
const assert = require('assert');
const server = require('./server');
server.listen(0, async () => {
  const base = `http://localhost:${server.address().port}`;
  const get = (p) => fetch(base + p, { redirect: 'manual' });
  let r = await get('/');
  assert.equal(r.status, 200);
  assert.match(await r.text(), /My India Trips/);
  r = await get('/st_tour/kullu-manali-tour/');
  assert.equal(r.status, 200);
  assert.match(await r.text(), /Kullu Manali Tour 3 Nights 4 Days/);
  r = await get('/st_tour/kullu-manali-tour');
  assert.equal(r.status, 301);
  assert.equal(r.headers.get('location'), '/st_tour/kullu-manali-tour/');
  assert.equal((await get('/assets/static.js')).headers.get('content-type'), 'text/javascript');
  assert.equal((await get('/no-such-page/')).status, 404);
  assert.notEqual((await get('/..%2f..%2fserver.js')).status, 200);
  console.log('ok');
  server.close();
});
