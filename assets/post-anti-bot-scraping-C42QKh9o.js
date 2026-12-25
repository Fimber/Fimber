const e=`---
title: "How Anti-Bot Systems Work: Browser Detection, Anti-Bot Software and APIs Explained"
summary: "How anti-bot systems detect scrapers and automated browsers, who sells them, what an anti-bot API is, and where the law limits scraping."
date: 2026-05-10
updated: 2026-12-22
tags: [Scraping, Web Data, Anti-Bot, Bot Detection, Security, Playwright, Legal]
---
I ran a default Playwright browser on a Linux server and checked what it gave away. It raised four automation flags. Changing the user agent to Windows Chrome removed one of them and created a contradiction. The browser now claimed to be on Windows while drawing graphics with a Linux software renderer.

Cloudflare, Akamai and DataDome look for contradictions like that one. They compare many signals, so fixing a single header rarely gets a scraper through.

In this guide I explain what each check looks at and which vendors run them. I then cover US and EU scraping law and walk through a collection pipeline that checks \`robots.txt\`, spaces out its requests, logs each attempt and stops when a site refuses.

## TL;DR

- Anti-bot systems check your IP address and TLS handshake when you connect, your browser when the page loads, and your behavior during the session.
- TLS and HTTP/2 fingerprinting can identify your HTTP library from the way it opens a connection, whatever its headers claim.
- JavaScript challenges test whether a real browser engine is running the code.
- Behavioral analysis flags mouse movement, scrolling and timing that no person would produce.
- In the Ninth Circuit, scraping public pages is unlikely to violate the CFAA, but contract, data protection (GDPR, CCPA) and copyright law still apply. Bypassing an anti-bot system can also bring a US claim under DMCA Section 1201.
- I recommend starting with official APIs and open datasets. Use a headless browser when neither has the data, and talk to a lawyer before you scrape at scale.
- A managed scraping service runs the browsers and proxies for you. You are still legally responsible for the data you collect.
- Contradictions give automated browsers away. A stealth plugin can patch each property and still leave a user agent, GPU, timezone and IP location that disagree.
- "Anti-bot API" means two products. Site owners call detection APIs to score traffic, and collectors call scraping APIs to get past that scoring.

## What is an anti-bot system?

An anti-bot system sits in front of a website, app or API and decides whether each request comes from a person or a program. It allows the request, slows it down, serves a challenge such as a CAPTCHA, or blocks it.

Site owners use anti-bot systems to stop credential stuffing, fake signups, inventory hoarding, ad fraud and scraping. Most systems check the TLS handshake, the browser, behavior on the page and the IP address's reputation.

The system sees your IP address and TLS handshake as soon as you connect. A JavaScript challenge comes with the first page load, if you get one. Behavior and request volume build up over the session.

![Diagram of when anti-bot checks run. On connection: IP reputation and TLS fingerprint. On first page load: JavaScript challenge, which sets a clearance cookie when passed. During the session: behavior and request rate. A bad signal at any stage can lead to a slowdown, CAPTCHA or block.](/images/blog/anti-bot-detection-layers.svg)

## How TLS fingerprinting detects scrapers before the first request

Bot detection starts during the TLS handshake, before your client has sent an HTTP request.

When your client opens an HTTPS connection, it sends a Client Hello message listing the cipher suites, TLS extensions, elliptic curves and signature algorithms it supports. Different clients send different lists, so the message works as a fingerprint of the software that sent it.

[JA3](https://github.com/salesforce/ja3), published by Salesforce researchers in 2017, was the first widely used fingerprint format. It joins five Client Hello fields into a string and hashes it with MD5. JA3 depends on the order of the extensions, and in early 2023 Chrome [began shuffling that order](https://www.fastly.com/blog/a-first-look-at-chromes-tls-clienthello-permutation-in-the-wild) on every connection. The same browser now produces a different JA3 hash each time. Salesforce has archived the project.

[JA4](https://github.com/FoxIO-LLC/ja4), from FoxIO, fixes this by sorting the extensions before hashing them. Cloudflare [uses JA4 in its Bot Management product](https://blog.cloudflare.com/ja4-signals/).

HTTP libraries stand out under either method. Python's \`requests\`, Node.js and Go's \`net/http\` use different TLS implementations from Chrome's BoringSSL, with different defaults.

Simplified, the firewall sees this:

\`\`\`
Incoming request:
  User-Agent header:  Chrome on Windows
  TLS fingerprint:    matches Node.js / OpenSSL

Verdict: MISMATCH → challenge or 403 Forbidden
\`\`\`

The User-Agent claims Chrome, but the TLS handshake points to a server-side runtime. The firewall can challenge or block that request before it reaches the origin server.

### HTTP/2 fingerprinting

A client also identifies itself when it opens an HTTP/2 connection. It sends its settings, a flow-control window size and, in some clients, stream priorities. Its code also fixes the order of the \`:method\`, \`:authority\`, \`:scheme\` and \`:path\` pseudo-headers. Akamai researchers [proposed combining these four signals into a fingerprint](https://www.blackhat.com/docs/eu-17/materials/eu-17-Shuster-Passive-Fingerprinting-Of-HTTP2-Clients.pdf) in 2017.

The HTTP/2 fingerprint has to agree with the TLS one. A client that copies Chrome's TLS handshake but sends a Go library's HTTP/2 settings has contradicted itself.

### Why header spoofing alone fails

Realistic headers were enough to pass first-generation bot detection. They don't change the TLS fingerprint, which the firewall reads first. The firewall can block a Python script with perfect Chrome headers because its handshake says Python.

\`curl-impersonate\` gets around this by using the same TLS libraries as real browsers, with the same cipher configuration and HTTP/2 settings, so its fingerprints match a real browser's. The cost is maintenance. Its custom build has to change whenever a browser release changes its TLS configuration.

## JavaScript challenges

TLS fingerprinting looks at the connection. JavaScript challenges look at the browser itself.

When Cloudflare or DataDome suspects automated traffic, it serves an interstitial page whose JavaScript must run before the content loads. The script makes two main checks.

**Browser properties.** The script looks for browser APIs that automation tools lack or implement incorrectly. Selenium and Puppeteer set \`navigator.webdriver\` to true by default. The old headless Chrome reported an empty \`navigator.plugins\` list, and browsers other than Chrome have no \`window.chrome\`.

**Canvas and WebGL fingerprinting.** The script draws invisible graphics using Canvas 2D and WebGL, then hashes the output, which varies slightly with the GPU and driver. A browser on a cloud server with no GPU often reports a software renderer such as SwiftShader or llvmpipe, which few consumer laptops do. Chromium is also [phasing out its automatic SwiftShader fallback](https://chromium.googlesource.com/chromium/src/+/main/docs/gpu/swiftshader.md), so some servers will report no WebGL, which also stands out.

### What anti-bot JavaScript collects

Vendors usually obfuscate the challenge script and serve it from their own domain or from a path on the site that proxies to it. The script gathers the signals above, plus screen size, installed fonts, language settings, timezone and audio processing output, and posts them back to the vendor. If the results pass, the vendor sets a clearance cookie or token that every later request must carry. Cloudflare's [\`cf_clearance\` cookie](https://developers.cloudflare.com/cloudflare-challenges/concepts/clearance/) and the [\`aws-waf-token\` cookie](https://docs.aws.amazon.com/waf/latest/developerguide/waf-tokens-details.html) from AWS WAF both work this way.

That cookie is why a copied request rarely works for long. Cloudflare's documentation says \`cf_clearance\` is [bound to the visitor and device](https://developers.cloudflare.com/turnstile/reference/pre-clearance-support/) that earned it, and lasts [30 minutes by default](https://developers.cloudflare.com/cloudflare-challenges/challenge-types/challenge-pages/challenge-passage/).

"Antibot" can also mean an anti-spam module for a content management system, such as the [Antibot module for Drupal](https://www.drupal.org/project/antibot). These modules hide or disable a form until JavaScript runs, because most spam bots don't execute JavaScript. They stop form spam but don't fingerprint the browser.

### How headless browsers handle challenges

Playwright and Puppeteer can execute JavaScript challenges because they run a real Chromium engine. Their default settings still give them away, starting with \`navigator.webdriver\` and the HeadlessChrome user agent.

\`puppeteer-extra-plugin-stealth\` patches many of these signals by overriding JavaScript properties and injecting a fake plugin list. The patches pass some detection systems and fail others.

Hardcoded workarounds stop working. Vendors update their scripts to catch new stealth techniques, and the stealth libraries have to catch up.

## How anti-bot systems detect automated browsers

A real browser produces a real TLS fingerprint and can run JavaScript challenges. Anti-bot systems can still tell that software is driving it by looking in three places.

**The browser itself.** Headless Chrome still puts "HeadlessChrome" in its user agent unless you override it. Other giveaways have shrunk, because Chrome's [current headless mode](https://developer.chrome.com/docs/chromium/headless) shares its code with the regular browser. The old implementation ships separately as \`chrome-headless-shell\`. Automation flags like \`navigator.webdriver\` show in both unless something removes them.

**The automation connection.** Playwright and Puppeteer drive Chromium over the Chrome DevTools Protocol. Detection scripts look for side effects of that connection inside the page, so they can flag a browser even when every property it reports looks normal. DataDome has [documented one such technique](https://datadome.co/threat-research/how-new-headless-chrome-the-cdp-signal-are-impacting-bot-detection/), and Chrome [patched the best-known version](https://datadome.co/threat-research/how-browser-vendors-are-quietly-making-automation-harder-to-detect/) in 2025. Expect others.

**Consistency.** A user agent that says Windows contradicts a WebGL renderer that says llvmpipe, a software renderer common on Linux servers. A US English locale contradicts a timezone set to UTC and an IP address in a Frankfurt datacenter. Patching each value is easy. Making them all agree is harder.

### Check what your browser reveals

This is the function I used for the test at the start of this guide. It reads those values and flags the common giveaways. Run it inside a web page.

\`\`\`javascript
function checkBrowserSignals() {
  const gl = document.createElement('canvas').getContext('webgl');
  const dbg = gl && gl.getExtension('WEBGL_debug_renderer_info');
  const renderer = !gl ? 'no WebGL'
    : dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : 'hidden';

  const ua = navigator.userAgent;
  const uaPlatform = /Windows/.test(ua) ? 'Windows'
    : /CrOS/.test(ua) ? 'Chrome OS'
    : /Android/.test(ua) ? 'Android'
    : /Mac OS X/.test(ua) ? 'macOS'
    : /Linux/.test(ua) ? 'Linux' : 'unknown';
  const hintPlatform = navigator.userAgentData?.platform || 'not exposed';

  const report = {
    webdriver: navigator.webdriver,
    userAgent: ua,
    platformFromUserAgent: uaPlatform,
    platformFromClientHints: hintPlatform,
    webglRenderer: renderer,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    languages: navigator.languages.join(', '),
    plugins: navigator.plugins.length,
  };

  const flags = [];
  if (report.webdriver) flags.push('navigator.webdriver is true');
  if (/HeadlessChrome/.test(ua)) flags.push('user agent says HeadlessChrome');
  if (!gl) flags.push('WebGL is unavailable');
  if (/SwiftShader|llvmpipe/i.test(renderer)) flags.push('software WebGL renderer');
  if (hintPlatform !== 'not exposed' && hintPlatform !== uaPlatform)
    flags.push('user agent and client hints disagree on platform');
  if (report.plugins === 0) flags.push('no plugins');

  return { report, flags };
}
\`\`\`

To check a browser by hand, paste the function into the DevTools console, then run \`checkBrowserSignals()\`.

To check a Playwright browser, run \`npm install playwright\` and \`npx playwright install chromium\`. Save this as \`check.mjs\` with the function pasted at the bottom, then run \`node check.mjs\`:

\`\`\`javascript
import { chromium } from 'playwright';

const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto('https://example.com');

const { report, flags } = await page.evaluate(checkBrowserSignals);
console.table(report);
console.log(flags);

await browser.close();
\`\`\`

I ran it in December 2026 with Playwright 1.63 and Chromium 158, on a Linux server with no GPU. It flagged the following:

| Setup | What the script flagged |
| --- | --- |
| Playwright default (\`chrome-headless-shell\`) | \`navigator.webdriver\`, HeadlessChrome user agent, software renderer (llvmpipe), no plugins |
| Current headless mode (\`channel: 'chromium'\`) | \`navigator.webdriver\`, HeadlessChrome user agent, software renderer (llvmpipe) |
| Default with a Windows Chrome user agent | \`navigator.webdriver\`, software renderer (llvmpipe), no plugins |

Changing the user agent removed one flag and left three. My script doesn't check for the contradiction that created between a Windows user agent and a Linux software renderer.

Compare the timezone and languages with your proxy's location yourself, since a script inside the page can't see which IP the site sees. My script also skips the DevTools Protocol side effects, so a site can still flag a browser that passes here.

### Stealth plugins, anti-detect browsers and hosted browsers

Three kinds of tool try to hide automation.

| Tool type | What it changes | Where it falls short |
| --- | --- | --- |
| Stealth plugins (for example \`puppeteer-extra-plugin-stealth\`) | Patches JavaScript properties inside a normal automated browser | Sites can detect the patches, which do nothing about the IP or the automation connection |
| Anti-detect browsers (for example Multilogin or GoLogin) | Gives each profile its own consistent fingerprint, often with a built-in proxy per profile | Built for managing many accounts, with limited support for scraping at scale |
| Hosted browser platforms (for example Browserless or Kernel) | Runs real browsers on the vendor's infrastructure, usually with proxies and challenge handling built in | You pay per session, minute or GB, and you depend on the vendor keeping up with detection changes |

Common names in each category:

- **Stealth plugins and patched browsers:** \`playwright-stealth\`, \`puppeteer-extra-plugin-stealth\`, \`undetected-chromedriver\` and [Camoufox](https://github.com/daijro/camoufox), a patched Firefox build. Check release dates first. \`puppeteer-extra-plugin-stealth\` last shipped in March 2023 and \`undetected-chromedriver\` in February 2024, [according to ScrapingBee](https://www.scrapingbee.com/blog/how-to-scrape-with-camoufox-to-bypass-antibot-technology/).
- **Anti-detect browsers:** Multilogin, GoLogin and Dolphin Anty ([compared by Decodo](https://decodo.com/best/antidetect-browsers)), plus AdsPower and Kameleo ([compared by Bright Data](https://brightdata.com/blog/proxy-101/best-antidetect-browsers)).
- **Hosted browser platforms:** Browserbase, Browserless, Kernel and Bright Data's Browser API ([compared by Bright Data](https://brightdata.com/blog/ai/browserbase-alternatives), which ranks its own product first).

I write for Decodo and Bright Data, so read those comparisons with that in mind.

I've also ranked [JavaScript headless browsers](https://scrape.do/blog/javascript-headless-browser/) and [Python headless browsers](https://scrape.do/blog/python-headless-browser/) for Scrape.do, and covered hosted setups in [Advanced Web Scraping with Cloud Browsers](https://scrape.do/blog/cloud-web-scraping/).

None of these tools changes your legal position. A browser that passes every check still has to respect the site's terms and data protection law.

## Behavioral analysis and mouse tracking

Behavioral checks run from page load to the end of the session. DataDome says its models watch [both how a visitor uses the device and how they move through the site](https://datadome.co/bot-management-protection/multi-layered-machine-learning-a-new-requirement-for-sophisticated-bot-protection/).

**Mouse movement.** People move a mouse in irregular curves at varying speed. A script that jumps the cursor straight to a button, or moves it in a perfect line, looks automated. Smoother fakes can fail too. In [a 2020 study](https://arxiv.org/abs/2005.00890), researchers identified realistic synthetic mouse paths with 93% average accuracy from a single movement.

**Scrolling.** People [scroll at varying speeds](https://datadome.co/guides/bot-protection/anti-bot-solution/). Simple scripts tend to scroll the same number of pixels at the same interval.

**Typing.** The time between keystrokes varies when a person types. [A 2013 study](https://www.eecis.udel.edu/~hnw/paper/comnet13.pdf) compared more than 1,000 blog users with bots and found that the bots typed faster, with pauses clustered around fixed values. Bots that filled the form directly produced no keyboard or mouse data.

**Session history.** Some systems, DataDome in particular, combine these signals across page loads. One page view can look human while dozens of them, with identical timing and no mouse or scroll events, do not.

An HTTP library with a perfect TLS fingerprint can still fail here, because it produces no mouse or scroll events.

## IP reputation and rate limiting

Anti-bot systems also score each request's IP address.

**Datacenter IPs.** Vendors keep lists of address ranges owned by cloud and hosting providers. AWS WAF offers [a ready-made rule that blocks them](https://docs.aws.amazon.com/waf/latest/developerguide/aws-managed-rule-groups-ip-rep.html), because they are less likely to carry traffic from real users. AWS leaves its own addresses off that list. A site using such a rule blocks the request however realistic the browser looks.

**Residential IPs.** These addresses belong to consumer internet providers, so the request appears to come from a home. Some proxy networks get them through SDKs inside consumer apps, and the device owner may not know. In January 2026 Google [disrupted IPIDEA](https://thehackernews.com/2026/01/google-disrupts-ipidea-one-of-worlds.html), a residential proxy network that enrolled devices through SDKs, preinstalled malware and trojanized apps. Residential IPs attract less suspicion than datacenter ones, but Cloudflare has [a model that detects residential proxy traffic without blocking the IP address](https://blog.cloudflare.com/residential-proxy-bot-detection-using-machine-learning/), so real users on the same address can still get through.

**Request volume.** DataDome calls request speed [the most obvious sign of a scraper](https://datadome.co/threats/detect-web-scraping-attacks/), and also looks at which pages a session visits and in what order. A slow request rate won't save a scraper with a bad fingerprint.

## How anti-bot systems treat AI crawlers and agents

Some vendors now give AI traffic its own rules. Cloudflare [splits it into three groups](https://developers.cloudflare.com/changelog/post/2026-07-01-ai-traffic-options/). Search bots index content to answer questions later, Agent bots act for a person in real time, and Training bots collect content for models. Site owners on every plan can set a separate rule for each. Since September 2026, disallowing AI training has been [part of Cloudflare's recommended setup for new ad-supported domains](https://blog.cloudflare.com/accountable-mixed-use-ai-crawlers).

Bots can also prove who they are. With [Web Bot Auth](https://blog.cloudflare.com/signed-agents/), a bot signs its HTTP requests and Cloudflare checks the signature, so a site owner can recognize the bot without trusting its user agent. The site owner still decides whether to let it in.

If you collect training data or run an agent, some sites will refuse you because of what the traffic is for, however well you configure your browser.

## Anti-bot software: the main vendors

Each vendor leaves traces that identify its system.

| Vendor | Product | What you'll notice on a protected site |
| --- | --- | --- |
| Cloudflare | Bot Management, Turnstile | A "Just a moment..." interstitial, a \`cf_clearance\` cookie, or a Turnstile widget in place of a CAPTCHA |
| Akamai | Bot Manager | \`_abck\` and \`bm_sz\` cookies, and a sensor data POST early in the page load |
| DataDome | DataDome Bot Protect | A \`datadome\` cookie, and its own CAPTCHA or slider challenge when traffic looks automated |
| HUMAN Security (merged with PerimeterX in 2022) | Bot Defender | A "Press & Hold" challenge |
| Imperva (Thales) | Advanced Bot Protection, formerly Incapsula | \`visid_incap\` and \`incap_ses\` cookies |
| Kasada | Kasada | \`x-kpsdk\` headers on protected requests |
| Amazon Web Services | AWS WAF Bot Control | An \`aws-waf-token\` cookie |

If you run a site and are choosing one, I'd test it against your real traffic. False positives cost you customers, and a vendor's block rate on its own demo tells you little about yours.

I found a public source for most of the signs in the table. Cloudflare lists \`cf_clearance\` among its [challenge cookies](https://developers.cloudflare.com/fundamentals/reference/policies-compliances/cloudflare-cookies/). Akamai lists \`_abck\` and \`bm_sz\` in [its own site's cookie notice](https://www.akamai.com/legal/privacy-and-policies/manage-cookie-preferences). DataDome documents the [\`datadome\` cookie](https://docs.datadome.co/docs/cookie-session-storage), HUMAN documents the [press and hold challenge](https://docs.humansecurity.com/applications/human-challenge), and AWS documents the [\`aws-waf-token\` cookie](https://docs.aws.amazon.com/waf/latest/developerguide/waf-tokens-details.html). I couldn't find official Imperva or Kasada pages that list their cookie and header names. The Imperva cookies show up in [responses posted on Imperva's own community forum](https://community-cybersec.thalesgroup.com/discussion/secure-flag-to-cookies-1), and scraping guides such as [Decodo's](https://decodo.com/blog/kasada-bypass) describe the Kasada headers. HUMAN and PerimeterX [merged in July 2022](https://www.humansecurity.com/learn/blog/human-security-and-perimeterx-a-merger-of-two-great-companies), and Thales [completed its acquisition of Imperva](https://www.thalesgroup.com/en/news-centre/press-releases/thales-completes-acquisition-imperva-creating-global-leader) in December 2023.

## Anti-bot APIs: two opposite products

"Anti-bot API" can mean a product that detects bots or one that gets past the detection.

**Detection APIs** are for site owners. Your server sends the vendor details about a request, such as the IP, headers and the token from a client-side challenge, and gets back a verdict or a risk score. With Cloudflare Turnstile, the widget runs in the browser and your backend confirms the result with a [server-side Siteverify call](https://developers.cloudflare.com/turnstile/get-started/server-side-validation/) before trusting the form submission.

**Scraping APIs** are for collectors. You send a URL, and the provider fetches it through its own proxies and browsers and returns the HTML or parsed data. A good one matches the TLS fingerprint of a real browser, renders JavaScript, uses residential or mobile IPs, handles CAPTCHAs and retries blocked requests.

I've written for several scraping API providers, including Bright Data, Decodo and Scrape.do ([see my published work](/writing)), so I'm giving you a checklist instead of a ranking. Before you commit to one:

- **Test it on your own targets.** Advertised success rates average easy and hard sites together. Run a few hundred requests against the pages you need.
- **Check what a failed request costs.** Some providers bill only successful responses. Others bill every attempt.
- **Check what rendering costs.** JavaScript rendering and premium proxies often use more credits per request than a plain fetch.
- **Ask about sessions.** If you need to log in or page through results, you need sticky sessions that keep the same IP and cookies.
- **Ask how it sources residential IPs.** I'd skip a provider that won't answer.
- **Ask about compliance.** Find out whether it respects \`robots.txt\` by default and lets you set rate limits.
- **Ask where it processes and stores data.** This matters if GDPR or CCPA covers what you collect.

## What the law says about web scraping

Being able to scrape a site doesn't mean the law allows it. These are the US and EU rules I'd check first. I'm not a lawyer, and this section isn't legal advice.

### Three rulings to know

**hiQ Labs v. LinkedIn (2022).** The Ninth Circuit upheld a preliminary injunction for hiQ, finding that scraping publicly accessible profiles [likely did not violate the CFAA](https://www.zwillgen.com/alternative-data/hiq-v-linkedin-wrapped-up-web-scraping-lessons-learned/). hiQ still lost the case. In November 2022 the district court ruled that it had breached LinkedIn's user agreement, and in December hiQ accepted [a $500,000 judgment and a permanent injunction](https://newmedialaw.proskauer.com/2022/12/08/hiq-and-linkedin-reach-proposed-settlement-in-landmark-scraping-case/) against scraping LinkedIn in violation of its terms. The Ninth Circuit ruling covered public pages. In the settlement, hiQ also accepted that LinkedIn could establish CFAA liability for its use of fake accounts on password-protected pages.

**Van Buren v. United States (2021).** The Supreme Court [narrowed the CFAA's "exceeds authorized access" provision](https://www.law.cornell.edu/supremecourt/text/19-783). It covers someone who may use a computer but takes information from files, folders or databases that are off limits to them. It does not cover someone who misuses information they were allowed to access.

**Ryanair v. PR Aviation (EU, 2015).** The EU Database Directive protects databases through copyright and, separately, through a "sui generis" right based on substantial investment. The Court of Justice of the EU ruled that the Directive [does not apply to a database that has neither](https://www.pinsentmasons.com/out-law/news/website-operators-can-prohibit-screen-scraping-of-unprotected-data-via-terms-and-conditions-says-eu-court-in-ryanair-case). The Directive's limits on what contracts can forbid don't apply either, so the owner of an unprotected database can restrict scraping through its terms of service, subject to national law.

### Bypassing anti-bot systems and DMCA Section 1201

Section 1201 of the US Digital Millennium Copyright Act prohibits circumventing a technical measure that controls access to copyrighted work. Two cases against the scraping company SerpApi tested whether that covers anti-bot systems, with different results.

**Reddit v. SerpApi.** On July 31, 2026, a federal court in New York [let Reddit's main circumvention claims proceed](https://www.loeb.com/en/insights/publications/2026/08/reddit-v-serpapi-llc) against SerpApi and its co-defendant Perplexity. The court accepted that SearchGuard, the JavaScript and CAPTCHA system protecting Google's search results, can count as an access control even though people can read the same pages freely. This was a ruling on motions to dismiss, so nobody has been found liable.

**Google v. SerpApi.** A federal court in California dismissed Google's claims in July and again in November 2026, mainly because Google [had not shown that copyright owners authorized it](https://news.bloomberglaw.com/ip-law/google-drops-scraping-case-against-serpapi-despite-recent-filing) to control access to their work. Google filed a third version on December 10 and [dropped the case on December 17](https://searchengineland.com/google-drops-lawsuit-against-serpapi-504645). It dropped the remaining claims without prejudice, so it can bring those again. The July ruling had already permanently removed the claims over results with no copyrighted content.

US courts have not settled the question, and the risk grows when copyrighted content sits behind the system you bypass. Reddit also sued Perplexity, which it accuses of obtaining the data through SerpApi, so buying the data from a scraping API may not keep you out of a dispute.

### Other legal limits

**Terms of service.** Read the target's terms first, because many prohibit automated access. Enforcement varies by jurisdiction, but breach of contract is the claim hiQ lost on.

**\`robots.txt\`.** The file isn't legally binding in most jurisdictions, but it tells you what the site operator wants. Ignoring it can count as evidence of bad faith in a dispute.

**Data protection.** Laws such as GDPR (EU), CCPA (California) and LGPD (Brazil) control how you collect, store and process personal information. Under GDPR you need a legal basis to process it, even when the profile is public.

**Copyright.** Collecting facts such as prices and product specs carries less risk than copying articles or images.

### What decides whether a scrape is legal

No court ruling gives blanket permission to scrape. The answer depends on whether the data is public, whether you bypassed an access control to get it, whether it includes personal or copyrighted material, and which jurisdiction applies. Talk to a lawyer before you build production scraping infrastructure.

## Four ways to collect web data

I'd try these in order. Options 1 and 2 carry the least legal risk. Options 3 and 4 carry similar risk and differ mainly in who runs the infrastructure.

### Option 1: Official APIs and data feeds

Check for a public API, data feed or partner program before you write any scraping code. An API gives you structured data, documented rate limits and explicit permission. LinkedIn, Amazon and Google block scraping aggressively but offer data through official channels.

If the API lacks the data you need, ask the provider's partnerships or data licensing team about a custom agreement.

### Option 2: Open datasets

Check whether someone has already collected the data. Common Crawl publishes petabytes of web crawl data, and government agencies and universities publish datasets of their own.

You won't meet any bot detection, but check the license before you use the data commercially. It will be older than a live scrape, which matters more for price monitoring than for model training or historical research.

### Option 3: Headless browser automation

If neither has what you need, use a headless browser such as Playwright, Puppeteer or Selenium. For full setup walkthroughs, see my Scrape.do guides to [web scraping with Playwright](https://scrape.do/blog/web-scraping-with-playwright/) and [Selenium with Python](https://scrape.do/blog/selenium-web-scraping/).

I'd start with a rate limiter. Hundreds of concurrent requests from automated browsers put load on someone else's servers and get you detected faster. This limiter reserves a time slot before it waits, so jobs that start together still go out one at a time. Its \`pause\` method holds every job when a site asks you to wait:

\`\`\`javascript
function createRateLimiter(minDelayMs) {
  let nextSlot = 0;
  let pausedUntil = 0;

  async function waitForSlot() {
    const slot = Math.max(Date.now(), nextSlot);
    nextSlot = slot + minDelayMs; // reserve the slot before waiting
    await new Promise((r) => setTimeout(r, slot - Date.now()));
    // A pause may have started while this job was waiting
    if (Date.now() < pausedUntil) await waitForSlot();
  }

  function pause(ms) {
    pausedUntil = Math.max(pausedUntil, Date.now() + ms);
    nextSlot = Math.max(nextSlot, pausedUntil);
  }

  return { waitForSlot, pause };
}

const limiter = createRateLimiter(5000); // one page every 5 seconds
\`\`\`

My collection function checks \`robots.txt\` and waits for its slot before it loads the page. It identifies itself as \`ExampleBot\`, the same name it looks up in \`robots.txt\`. Replace that name and the URL with your own, and use the page at that URL to say what you collect and how to contact you. Install the dependencies with \`npm install playwright robots-parser\`, then run \`npx playwright install chromium\` to download the browser.

\`\`\`javascript
import { chromium } from 'playwright';
import robotsParser from 'robots-parser';

const BOT_NAME = 'ExampleBot';
const USER_AGENT = \`Mozilla/5.0 (compatible; \${BOT_NAME}/1.0; +https://example.com/bot)\`;
const robotsCache = new Map();
const refusedHosts = new Set();

function fetchError(message, { status, retryable = false } = {}) {
  return Object.assign(new Error(message), { status, retryable });
}

async function isAllowed(url) {
  const robotsUrl = new URL('/robots.txt', url).href;
  if (!robotsCache.has(robotsUrl)) {
    const res = await fetch(robotsUrl, { headers: { 'User-Agent': USER_AGENT } });
    // On a 429 or a server error the rules are unknown, so don't crawl yet
    if (res.status === 429 || res.status >= 500) {
      throw fetchError(\`robots.txt returned \${res.status}\`, { status: res.status, retryable: true });
    }
    // Any other error status means the site has no rules
    robotsCache.set(robotsUrl, robotsParser(robotsUrl, res.ok ? await res.text() : ''));
  }
  return robotsCache.get(robotsUrl).isAllowed(url, BOT_NAME) !== false;
}

// Retry-After is either a number of seconds or an HTTP date
function retryAfterMs(value) {
  if (!value) return 0;
  const ms = /^\\d+$/.test(value) ? Number(value) * 1000 : Date.parse(value) - Date.now();
  return ms > 0 ? ms : 0;
}

function assertNotRefused(url) {
  const { host } = new URL(url);
  if (refusedHosts.has(host)) throw fetchError(\`Skipped, \${host} refused an earlier request\`);
}

async function collectPage(url) {
  assertNotRefused(url);
  if (!(await isAllowed(url))) throw fetchError('Disallowed by robots.txt');

  const browser = await chromium.launch({ channel: 'chromium' });
  try {
    const context = await browser.newContext({ userAgent: USER_AGENT });
    const page = await context.newPage();

    await limiter.waitForSlot();
    assertNotRefused(url); // the site may have refused while this job waited

    const response = await page.goto(url, { waitUntil: 'domcontentloaded' });
    const status = response.status();

    if (status === 401 || status === 403) {
      refusedHosts.add(new URL(url).host); // stop requesting this site
      throw fetchError(\`Refused with HTTP \${status}\`, { status });
    }
    if (status === 429 || status >= 500) {
      limiter.pause(retryAfterMs(response.headers()['retry-after']));
      throw fetchError(\`HTTP \${status}\`, { status, retryable: true });
    }
    if (status >= 400) throw fetchError(\`HTTP \${status}\`, { status });

    return { url, status, html: await page.content(), fetchedAt: new Date().toISOString() };
  } finally {
    await browser.close();
  }
}
\`\`\`

After a 401 or 403, the function stops requesting pages from that host for the rest of the run. A 429 or server error with a \`Retry-After\` header pauses every job for as long as the site asks. The limiter is shared, so if you collect from several sites, create one limiter per site to keep one site's pause from holding up the others.

Declaring a bot name means strict sites will recognize the traffic as automated, and some will refuse it. In return, a site owner can find the bot in their logs, write a \`robots.txt\` rule for it, or contact you. If a site refuses, ask for access or look for an API or licensed dataset.

Some sites serve a block page with a 200 status, which a status check can't catch. Confirm that the content you expect is in the HTML before you store it.

### Option 4: Managed scraping services

ScrapingBee, Bright Data, Oxylabs and Apify run the browsers, rotate the proxies and handle the challenges. You send a URL and get back HTML or JSON.

You pay per request and have less control over how the service treats the target site. The legal responsibility for the data stays with you. Use my checklist in the [anti-bot APIs section](#anti-bot-apis-two-opposite-products) to compare providers.

## Running the collection as a pipeline

To collect more than a few pages, I'd use a queue to control concurrency and retries.

### Request queue with retry logic

This queue runs two jobs at a time and calls \`collectPage\` from [Option 3](#option-3-headless-browser-automation), so every attempt goes through the \`robots.txt\` check and rate limiter. It retries network errors, 429s and server errors, and writes one line per attempt to \`crawl-log.jsonl\`.

\`\`\`javascript
import { appendFile } from 'node:fs/promises';

function logAttempt(entry) {
  const line = JSON.stringify({ time: new Date().toISOString(), ...entry });
  return appendFile('crawl-log.jsonl', line + '\\n');
}

class ScrapeQueue {
  constructor(fetchPage, { concurrency = 2, attempts = 3, backoffMs = 5000 } = {}) {
    Object.assign(this, { fetchPage, concurrency, attempts, backoffMs });
    this.queue = [];
    this.active = 0;
  }

  add(url) {
    return new Promise((resolve, reject) => {
      this.queue.push({ url, resolve, reject });
      this.process();
    });
  }

  process() {
    while (this.active < this.concurrency && this.queue.length > 0) {
      const job = this.queue.shift();
      this.active++;
      this.execute(job.url)
        .then(job.resolve, job.reject)
        .finally(() => {
          this.active--;
          this.process();
        });
    }
  }

  async execute(url) {
    for (let attempt = 1; ; attempt++) {
      let failure;
      try {
        const page = await this.fetchPage(url);
        await logAttempt({ url, attempt, status: page.status });
        return page;
      } catch (err) {
        failure = err;
      }
      await logAttempt({ url, attempt, status: failure.status, error: failure.message });
      if (failure.retryable === false || attempt >= this.attempts) throw failure;
      // Exponential backoff: 5s, then 10s
      await new Promise((r) => setTimeout(r, this.backoffMs * 2 ** (attempt - 1)));
    }
  }
}

const queue = new ScrapeQueue(collectPage);
const results = await Promise.allSettled([
  queue.add('https://example.com/'),
  queue.add('https://example.org/'),
]);
\`\`\`

### What to add before production

**Keep concurrency low.** For most targets, I'd stay under five concurrent requests.

**Separate collection from parsing.** Store the raw HTML first and parse it in a later step. \`collectPage\` returns the HTML with its URL, status and timestamp, so you can fix a parser bug and reprocess the pages without fetching them again.

**Keep the crawl log.** It records the time, URL, attempt number, status and error for each attempt, including pages skipped because of \`robots.txt\` or an earlier refusal. If someone questions how you collected the data, it shows your request rate and where you stopped.

**Watch for site redesigns.** Set an alert for when a selector returns nothing or an unexpected format, or you will store bad data without noticing.

## Consider the site and its users

Public data can still be sensitive once you combine it. A profile of everything a person has posted reveals more than any single post, so collect only what you need.

If your business depends on another company's data, ask about a license, an affiliate partnership or API access. A site that keeps blocking you is an unreliable source.

## Common questions about anti-bot systems

**What is anti-bot security in web scraping?** It is the set of checks a site runs to tell people from programs. It is why a request that works in a browser can fail from code.

**Which web scraping APIs handle JavaScript rendering and anti-bot protection?** Most large scraping APIs advertise both. Hard targets show the differences, so test your shortlist against your own URLs using my checklist in the [anti-bot APIs section](#anti-bot-apis-two-opposite-products).

**Can a bot detection platform allow exceptions for specific traffic?** Yes. Site owners can usually allowlist verified bots such as search engine crawlers, partner IP ranges or specific paths. If you need regular access, asking the owner for an exception or an API is often faster than engineering around the protection.

**How can I scrape websites without getting detected?** No setup stays undetected for long, because vendors keep updating their checks. To lower your block rate, collect only what you need, browse at a human pace and use a browser profile whose signals agree. Use an official API where one exists.

## What I'd do before building

1. Look for an official API, a licensed feed or an open dataset. If one has the data, you avoid detection.
2. Read the target's terms and \`robots.txt\`, and check the data for personal information and copyrighted content.
3. If the site uses one of the anti-bot systems above, talk to a lawyer before you try to get past it. The DMCA cases against SerpApi show that the bypass itself can be the claim.
4. Run \`checkBrowserSignals()\` on your own setup so you know what a site can see.
5. Start with one request every five seconds, log every attempt, and stop when the site refuses.
`;export{e as default};