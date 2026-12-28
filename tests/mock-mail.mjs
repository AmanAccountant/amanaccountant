// Stands in for the email provider during tests. It records what the site sends,
// so the tests can check the message without any real email leaving the machine.
import { createServer } from 'node:http';

const sent = [];
createServer((req, res) => {
  const json = (status, body) => {
    res.writeHead(status, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(body));
  };
  if (req.method === 'GET' && req.url === '/__sent') return json(200, sent);
  if (req.method === 'DELETE' && req.url === '/__sent') return json(200, sent.splice(0));
  if (req.method === 'POST' && req.url === '/emails') {
    let body = '';
    req.on('data', (chunk) => (body += chunk));
    req.on('end', () => {
      const mail = JSON.parse(body);
      // A message that mentions "provider-down" is refused, to test the failure path.
      if (mail.text.includes('provider-down')) return json(500, { message: 'down' });
      sent.push({ ...mail, authorization: req.headers.authorization });
      json(200, { id: `test-${sent.length}` });
    });
    return;
  }
  json(404, {});
}).listen(Number(process.env.PORT || 3182), 'localhost');
