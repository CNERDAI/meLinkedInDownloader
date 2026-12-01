import assert from 'node:assert/strict';
import { test } from 'node:test';
import { directLinkedInUrl, resolveLinkedInUrl } from '../server/lib/linkedin-url.js';

const feed = 'https://www.linkedin.com/feed/update/urn:li:activity:7151241570371948544/';
const post = 'https://www.linkedin.com/posts/example_short-video-activity-7151241570371948544-ab12';

test('normalizes direct public post URLs and removes tracking parameters', () => {
  assert.equal(directLinkedInUrl(feed + '?utm_source=share'), feed);
  assert.equal(directLinkedInUrl(post + '/?trk=example'), post);
  assert.equal(directLinkedInUrl(post.replace('ab12', 'ab1-')), post.replace('ab12', 'ab1-'));
});

test('resolves plain and /p/ LinkedIn share links through permitted redirects', async () => {
  const requests = [];
  const resolve = async url => {
    requests.push(url);
    const location = requests.length === 1 ? 'https://lnkd.in/redirect' : feed;
    return new Response(null, { status: 302, headers: { location } });
  };
  assert.equal(await resolveLinkedInUrl('https://lnkd.in/p/Example_1?tracking=1', resolve), feed);
  assert.deepEqual(requests, ['https://lnkd.in/p/Example_1', 'https://lnkd.in/redirect']);
});

test('does not request non-post links or follow a share to another host', async () => {
  for (const url of [
    'https://www.linkedin.com/learning/some-course',
    'https://www.linkedin.com.example.test/posts/fake',
    'https://user@www.linkedin.com/feed/update/urn:li:activity:123/',
    'https://www.linkedin.com:1234/feed/update/urn:li:activity:123/',
  ]) {
    assert.equal(await resolveLinkedInUrl(url, () => assert.fail('Unexpected request')), null);
  }
  const offsite = () => new Response(null, { status: 302, headers: { location: 'https://example.test/video' } });
  assert.equal(await resolveLinkedInUrl('https://lnkd.in/share', offsite), null);
});
