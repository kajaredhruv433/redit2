import { normalizeSubreddit, isValidSubredditName } from '../lib/validation';
import { fetchHotPosts, RedditAPIError } from '../lib/reddit';
import { analyzePost, calculateVibeMetrics } from '../lib/sentiment';
import Sentiment from 'sentiment';
import { RedditPost } from '../types/reddit';

const sentimentAnalyzer = new Sentiment();
let failedTests = 0;

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

function reportTest(name: string, action: () => void) {
  try {
    action();
    console.log(`✅ ${name}`);
  } catch (error) {
    failedTests++;
    console.error(`❌ ${name}:`, error);
  }
}

function responseLike(options: {
  url: string;
  redirected?: boolean;
  status?: number;
  html?: string;
  json?: unknown;
}): Response {
  const status = options.status ?? 200;
  return {
    url: options.url,
    redirected: options.redirected ?? false,
    status,
    ok: status >= 200 && status < 300,
    text: async () => options.html ?? '',
    json: async () => options.json,
  } as Response;
}

async function withMockedFetch(responses: Response[], test: () => Promise<void>) {
  const originalFetch = globalThis.fetch;
  const envNames = ['USE_MOCK_REDDIT', 'REDDIT_ACCESS_TOKEN', 'REDDIT_CLIENT_ID', 'REDDIT_CLIENT_SECRET', 'NODE_ENV'] as const;
  const env = process.env as Record<string, string | undefined>;
  const originalEnv = new Map(envNames.map((name) => [name, env[name]]));
  let responseIndex = 0;

  env.USE_MOCK_REDDIT = 'false';
  delete env.REDDIT_ACCESS_TOKEN;
  delete env.REDDIT_CLIENT_ID;
  delete env.REDDIT_CLIENT_SECRET;
  env.NODE_ENV = 'production';
  globalThis.fetch = (async () => {
    const response = responses[responseIndex++];
    if (!response) throw new Error('Unexpected fetch call in mocked Reddit test');
    return response;
  }) as typeof fetch;

  try {
    await test();
  } finally {
    globalThis.fetch = originalFetch;
    for (const name of envNames) {
      const value = originalEnv.get(name);
      if (value === undefined) delete env[name];
      else env[name] = value;
    }
  }
}

function samplePost(title: string): RedditPost {
  return {
    id: 'sample123',
    title,
    author: 'test-user',
    subreddit: 'technology',
    score: 10,
    numComments: 2,
    url: 'https://www.reddit.com/r/technology/comments/sample123/',
    permalink: '/r/technology/comments/sample123/',
    createdUtc: 1_700_000_000,
  };
}

const jsonListing = {
  data: {
    children: [{ kind: 't3', data: {
      id: 'json123',
      title: 'A redirected JSON listing post',
      author: 'test-user',
      subreddit: 'technology',
      score: 42,
      num_comments: 7,
      url: 'https://example.com/story',
      permalink: '/r/technology/comments/json123/',
      created_utc: 1_700_000_000,
    } }],
  },
};

async function runTests() {
  console.log("=== STARTING THE SUBREDDIT VIBE CHECK UNIT TESTS ===\n");
  failedTests = 0;

  // 1. Test Subreddit Normalization
  console.log("--- Testing Subreddit Normalization ---");
  const normTests = [
    { input: "technology", expected: "technology" },
    { input: "r/technology", expected: "technology" },
    { input: "  r/gaming/ ", expected: "gaming" },
    { input: "https://www.reddit.com/r/movies/", expected: "movies" },
    { input: "/r/AskReddit/", expected: "AskReddit" },
    { input: "Science/", expected: "Science" }
  ];

  let normPassed = 0;
  normTests.forEach((t, i) => {
    const result = normalizeSubreddit(t.input);
    if (result === t.expected) {
      console.log(`✅ Test #${i + 1} Passed: "${t.input}" -> "${result}"`);
      normPassed++;
    } else {
      console.log(`❌ Test #${i + 1} Failed: "${t.input}" -> expected "${t.expected}", got "${result}"`);
      failedTests++;
    }
  });

  // 2. Test Subreddit Name Validation
  console.log("\n--- Testing Subreddit Name Validation ---");
  const valTests = [
    { name: "technology", expected: true },
    { name: "gaming_new", expected: true },
    { name: "123movies", expected: true },
    { name: "a", expected: false },
    { name: "this_is_a_very_long_subreddit_name", expected: false },
    { name: "gaming-bad", expected: false },
    { name: "movies!", expected: false }
  ];

  let valPassed = 0;
  valTests.forEach((t, i) => {
    const result = isValidSubredditName(t.name);
    if (result === t.expected) {
      console.log(`✅ Test #${i + 1} Passed: "${t.name}" -> ${result}`);
      valPassed++;
    } else {
      console.log(`❌ Test #${i + 1} Failed: "${t.name}" -> expected ${t.expected}, got ${result}`);
      failedTests++;
    }
  });

  // 3. Test sentiment labels and aggregates using the production analyzer.
  console.log("\n--- Testing Sentiment Labels and Aggregates ---");
  const positiveText = "I absolutely love this new technology, it's incredible!";
  const negativeText = "This movie is terrible and complete garbage, do not watch it.";
  const neutralText = "The cat sat on the mat.";
  const sentTests = [
    { text: positiveText, expectedLabel: "positive" },
    { text: negativeText, expectedLabel: "negative" },
    { text: neutralText, expectedLabel: "neutral" }
  ];
  let sentPassed = 0;
  sentTests.forEach((t, i) => {
    const result = sentimentAnalyzer.analyze(t.text);
    const expectedScoreSign = t.expectedLabel === 'positive' ? result.score > 0 : t.expectedLabel === 'negative' ? result.score < 0 : result.score === 0;
    const analyzed = analyzePost(samplePost(t.text));
    if (expectedScoreSign && analyzed.sentiment === t.expectedLabel) {
      console.log(`✅ Test #${i + 1} Passed: "${t.text}" -> score: ${result.score} (${analyzed.sentiment})`);
      sentPassed++;
    } else {
      console.log(`❌ Test #${i + 1} Failed: "${t.text}" -> expected "${t.expectedLabel}", got "${analyzed.sentiment}" (score: ${result.score})`);
      failedTests++;
    }
  });
  reportTest('Sentiment aggregate counts match positive and negative labels', () => {
    const metrics = calculateVibeMetrics([
      analyzePost(samplePost(positiveText)),
      analyzePost(samplePost(negativeText)),
      analyzePost(samplePost(neutralText)),
    ]);
    assert(metrics.positiveCount === 1, `expected 1 positive, got ${metrics.positiveCount}`);
    assert(metrics.negativeCount === 1, `expected 1 negative, got ${metrics.negativeCount}`);
    assert(metrics.neutralCount === 1, `expected 1 neutral, got ${metrics.neutralCount}`);
  });

  // 4. Fetch redirect regressions. Each case restores fetch and environment in finally.
  console.log("\n--- Testing Reddit Redirect Handling ---");
  await withMockedFetch([
    responseLike({
      url: 'https://www.reddit.com/r/technology/hot/',
      redirected: true,
      html: '<shreddit-post post-title="A redirected HTML post" id="t3_html123"></shreddit-post>',
    }),
  ], async () => {
    const posts = await fetchHotPosts('technology', 10);
    assert(posts.length === 1 && posts[0].id === 'html123', 'redirected HTML listing post was not returned');
  }).then(() => console.log('✅ Valid redirected HTML listing returns parsed posts')).catch((error) => {
    failedTests++;
    console.error('❌ Valid redirected HTML listing returns parsed posts:', error);
  });

  await withMockedFetch([
    responseLike({ url: 'https://www.reddit.com/r/technology/hot/', html: '<html>no post tags</html>' }),
    responseLike({
      url: 'https://oauth.reddit.com/r/technology/hot.json?limit=10',
      redirected: true,
      json: jsonListing,
    }),
  ], async () => {
    const posts = await fetchHotPosts('technology', 10);
    assert(posts.length === 1 && posts[0].id === 'json123', 'redirected JSON listing post was not returned');
  }).then(() => console.log('✅ Valid redirected JSON listing returns parsed posts')).catch((error) => {
    failedTests++;
    console.error('❌ Valid redirected JSON listing returns parsed posts:', error);
  });

  await withMockedFetch([
    responseLike({ url: 'https://www.reddit.com/search/?q=missingcommunity', redirected: true }),
    responseLike({ url: 'https://www.reddit.com/search.json?q=missingcommunity', redirected: true }),
  ], async () => {
    try {
      await fetchHotPosts('missingcommunity', 10);
      throw new Error('expected a NOT_FOUND error');
    } catch (error) {
      assert(error instanceof RedditAPIError && error.code === 'NOT_FOUND', `expected NOT_FOUND, got ${(error as Error).message}`);
    }
  }).then(() => console.log('✅ Confirmed search redirect is NOT_FOUND')).catch((error) => {
    failedTests++;
    console.error('❌ Confirmed search redirect is NOT_FOUND:', error);
  });

  await withMockedFetch([
    responseLike({ url: 'https://www.reddit.com/r/technology/hot/', html: '<html>no post tags</html>' }),
    responseLike({ url: 'https://example.com/unrelated', redirected: true, json: jsonListing }),
  ], async () => {
    try {
      await fetchHotPosts('technology', 10);
      throw new Error('expected an upstream error');
    } catch (error) {
      assert(error instanceof RedditAPIError && error.code !== 'NOT_FOUND', `unexpected redirect was mislabeled: ${(error as Error).message}`);
    }
  }).then(() => console.log('✅ Unexpected redirect is not NOT_FOUND')).catch((error) => {
    failedTests++;
    console.error('❌ Unexpected redirect is not NOT_FOUND:', error);
  });

  await withMockedFetch([
    responseLike({ url: 'https://www.reddit.com/r/technology/hot/', html: '<html>no post tags</html>' }),
    responseLike({ url: 'https://www.reddit.com/r/search', redirected: true, json: jsonListing }),
  ], async () => {
    try {
      await fetchHotPosts('technology', 10);
      throw new Error('expected an upstream error for the unrelated /r/search destination');
    } catch (error) {
      assert(error instanceof RedditAPIError && error.code !== 'NOT_FOUND', `non-search /r/search path was mislabeled: ${(error as Error).message}`);
    }
  }).then(() => console.log('✅ Non-search subreddit path containing “search” is not NOT_FOUND')).catch((error) => {
    failedTests++;
    console.error('❌ Non-search subreddit path containing “search” is not NOT_FOUND:', error);
  });

  await withMockedFetch([
    responseLike({ url: 'https://www.reddit.com/r/technology/hot/', html: '<html>no post tags</html>' }),
    responseLike({ url: 'https://www.reddit.com/r/technology/hot.json?limit=10', status: 404 }),
  ], async () => {
    try {
      await fetchHotPosts('technology', 10);
      throw new Error('expected explicit 404 to be NOT_FOUND');
    } catch (error) {
      assert(error instanceof RedditAPIError && error.code === 'NOT_FOUND', `expected explicit 404 NOT_FOUND, got ${(error as Error).message}`);
    }
  }).then(() => console.log('✅ Explicit JSON HTTP 404 is NOT_FOUND')).catch((error) => {
    failedTests++;
    console.error('❌ Explicit JSON HTTP 404 is NOT_FOUND:', error);
  });

  console.log("\n=== TEST SUMMARY ===");
  console.log(`Normalization Tests: ${normPassed}/${normTests.length} Passed`);
  console.log(`Validation Tests:    ${valPassed}/${valTests.length} Passed`);
  console.log(`Sentiment Tests:     ${sentPassed}/${sentTests.length} Passed`);
  console.log(`Additional Assertions Failed: ${failedTests - (normTests.length - normPassed) - (valTests.length - valPassed) - (sentTests.length - sentPassed)}`);

  if (failedTests === 0) {
    console.log("\n✨ ALL TESTS PASSED SUCCESSFULLY! ✨");
  } else {
    console.error("\n⚠️ SOME TESTS FAILED. PLEASE CHECK OUTPUT. ⚠️");
    process.exitCode = 1;
  }
}

runTests().catch((error) => {
  console.error('Test runner failed:', error);
  process.exitCode = 1;
});
